const copy = {
  "rhine-lab": {
    eyebrow: "RHINE LAB / REVIEW 07",
    title: "实验审阅台",
    description: "检查当前实验记录、样本状态与审批风险。",
    status: "复核中",
    action: "提交审阅",
    record: "实验摘要",
    element: "样本来源舱 / SAMPLE PROVENANCE",
    secondary: "温度容差尺 · 22—25°C"
  },
  "lungmen-municipal": {
    eyebrow: "LUNGMEN / CIVIC DESK 04",
    title: "市政调度台",
    description: "以坊区、城门轴线与中文市政层级核对路线及事件状态。此方向基于早期证据。",
    status: "待调度",
    action: "确认调度",
    record: "事件摘要",
    element: "坊区闸签 / WARD GATE PERMIT",
    secondary: "通行顺序 · 医01 → 医02 → 本案"
  },
  "kazimierz-broadcast": {
    eyebrow: "KAZIMIERZ / LIVE 03",
    title: "赛事播报台",
    description: "比较当前赛程、排名与直播状态。",
    status: "直播中",
    action: "发布赛况",
    record: "赛事摘要",
    element: "直播切换矩阵 / LIVE CUT MATRIX",
    secondary: "局次进度 · 02 / 02:18"
  },
  "laterano-notarial": {
    eyebrow: "LATERANO / CASE 12",
    title: "公证档案台",
    description: "审阅案件、证据、时序与批准状态。",
    status: "待裁定",
    action: "确认裁定",
    record: "案件摘要",
    element: "见证契约带 / WITNESS COVENANT",
    secondary: "例外状态 · 无"
  },
  "siracusa-dossier": {
    eyebrow: "SIRACUSA / DOCKET 09",
    title: "案件卷宗台",
    description: "检查证据、证词与当前程序状态。",
    status: "审理中",
    action: "提交意见",
    record: "卷宗摘要",
    element: "证据来源签 / PROVENANCE TABS",
    secondary: "证据关联 · 时间差待说明"
  },
  "kjerag-alpine": {
    eyebrow: "KJERAG / ROUTE 06",
    title: "高地路线台",
    description: "核对路线、天气窗口与通行条件。",
    status: "窗口开放",
    action: "确认路线",
    record: "行程摘要",
    element: "海拔阈值带 / ALTITUDE THRESHOLD",
    secondary: "天气闸值 · 能见度高于 600m"
  },
  "iberia-nautical": {
    eyebrow: "IBERIA / VOYAGE 08",
    title: "航程记录台",
    description: "检查航线、潮汐时段与船只状态。",
    status: "航线复核",
    action: "确认航程",
    record: "航程摘要",
    element: "核验航向环 / VERIFIED HEADING",
    secondary: "偏航阶梯 · 1.6° / 4°复核"
  },
  "yan-archival": {
    eyebrow: "YAN / RECORD 05",
    title: "行政案牍台",
    description: "审阅记录、路线与当前批复状态。",
    status: "待批复",
    action: "提交批复",
    record: "案牍摘要",
    element: "行政批注栏 / ANNOTATION MARGIN",
    secondary: "移交笺 · 路务司 → 档案房"
  },
  "leithanien-conservatory": {
    eyebrow: "LEITHANIEN / SEQUENCE 11",
    title: "演序管理台",
    description: "核对节目次序、提示点与排演状态。",
    status: "排演中",
    action: "确认次序",
    record: "演序摘要",
    element: "提示责任谱 / CUE OWNERSHIP",
    secondary: "排练时窗 · II / 18:55—19:18"
  },
  "penguin-logistics-street": {
    eyebrow: "PENGUIN LOGISTICS / DISPATCH 02",
    title: "配送调度台",
    description: "在墨蓝夜城与纸白运单之间检查配送路线和交接状态。此方向由多项官方证据支持。",
    status: "配送中",
    action: "确认派送",
    record: "配送摘要",
    element: "可撕交接运单 / HANDOFF WAYBILL",
    secondary: "包裹状态 · 冷藏 / 下位 7 分"
  },
  "blacksteel-contract": {
    eyebrow: "BLACKSTEEL / CONTRACT 03",
    title: "合约部署台",
    description: "在枪灰装备架与安全黄就绪锁中核对合约范围、装备与部署状态。此方向由多项官方证据支持。",
    status: "待部署",
    action: "确认部署",
    record: "合约摘要",
    element: "合约就绪锁 / READINESS LOCK",
    secondary: "合约范围 · 运输箱 / 封存后解除"
  },
  "ursus-student": {
    eyebrow: "URSUS STUDENT GROUP / RECORD 01",
    title: "战时安置记录台",
    description: "检查避难人员、物资、警报窗口与安全转移状态。此方向基于早期证据。",
    status: "警戒中",
    action: "确认转移清单",
    record: "避难记录摘要",
    element: "修补避难记录 / REPAIRED RECORD",
    secondary: "损伤批注 · 北门损 / 13 分窗口"
  }
};

const interactionProfiles = {
  "rhine-lab": "diagnostic-plate-2px",
  "lungmen-municipal": "civic-gate-chamfer",
  "kazimierz-broadcast": "broadcast-wedge",
  "laterano-notarial": "authority-capsule-double-ring",
  "siracusa-dossier": "docket-tab-folded-edge",
  "kjerag-alpine": "woven-gate-stitched",
  "iberia-nautical": "porthole-plaque",
  "yan-archival": "folded-record-seal-press",
  "leithanien-conservatory": "cadence-control",
  "penguin-logistics-street": "removable-ticket",
  "blacksteel-contract": "industrial-lock-plate",
  "ursus-student": "repaired-paper-control"
};

const elementProfiles = {
  "rhine-lab": "sample-provenance-capsule",
  "lungmen-municipal": "route-gate-permit",
  "kazimierz-broadcast": "live-cut-matrix",
  "laterano-notarial": "witness-covenant-band",
  "siracusa-dossier": "provenance-tabs",
  "kjerag-alpine": "altitude-threshold-ribbon",
  "iberia-nautical": "verified-heading-scale",
  "yan-archival": "annotation-margin",
  "leithanien-conservatory": "cue-ownership-ledger",
  "penguin-logistics-street": "removable-waybill-stub",
  "blacksteel-contract": "contract-readiness-lock",
  "ursus-student": "supply-responsibility-checklist"
};

const layoutProfiles = {
  "rhine-lab": "instrument-bench",
  "lungmen-municipal": "civic-gate-axis",
  "kazimierz-broadcast": "broadcast-zones",
  "laterano-notarial": "symmetrical-reading-paper",
  "siracusa-dossier": "layered-evidence-desk",
  "kjerag-alpine": "elevation-ascent",
  "iberia-nautical": "radial-chart-watch",
  "yan-archival": "scroll-annotation-margin",
  "leithanien-conservatory": "measured-sequence-field",
  "penguin-logistics-street": "diagonal-handoff-lane",
  "blacksteel-contract": "protected-equipment-rack",
  "ursus-student": "repaired-shared-document"
};

const controlProfiles = {
  "rhine-lab": {
    legend: "DIAGNOSTIC THRESHOLD",
    checks: [["来源链完整", true], ["风险说明已阅", true]],
    range: ["活性审阅阈值", 0.6, 0.8, 0.01, 0.72, ""]
  },
  "lungmen-municipal": {
    legend: "GATE CONDITIONS",
    checks: [["中央门已核验", true], ["医疗让行保留", true]],
    range: ["通行优先序", 1, 3, 1, 2, " / 3"]
  },
  "kazimierz-broadcast": {
    legend: "BROADCAST VIEW",
    checks: [["显示中线分析", true], ["锁定当前方", true]],
    range: ["回放位置", 0, 138, 1, 98, " s"]
  },
  "laterano-notarial": {
    legend: "REVIEW COVENANT",
    checks: [["双方声明已阅", true], ["见证记录完整", true]],
    range: ["审议阶段", 1, 4, 1, 3, " / 4"]
  },
  "siracusa-dossier": {
    legend: "EVIDENCE FILTER",
    checks: [["显示原始记录", true], ["显示证词", true]],
    range: ["证据时段定位", 0, 130, 5, 85, " min"]
  },
  "kjerag-alpine": {
    legend: "WEATHER GATES",
    checks: [["能见度达标", true], ["侧风低于阈值", true]],
    range: ["出发窗口余量", 0, 160, 10, 160, " min"]
  },
  "iberia-nautical": {
    legend: "COURSE TRIM",
    checks: [["航向已核验", true], ["第三航标可见", true]],
    range: ["允许偏航", 0, 4, 0.1, 1.6, "°"]
  },
  "yan-archival": {
    legend: "RECORD CONDITIONS",
    checks: [["维护记录完整", true], ["夜间限制保留", true]],
    range: ["开放节点", 1, 4, 1, 3, " / 4"]
  },
  "leithanien-conservatory": {
    legend: "CADENCE CONTROL",
    checks: [["首席提示已阅", true], ["中央通道保留", true]],
    range: ["当前段落位置", 0, 100, 1, 43, "%"]
  },
  "penguin-logistics-street": {
    legend: "HANDOFF WINDOW",
    checks: [["冷藏条件确认", true], ["交接点已开放", true]],
    range: ["下位配送员抵达", 0, 7, 1, 7, " min"]
  },
  "blacksteel-contract": {
    legend: "READINESS LOCK",
    checks: [["通讯单元已校验", true], ["运输箱准备封存", false]],
    range: ["装备就绪度", 0, 9, 1, 8, " / 9"]
  },
  "ursus-student": {
    legend: "TRANSFER CHECK",
    checks: [["医务物资已核", true], ["通道仍待确认", false]],
    range: ["警报窗口余量", 0, 13, 1, 13, " min"]
  }
};

const signatureProfiles = {
  "rhine-lab": {
    key: "tolerance-caliper",
    type: "stepper",
    eyebrow: "CALIBRATED INSTRUMENT",
    title: "样本容差卡尺",
    description: "收窄或放宽本次复核允许的温差带。",
    value: 3,
    min: 1,
    max: 5,
    step: 1,
    unit: "°C",
    decrease: "收窄容差",
    increase: "放宽容差",
    feedback: "当前允许温差"
  },
  "lungmen-municipal": {
    key: "ward-gate-matrix",
    type: "selector",
    eyebrow: "CIVIC ROUTE OWNER",
    title: "坊区闸门矩阵",
    description: "指定本案当前放行闸门，医疗让行仍保持最高优先。",
    options: ["东闸", "中央门", "码头北门"],
    selected: 1,
    feedback: "当前放行门位"
  },
  "kazimierz-broadcast": {
    key: "side-ownership-switch",
    type: "selector",
    eyebrow: "LIVE VIEW OWNER",
    title: "对局视角切换",
    description: "决定战术图与下三分之一信息条的当前归属方。",
    options: ["左方视角", "中线比较", "右方视角"],
    selected: 1,
    feedback: "当前播报视角"
  },
  "laterano-notarial": {
    key: "witness-pair-toggle",
    type: "matrix",
    eyebrow: "WITNESSED AUTHORITY",
    title: "双见证契约",
    description: "双方声明需独立确认，完整后才允许进入裁定。",
    options: ["申请方声明", "见证方记录"],
    selected: [0, 1],
    feedback: "已确认声明"
  },
  "siracusa-dossier": {
    key: "docket-leaf-tabs",
    type: "selector",
    eyebrow: "EVIDENCE PROVENANCE",
    title: "卷宗叶签",
    description: "在不遮盖原始证据的前提下切换程序视图。",
    options: ["证据", "证词", "时序", "意见"],
    selected: 0,
    feedback: "当前卷宗页"
  },
  "kjerag-alpine": {
    key: "stitched-weather-gates",
    type: "matrix",
    eyebrow: "ROUTE THRESHOLDS",
    title: "缝合天气闸",
    description: "每一项条件独立成立后，路线窗口才保持开放。",
    options: ["能见度", "侧风", "积雪承载"],
    selected: [0, 1],
    feedback: "已满足天气条件"
  },
  "iberia-nautical": {
    key: "drift-trim-wheel",
    type: "stepper",
    eyebrow: "COURSE INSTRUMENT",
    title: "偏航微调轮",
    description: "以 0.2° 为单位修正核验航向。",
    value: 1.6,
    min: -4,
    max: 4,
    step: 0.2,
    unit: "°",
    decrease: "向左修正 0.2 度",
    increase: "向右修正 0.2 度",
    feedback: "当前偏航修正"
  },
  "yan-archival": {
    key: "seal-press",
    type: "latch",
    eyebrow: "RECORD COMMITMENT",
    title: "案牍钤印",
    description: "复核完成后落下一次稳定记录，可再次按下撤回未提交状态。",
    off: "待钤印",
    on: "已复核",
    pressed: false,
    feedback: "批复记录"
  },
  "leithanien-conservatory": {
    key: "cadence-stepper",
    type: "selector",
    eyebrow: "CUE OWNERSHIP",
    title: "演序节点",
    description: "选择当前责任提示点，并保持下一段准备状态可见。",
    options: ["引子", "第一提示", "中央换场", "终止式"],
    selected: 1,
    feedback: "当前责任段"
  },
  "penguin-logistics-street": {
    key: "courier-relay-rail",
    type: "selector",
    eyebrow: "HANDOFF LANE",
    title: "配送员接力轨",
    description: "把当前包裹交给下一位配送员，运单与目的地保持绑定。",
    options: ["当前配送", "下位接力", "目的地签收"],
    selected: 1,
    feedback: "当前运单阶段"
  },
  "blacksteel-contract": {
    key: "equipment-bay-shutters",
    type: "matrix",
    eyebrow: "PROTECTED EQUIPMENT",
    title: "装备舱就绪闸",
    description: "逐项闭合装备舱；全部完成后部署锁才会解除。",
    options: ["通讯单元", "运输箱", "防护模块"],
    selected: [0, 2],
    feedback: "已闭合装备舱"
  },
  "ursus-student": {
    key: "shared-supply-tabs",
    type: "matrix",
    eyebrow: "SHARED RESPONSIBILITY",
    title: "共用物资责任条",
    description: "在受损记录上标明已经接手的安置物资。",
    options: ["医务", "热食", "保暖", "转移车"],
    selected: [0, 2],
    feedback: "已有人接手"
  }
};

const root = document.documentElement;
const factionSelect = document.querySelector("#faction");
const depthSelect = document.querySelector("#depth");
const eyebrow = document.querySelector("#eyebrow");
const screenTitle = document.querySelector("#screen-title");
const description = document.querySelector("#description");
const primaryStatus = document.querySelector("#status-primary");
const primaryAction = document.querySelector("#primary-action");
const actionStatus = document.querySelector("#action-status");
const recordTitle = document.querySelector("#record-title");
const elementProfile = document.querySelector("#element-profile");
const secondaryProfile = document.querySelector("#secondary-profile");
const starterControls = document.querySelector("#starter-controls");
const controlLegend = document.querySelector("#control-legend");
const conditionA = document.querySelector("#condition-a");
const conditionB = document.querySelector("#condition-b");
const conditionALabel = document.querySelector("#condition-a-label");
const conditionBLabel = document.querySelector("#condition-b-label");
const rangeLabel = document.querySelector("#range-label");
const factionRange = document.querySelector("#faction-range");
const rangeOutput = document.querySelector("#range-output");
const signatureControl = document.querySelector("#signature-control");

function signatureHeader(profile) {
  return `
    <header class="signature-header">
      <div>
        <p class="signature-eyebrow">${profile.eyebrow}</p>
        <h2 id="signature-title">${profile.title}</h2>
      </div>
      <p>${profile.description}</p>
    </header>
  `;
}

function renderSignatureControl(faction) {
  const profile = signatureProfiles[faction];
  signatureControl.dataset.signatureType = profile.type;
  signatureControl.dataset.signatureKey = profile.key;
  root.dataset.terraControl = profile.key;

  if (profile.type === "stepper") {
    const digits = Number.isInteger(profile.step) ? 0 : 1;
    const value = Number(profile.value).toFixed(digits);
    signatureControl.innerHTML = `
      ${signatureHeader(profile)}
      <div class="signature-stepper" role="group" aria-label="${profile.title}">
        <button type="button" data-signature-step="-1" aria-label="${profile.decrease}"><span aria-hidden="true">−</span></button>
        <output data-signature-output data-value="${value}">${value}${profile.unit}</output>
        <button type="button" data-signature-step="1" aria-label="${profile.increase}"><span aria-hidden="true">＋</span></button>
      </div>
      <p class="signature-feedback" data-signature-feedback role="status">${profile.feedback}：${value}${profile.unit}</p>
    `;
    return;
  }

  if (profile.type === "latch") {
    signatureControl.innerHTML = `
      ${signatureHeader(profile)}
      <button class="signature-latch" type="button" aria-pressed="${profile.pressed}" data-signature-latch>
        <span class="signature-latch-track" aria-hidden="true"><i></i></span>
        <span data-signature-latch-label>${profile.pressed ? profile.on : profile.off}</span>
      </button>
      <p class="signature-feedback" data-signature-feedback role="status">${profile.feedback}：${profile.pressed ? profile.on : profile.off}</p>
    `;
    return;
  }

  const selected = profile.type === "matrix" ? new Set(profile.selected) : new Set([profile.selected]);
  const controls = profile.options.map((label, index) => `
    <button
      type="button"
      class="signature-option"
      aria-pressed="${selected.has(index)}"
      data-signature-option="${index}"
    ><span>${String(index + 1).padStart(2, "0")}</span><b>${label}</b></button>
  `).join("");
  const selectedLabels = profile.options.filter((_, index) => selected.has(index));
  signatureControl.innerHTML = `
    ${signatureHeader(profile)}
    <div class="signature-options" role="group" aria-label="${profile.title}">${controls}</div>
    <p class="signature-feedback" data-signature-feedback role="status">${profile.feedback}：${selectedLabels.join("、")}</p>
  `;
}

function updateRangeOutput() {
  const min = Number(factionRange.min);
  const max = Number(factionRange.max);
  const value = Number(factionRange.value);
  const fill = ((value - min) / (max - min)) * 100;
  factionRange.style.setProperty("--range-fill", `${fill}%`);
  rangeOutput.value = `${factionRange.value}${factionRange.dataset.unit ?? ""}`;
}

const restartFrames = new WeakMap();
let commitTimer = null;

function restartClass(element, className) {
  const pending = restartFrames.get(element);
  if (pending) {
    cancelAnimationFrame(pending.first);
    if (pending.second) cancelAnimationFrame(pending.second);
  }
  element.classList.remove(className);
  const token = { first: 0, second: 0 };
  token.first = requestAnimationFrame(() => {
    token.second = requestAnimationFrame(() => {
      element.classList.add(className);
      restartFrames.delete(element);
    });
  });
  restartFrames.set(element, token);
}

function restartMotion() {
  restartClass(root, "motion-ready");
}

function syncVisibilityState() {
  root.dataset.pageHidden = String(document.hidden);
}
document.addEventListener("visibilitychange", syncVisibilityState);
syncVisibilityState();

function renderFaction() {
  const faction = factionSelect.value;
  const state = copy[faction];
  root.dataset.terraFaction = faction;
  root.dataset.terraInteraction = interactionProfiles[faction];
  root.dataset.terraLayout = layoutProfiles[faction];
  root.dataset.terraElement = elementProfiles[faction];
  eyebrow.textContent = state.eyebrow;
  screenTitle.textContent = state.title;
  description.textContent = state.description;
  primaryStatus.textContent = state.status;
  primaryAction.textContent = state.action;
  recordTitle.textContent = state.record;
  elementProfile.textContent = state.element;
  secondaryProfile.textContent = state.secondary;
  const controls = controlProfiles[faction];
  const [rangeText, min, max, step, value, unit] = controls.range;
  controlLegend.textContent = controls.legend;
  conditionALabel.textContent = controls.checks[0][0];
  conditionA.checked = controls.checks[0][1];
  conditionBLabel.textContent = controls.checks[1][0];
  conditionB.checked = controls.checks[1][1];
  rangeLabel.textContent = rangeText;
  factionRange.min = min;
  factionRange.max = max;
  factionRange.step = step;
  factionRange.value = value;
  factionRange.dataset.unit = unit;
  updateRangeOutput();
  renderSignatureControl(faction);
  actionStatus.textContent = "";
  actionStatus.classList.remove("is-visible");
  root.classList.remove("is-committed");
  restartMotion();
}

function renderDepth() {
  root.dataset.terraDepth = depthSelect.value;
  restartMotion();
}

factionSelect.addEventListener("change", renderFaction);
depthSelect.addEventListener("change", renderDepth);
starterControls.addEventListener("submit", (event) => event.preventDefault());
starterControls.addEventListener("change", () => {
  root.classList.remove("is-committed");
});
factionRange.addEventListener("input", () => {
  updateRangeOutput();
  root.classList.remove("is-committed");
});
signatureControl.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) {
    return;
  }

  const profile = signatureProfiles[factionSelect.value];
  const feedback = signatureControl.querySelector("[data-signature-feedback]");

  if (button.matches("[data-signature-step]")) {
    const output = signatureControl.querySelector("[data-signature-output]");
    const direction = Number(button.dataset.signatureStep);
    const next = Math.min(profile.max, Math.max(profile.min, Number(output.dataset.value) + direction * profile.step));
    const digits = Number.isInteger(profile.step) ? 0 : 1;
    const value = Number(next.toFixed(digits));
    output.dataset.value = value;
    output.value = `${value.toFixed(digits)}${profile.unit}`;
    feedback.textContent = `${profile.feedback}：${value.toFixed(digits)}${profile.unit}`;
    signatureControl.querySelector('[data-signature-step="-1"]').disabled = value <= profile.min;
    signatureControl.querySelector('[data-signature-step="1"]').disabled = value >= profile.max;
  }

  if (button.matches("[data-signature-latch]")) {
    const pressed = button.getAttribute("aria-pressed") !== "true";
    button.setAttribute("aria-pressed", pressed);
    button.querySelector("[data-signature-latch-label]").textContent = pressed ? profile.on : profile.off;
    feedback.textContent = `${profile.feedback}：${pressed ? profile.on : profile.off}`;
  }

  if (button.matches("[data-signature-option]")) {
    if (profile.type === "selector") {
      signatureControl.querySelectorAll("[data-signature-option]").forEach((option) => {
        option.setAttribute("aria-pressed", option === button);
      });
    } else {
      button.setAttribute("aria-pressed", button.getAttribute("aria-pressed") !== "true");
    }
    const activeLabels = [...signatureControl.querySelectorAll('[data-signature-option][aria-pressed="true"] b')]
      .map((label) => label.textContent);
    feedback.textContent = `${profile.feedback}：${activeLabels.length ? activeLabels.join("、") : "尚未确认"}`;
  }

  root.classList.remove("is-committed");
  restartClass(signatureControl, "is-reacting");
});
primaryAction.addEventListener("click", () => {
  if (commitTimer !== null) {
    window.clearTimeout(commitTimer);
    commitTimer = null;
  }
  actionStatus.textContent = `${primaryAction.textContent}已记录。`;
  root.classList.add("is-committed");
  primaryAction.setAttribute("aria-busy", "true");
  restartClass(primaryAction, "is-committing");
  restartClass(actionStatus, "is-visible");
  commitTimer = window.setTimeout(() => {
    primaryAction.classList.remove("is-committing");
    primaryAction.removeAttribute("aria-busy");
    commitTimer = null;
  }, 600);
});

renderFaction();
renderDepth();
