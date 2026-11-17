import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.ARK_PLAYWRIGHT_PATH ?? "playwright");
const origin = process.env.ARK_PROMO_URL ?? "http://127.0.0.1:4186/";
const browser = await chromium.launch({
  executablePath: process.env.ARK_UI_EDGE_BIN ?? "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
});

async function assertPageFits(page) {
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
}

async function verifyProduct(page, id) {
  const choices = page.locator(".record-picker button");
  const action = page.locator(".family-action.primary");
  await choices.first().waitFor();
  await choices.first().focus();
  await page.keyboard.press("ArrowRight");
  assert.equal(await choices.nth(1).evaluate((button) => button === document.activeElement), true);
  await page.keyboard.press("Space");
  assert.equal(await choices.nth(1).getAttribute("aria-pressed"), "true");

  if (id === "ark" || id === "endfield") {
    await choices.last().click();
    assert.equal(await action.isDisabled(), true);
    assert.match(await page.locator(".sample-action-note").innerText(), /Blocked:/);
    if (id === "endfield") assert.match(await choices.last().innerText(), /44%/);
    await choices.first().click();
    const dialog = page.locator(".study-confirm[open]");
    await action.press("Enter");
    await dialog.waitFor();
    assert.match(await dialog.locator(".commit-facts").innerText(), id === "endfield" ? /18 units/ : /Checkpoints/);
    await page.keyboard.press("Escape");
    await dialog.waitFor({ state: "hidden" });
    assert.equal(await action.isEnabled(), true);
    await action.click();
    await dialog.getByRole("button", { name: "Confirm", exact: true }).click();
    await page.locator(".sample-action-note[data-status=complete]").waitFor();
  } else if (id === "exa") {
    await action.click();
    assert.equal(await choices.last().getAttribute("aria-pressed"), "true");
    assert.match(await page.locator(".family-panel").innerText(), /Quiet observatory/);
  } else if (id === "popucom") {
    assert.equal(await page.locator(".prism-course h2").innerText(), "Bubble Bridge");
    await action.click();
    assert.equal(await page.locator(".slot-you").getAttribute("data-ready"), "true");
    await choices.last().click();
    assert.equal(await page.locator(".slot-you").getAttribute("data-ready"), "false");
    assert.equal(await page.locator(".prism-course h2").innerText(), "Sunset Slide");
  } else if (id === "corporate") {
    await action.click();
    assert.equal(await page.locator("h1").innerText(), "Visual research");
    assert.match(await page.locator(".study-entries").innerText(), /three lighting conditions/);
    await page.getByRole("button", { name: "Back to projects" }).click();
    await choices.first().click();
    await action.click();
    assert.equal(await page.locator("h1").innerText(), "World systems");
    assert.match(await page.locator(".study-entries").innerText(), /settlement/);
  }
}

const thresholdTest = {
  "rhine-lab": ["End", /超出/],
  "laterano-notarial": ["Home", /阶段 3/],
  "siracusa-dossier": ["Home", /超过/],
  "kjerag-alpine": ["End", /低于/],
  "yan-archival": ["Home", /超出/],
  "penguin-logistics-street": ["Home", /超过/],
  "blacksteel-contract": ["End", /低于/],
  "ursus-student": ["Home", /至少需要/],
};

async function verifyFaction(page, id) {
  const action = page.locator(".task-action");
  const readiness = page.locator("#task-readiness");
  const checks = page.locator('main input[type="checkbox"]');
  await action.waitFor();
  assert.equal(await checks.count(), 2);
  for (const input of await checks.all()) {
    if (!await input.isChecked()) await input.press("Space");
  }
  assert.equal(await action.isEnabled(), true, await readiness.innerText());
  const firstCheck = checks.first();
  await firstCheck.press("Space");
  assert.equal(await action.isDisabled(), true);
  assert.equal(await readiness.locator("ul li").count(), 1);
  assert.ok((await readiness.locator("li").innerText()).trim());
  await firstCheck.press("Space");
  assert.equal(await action.isEnabled(), true);
  if (thresholdTest[id]) {
    const [key, reason] = thresholdTest[id];
    const threshold = page.locator('main input[type="range"]').first();
    const prior = await threshold.inputValue();
    await threshold.press(key);
    assert.equal(await action.isDisabled(), true);
    assert.match(await readiness.locator("li").innerText(), reason);
    await threshold.fill(prior);
    assert.equal(await action.isEnabled(), true);
  }
  const dialog = page.locator(".task-review-dialog[open]");
  await action.press("Enter");
  await dialog.waitFor();
  assert.ok((await dialog.locator(".task-review-record").innerText()).trim());
  assert.ok((await dialog.locator("p").last().innerText()).trim());
  await page.keyboard.press("Escape");
  await dialog.waitFor({ state: "hidden" });
  assert.equal(await action.evaluate((element) => element === document.activeElement), true);
  assert.equal(await action.getAttribute("data-committed"), "false");
  await action.press("Enter");
  await dialog.getByRole("button", { name: "确认", exact: true }).click();
  await page.locator(".task-action[data-committed=true]").waitFor();
  assert.equal(await action.getAttribute("aria-disabled"), "true");
  assert.equal(await readiness.getAttribute("data-committed"), "true");
  await firstCheck.press("Space");
  assert.equal(await action.getAttribute("data-committed"), "false");
  assert.equal(await action.isDisabled(), true);
  if (id === "iberia-nautical") {
    await page.getByRole("button", { name: /北湾避让复核/ }).click();
    assert.match(await readiness.innerText(), /偏航 5° 超过 4°/);
  }
}

try {
  for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
    const page = await browser.newPage({ viewport, reducedMotion: "reduce" });
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.goto(origin);
    const links = await page.locator("main section li a").evaluateAll((anchors) => anchors.map((anchor) => anchor.href));
    assert.equal(links.length, 17);
    for (const link of links) {
      const parsed = new URL(link);
      const faction = parsed.searchParams.get("faction");
      const id = faction ?? parsed.pathname.split("/").pop().replace(".html", "");
      if (process.env.ARK_SAMPLE && !id.includes(process.env.ARK_SAMPLE)) continue;
      await page.goto(link);
      try {
        if (faction) await verifyFaction(page, id);
        else await verifyProduct(page, id);
        await assertPageFits(page);
      } catch (error) {
        throw new Error(`${viewport.width}px ${id}: ${error.message}`, { cause: error });
      }
      console.log(`PASS ${viewport.width}px ${id}`);
    }
    assert.deepEqual(errors, []);
    await page.close();
  }
} finally {
  await browser.close();
}
