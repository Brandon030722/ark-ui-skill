import { createRequire } from "node:module";
import { mkdir, readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import strict from "node:assert/strict";

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.ARK_PLAYWRIGHT_PATH ?? "playwright");
const base = process.env.ARK_PROMO_URL ?? "http://127.0.0.1:4186/";
const out = new URL("../assets/promo/ark-terra/", import.meta.url);
const viewport = { width: 1440, height: 900 };
const edge = process.env.ARK_UI_EDGE_BIN ?? "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge";
const browser = await chromium.launch({ executablePath: edge });
const shots = new Map();
const styles = await readFile(new URL("../assets/promo/ark-terra.css", import.meta.url), "utf8");
const families = [
  ["ark", "ARK", "路线核验与部署"],
  ["endfield", "Endfield", "调拨条件与确认"],
  ["exa", "Ex Astris", "行旅档案与编年"],
  ["popucom", "POPUCOM", "选关与队伍就绪"],
  ["corporate", "Corporate", "项目索引与招聘"],
];
const factions = [
  ["lungmen-municipal", "龙门", "坊区闸签"],
  ["yan-archival", "炎国", "跨署呈报"],
  ["laterano-notarial", "拉特兰", "见证批准"],
  ["siracusa-dossier", "叙拉古", "证据复核"],
  ["rhine-lab", "莱茵生命", "观察阈值"],
  ["blacksteel-contract", "黑钢国际", "装备就绪"],
  ["penguin-logistics-street", "企鹅物流", "交接运单"],
  ["kazimierz-broadcast", "卡西米尔", "赛事导播"],
  ["kjerag-alpine", "谢拉格", "高原通行"],
  ["iberia-nautical", "伊比利亚 / 阿戈尔", "航向核验"],
  ["leithanien-conservatory", "莱塔尼亚", "排练次序"],
  ["ursus-student", "乌萨斯学生自治团", "安全转移"],
];

const photo = (id) => {
  strict.ok(shots.has(id), `Missing screenshot: ${id}`);
  return `data:image/png;base64,${shots.get(id).toString("base64")}`;
};
const route = (subpath) => new URL(subpath, base).href;
const take = async (id, pageOrLocator) => {
  shots.set(id, await pageOrLocator.screenshot({ animations: "disabled", caret: "hide" }));
};
const figure = ([id, title, note], className = "") => `<figure class="${className}"><img src="${photo(id)}" alt="${title}界面"><figcaption><strong>${title}</strong><span>${note}</span></figcaption></figure>`;

async function readyForCapture(page) {
  await page.evaluate(() => document.fonts.ready);
  strict.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
}

try {
  await mkdir(out, { recursive: true });
  const page = await browser.newPage({ viewport, reducedMotion: "reduce" });
  const errors = [];
  page.on("pageerror", (error) => errors.push(error));
  page.setDefaultTimeout(6000);

  for (const [id] of families) {
    await page.goto(route(`assets/showcases/${id}.html?depth=complex`));
    const choices = page.locator(".record-picker button");
    await choices.first().waitFor();
    await readyForCapture(page);
    if (id === "popucom") {
      await take("popucom-overview", page);
      const bubbleBridge = choices.filter({ hasText: "Bubble Bridge" });
      await bubbleBridge.focus();
      await page.keyboard.press("Space");
      strict.equal(await bubbleBridge.getAttribute("aria-pressed"), "true");
      strict.equal(await page.locator(".prism-course h2").innerText(), "Bubble Bridge");
      strict.equal(await bubbleBridge.evaluate((button) => button.matches(":focus-visible")), true);
      const tile = await bubbleBridge.boundingBox();
      shots.set("popucom-focus", await page.screenshot({
        clip: { x: tile.x - 10, y: tile.y - 10, width: tile.width + 20, height: tile.height + 20 },
        animations: "disabled",
      }));
      await page.getByRole("button", { name: "Ready up", exact: true }).click();
      strict.equal(await page.locator(".slot-you").getAttribute("data-ready"), "true");
      strict.equal(await page.locator(".family-panel .panel-head strong").innerText(), "3 of 4 ready");
      await take("popucom", page);
      await page.getByRole("button", { name: "Undo ready", exact: true }).click();
      strict.equal(await page.locator(".slot-you").getAttribute("data-ready"), "false");
      await page.getByRole("button", { name: "Ready up", exact: true }).click();
      await choices.last().click();
      strict.equal(await page.locator(".slot-you").getAttribute("data-ready"), "false");
    } else {
      if (id === "ark") await choices.last().click();
      if (id === "endfield") await choices.first().click();
      if (id === "exa") await page.getByRole("button", { name: "Continue journey" }).click();
      await take(id, page);
      if (id === "endfield") await take("endfield-matrix", page.locator(".stage-track"));
    }
  }

  for (const [id] of factions) {
    await page.goto(route(`demo/terra/?faction=${id}&depth=maximal`));
    await page.locator(`main[data-terra-faction="${id}"]`).waitFor();
    await readyForCapture(page);
    await take(id, page);
    if (id === "lungmen-municipal" || id === "blacksteel-contract") {
      const mainAction = page.locator(".task-action");
      const check = page.locator('main input[type="checkbox"]').first();
      if (id === "blacksteel-contract") {
        await check.press("Space");
        strict.equal(await mainAction.isDisabled(), true);
        await take("terra-blocked", page.locator(".task-readiness"));
        await check.press("Space");
      }
      await mainAction.click();
      const review = page.locator(".task-review-dialog[open]");
      await review.waitFor();
      if (id === "lungmen-municipal") await take("terra-confirm", review);
      await review.getByRole("button", { name: "确认", exact: true }).click();
      await page.locator(".task-action[data-committed=true]").waitFor();
      if (id === "blacksteel-contract") await take("terra-result", page.locator(".task-readiness"));
    }
    if (id === "lungmen-municipal" || id === "rhine-lab" || id === "blacksteel-contract") {
      await page.locator(".signature-dock-trigger").click();
      await page.locator(".signature-lab-open").click();
      const lab = page.locator(".faction-control-lab[open]");
      await lab.waitFor();
      const entry = lab.locator('input[type="text"]');
      if (id === "rhine-lab") {
        await entry.fill("样");
        await entry.press("Tab");
        strict.equal(await entry.getAttribute("aria-invalid"), "true");
        await take("terra-invalid", lab.locator(".lab-entry-zone"));
        await entry.fill("莱茵样本复核");
        await entry.press("Tab");
      }
      const checkbox = lab.locator(".lab-check-control input");
      await checkbox.focus();
      await page.keyboard.press("Space");
      await lab.locator(".lab-primary-action").click();
      const confirm = lab.locator(".control-lab-dialog[open]");
      await confirm.waitFor();
      if (id === "lungmen-municipal") {
        await page.keyboard.press("Escape");
        await confirm.waitFor({ state: "hidden" });
        await lab.locator(".lab-primary-action").click();
        await confirm.waitFor();
      }
      await confirm.getByRole("button", { name: "确认写入" }).click();
      const written = lab.locator('.lab-primary-action[data-committed="true"]');
      await written.waitFor();
      strict.equal(await written.isDisabled(), true);
      await lab.locator(".lab-range-control").press("End");
      strict.equal(await lab.locator(".lab-primary-action").isEnabled(), true);
      await page.keyboard.press("Escape");
      await lab.waitFor({ state: "hidden" });
    }
  }

  const mobile = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: "reduce" });
  await mobile.goto(route("assets/showcases/popucom.html?depth=complex"));
  await mobile.getByRole("button", { name: "Sunset Slide", exact: false }).click();
  await mobile.getByRole("button", { name: "Ready up", exact: true }).click();
  await readyForCapture(mobile);
  shots.set("popucom-mobile", await mobile.screenshot({ fullPage: true, animations: "disabled" }));
  await mobile.close();

  const posterPage = await browser.newPage({ viewport: { width: 1920, height: 1320 }, deviceScaleFactor: 1 });
  async function exportPoster(file, size, theme, title, eyebrow, intro, body) {
    await posterPage.setViewportSize(size);
    await posterPage.setContent(`<!doctype html><html lang="zh-CN"><meta charset="UTF-8"><style>${styles}</style><main class="poster ${theme}"><header><span>${eyebrow}</span><h1>${title}</h1><p>${intro}</p></header>${body}<footer><strong>ARK UI</strong><span>由可交互示例实拍</span></footer></main></html>`);
    await posterPage.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all([...document.images].map((image) => image.decode()));
    });
    const posterHeight = await posterPage.evaluate(() => document.body.scrollHeight);
    strict.ok(posterHeight <= size.height + 1, `${file} needs ${posterHeight}px for a ${size.height}px canvas`);
    await posterPage.screenshot({ path: fileURLToPath(new URL(file, out)) });
    console.log(`Wrote ${file} ${size.width} × ${size.height}`);
  }

  const landscape = { width: 1920, height: 1560 };
  const compare = { width: 1920, height: 1000 };
  await exportPoster("01-ark-terra.png", { width: 1600, height: 900 }, "cover", "Ark UI", "界面范式 · 17 套可交互示例", "从组队大厅到公证案卷，每种界面都有自己的控件和反馈。", `<div class="cover-spread">${figure(["popucom", "组队大厅", "POPUCOM"], "cover-main")}<div>${figure(["corporate", "工作室项目", "Corporate"])}${figure(["iberia-nautical", "航向核验", "伊比利亚 / 阿戈尔"])}</div></div>`);
  await exportPoster("02-ark-families.png", landscape, "product", "四种产品界面", "ARK UI · 产品", "路线、调度、档案与组队，各有一套操作逻辑。", `<div class="screens">${families.slice(0, 4).map((item) => figure(item)).join("")}</div>`);
  const themes = [
    ["03-terra-civic.png", "civic", "通行与审理", "城门调度、行政案牍、见证与证据。"],
    ["04-terra-operations.png", "operations", "仪器与交接", "实验阈值、装备前置、运单流转与赛事导播。"],
    ["05-terra-records.png", "records", "路径与记录", "高原通行、航向、演序与安全转移。"],
  ];
  for (const [index, [file, theme, title, intro]] of themes.entries()) {
    await exportPoster(file, landscape, theme, title, "ARK UI · 泰拉阵营", intro, `<div class="screens">${factions.slice(index * 4, index * 4 + 4).map((item) => figure(item)).join("")}</div>`);
  }
  await exportPoster("06-popucom-portrait.png", { width: 1080, height: 1350 }, "portrait", "选一条路线。", "ARK UI · POPUCOM", "选关更新预览。点击就绪，你的席位与队伍人数同步改变。", `<div class="portrait-spread"><div>${figure(["popucom", "桌面组队桌", "已选择 Bubble Bridge"])}${figure(["popucom-focus", "键盘选关", "焦点环保留在当前选项上"], "portrait-detail")}</div>${figure(["popucom-mobile", "手机组队桌", "已选择 Sunset Slide"])}</div>`);

  await exportPoster("07-control-states.png", { width: 1920, height: 1280 }, "controls", "控件状态实拍", "ARK UI · 控件反馈", "从选择到提交，查看每个控件如何反馈当前状态。", `<div class="states">${[
    ["popucom-focus", "键盘焦点", "焦点环与选中边界同时可见"],
    ["endfield-matrix", "调拨矩阵", "选中行与负载、电力余量并排可见"],
    ["terra-invalid", "输入校验", "保留错误原因与修正入口"],
    ["terra-blocked", "前置限制", "提交旁写明缺少的条件"],
    ["terra-confirm", "可取消确认", "核对内容，返回修改"],
    ["terra-result", "部署已锁定", "主任务就地显示结果，避免重复提交"],
  ].map((item) => figure(item)).join("")}</div>`);

  if (process.env.ARK_PROMO_BEFORE) {
    shots.set("popucom-before", await readFile(process.env.ARK_PROMO_BEFORE));
    await exportPoster("08-popucom-before-after.png", compare, "comparison", "POPUCOM 首屏对照", "ARK UI · 同视口 / 同深度", "两张实拍均为 1440 × 900，复杂档，默认状态。", `<div class="screens comparison-grid">${figure(["popucom-before", "上一版", "标题与信息卡"])}${figure(["popucom-overview", "这一版", "路线、队伍和就绪动作"])}</div>`);
  }
  strict.deepEqual(errors.map(String), []);
} finally {
  await browser.close();
}
