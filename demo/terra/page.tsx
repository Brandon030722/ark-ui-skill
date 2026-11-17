import type { CSSProperties, FormEvent } from "react";
import { useEffect, useRef, useState } from "react";
import { TaskAction, TaskReadiness, type TaskReview } from "./task-controls";

type Faction =
  | "lungmen-municipal"
  | "leithanien-conservatory"
  | "kazimierz-broadcast"
  | "rhine-lab"
  | "laterano-notarial"
  | "siracusa-dossier"
  | "kjerag-alpine"
  | "iberia-nautical"
  | "yan-archival"
  | "penguin-logistics-street"
  | "blacksteel-contract"
  | "ursus-student";
type Depth = "moderate" | "maximal";

const factionOptions: Array<{
  id: Faction;
  label: string;
  latin: string;
}> = [
  { id: "lungmen-municipal", label: "龙门", latin: "LUNGMEN" },
  {
    id: "leithanien-conservatory",
    label: "莱塔尼亚",
    latin: "LEITHANIEN",
  },
  { id: "kazimierz-broadcast", label: "卡西米尔", latin: "KAZIMIERZ" },
  { id: "rhine-lab", label: "莱茵生命", latin: "RHINE LAB" },
  { id: "laterano-notarial", label: "拉特兰", latin: "LATERANO" },
  { id: "siracusa-dossier", label: "叙拉古", latin: "SIRACUSA" },
  { id: "kjerag-alpine", label: "谢拉格", latin: "KJERAG" },
  { id: "iberia-nautical", label: "伊比利亚", latin: "IBERIA / AEGIR" },
  { id: "yan-archival", label: "炎国", latin: "YAN" },
  {
    id: "penguin-logistics-street",
    label: "企鹅物流",
    latin: "PENGUIN LOGISTICS",
  },
  { id: "blacksteel-contract", label: "黑钢国际", latin: "BLACKSTEEL" },
  {
    id: "ursus-student",
    label: "乌萨斯学生自治团",
    latin: "URSUS STUDENT GROUP",
  },
];

const factionTasks: Record<Faction, string> = {
  "lungmen-municipal": "签发临时通行令",
  "leithanien-conservatory": "锁定排练次序",
  "kazimierz-broadcast": "锁定直播画面",
  "rhine-lab": "批准观察阶段",
  "laterano-notarial": "复核见证与案卷",
  "siracusa-dossier": "核对证据来源",
  "kjerag-alpine": "核验高原通行条件",
  "iberia-nautical": "复核航向与偏差",
  "yan-archival": "呈报并归档",
  "penguin-logistics-street": "交接在途包裹",
  "blacksteel-contract": "核验合约装备",
  "ursus-student": "确认安全转移清单",
};

function readSelection() {
  const params = new URLSearchParams(window.location.search);
  return {
    faction: factionOptions.find(({ id }) => id === params.get("faction"))?.id
      ?? factionOptions[0].id,
    depth: (params.get("depth") === "moderate" ? "moderate" : "maximal") as Depth,
  };
}

const routes = [
  {
    id: "LM-07",
    district: "七号区",
    destination: "大古广场东侧",
    eta: "08 分",
    status: "等待核验",
    detail: "沿高架内环转入东侧检查线，优先让行两辆医疗运输车。",
    sequence: ["医疗 01", "医疗 02", "本案"],
    sequenceNote: "中央门核验后进入中轴街",
    permitWindow: "18:12—18:28",
    handoff: "东侧检查线",
    checkpoints: [
      { name: "七号东闸", state: "已接收" },
      { name: "中央门", state: "等待核验" },
      { name: "中轴街", state: "预留通道" },
    ],
  },
  {
    id: "LM-12",
    district: "十二号区",
    destination: "近江码头",
    eta: "14 分",
    status: "道路开放",
    detail: "码头北门通行恢复，重型车辆须经第二称重台复核。",
    sequence: ["称重 01", "称重 02", "本案"],
    sequenceNote: "第二称重台复核后进入北门",
    permitWindow: "18:20—18:42",
    handoff: "码头北门",
    checkpoints: [
      { name: "十二号区", state: "已接收" },
      { name: "第二称重台", state: "等待前车" },
      { name: "码头北门", state: "开放" },
    ],
  },
  {
    id: "LM-03",
    district: "三号区",
    destination: "旧城西口",
    eta: "21 分",
    status: "临时绕行",
    detail: "西口施工线封闭，改由文昌路进入旧城联络通道。",
    sequence: ["文昌路", "联络道", "本案"],
    sequenceNote: "绕开西口施工线后进入旧城",
    permitWindow: "18:35—19:02",
    handoff: "旧城联络道",
    checkpoints: [
      { name: "文昌路", state: "已接收" },
      { name: "联络通道", state: "开放" },
      { name: "西口绕行", state: "待复核" },
    ],
  },
];

const movements = [
  {
    id: "I",
    title: "序幕：门厅集合",
    window: "18:40—18:52",
    owner: "舞台监督",
    cue: "确认侧门照明后开放入场线。",
    measureRange: "01—06",
    releaseOwner: "舞台监督",
    desks: [
      { name: "门厅灯号", state: "已确认" },
      { name: "侧门", state: "待开放" },
      { name: "中央通道", state: "保持净空" },
      { name: "入场线", state: "等待提示" },
    ],
  },
  {
    id: "II",
    title: "第一段：弦部合奏",
    window: "18:55—19:18",
    owner: "首席演奏员",
    cue: "以第三小节的抬手为共同起点。",
    measureRange: "07—18",
    releaseOwner: "舞台监督",
    desks: [
      { name: "弦部首席", state: "持有起点" },
      { name: "第二小提琴", state: "等待抬手" },
      { name: "低音声部", state: "已就位" },
      { name: "谱务台", state: "版本一致" },
    ],
  },
  {
    id: "III",
    title: "间奏：席位调整",
    window: "19:18—19:26",
    owner: "排练助理",
    cue: "只移动第二排外侧谱架，保留中央通道。",
    measureRange: "19—24",
    releaseOwner: "舞台监督",
    desks: [
      { name: "第二排外侧", state: "允许调整" },
      { name: "中央通道", state: "禁止占用" },
      { name: "谱架组", state: "等待交接" },
      { name: "排练助理", state: "执行中" },
    ],
  },
  {
    id: "IV",
    title: "终段：全体复核",
    window: "19:30—19:48",
    owner: "排练指挥",
    cue: "完成一次无中断演奏并记录终止位置。",
    measureRange: "25—48",
    releaseOwner: "舞台监督",
    desks: [
      { name: "全体声部", state: "等待合奏" },
      { name: "记录台", state: "准备写入" },
      { name: "终止位置", state: "待标记" },
      { name: "排练指挥", state: "持有结束权" },
    ],
  },
];

const broadcasts = [
  {
    id: "KZ-03",
    blue: "北区第三席",
    red: "中央第一席",
    blueScore: 2,
    redScore: 1,
    segment: "第二局",
    window: "18:46—18:52",
    elapsed: 68,
    state: "直播中",
    analyst: "中线控制权发生一次转换，蓝方侧翼仍保有推进窗口。",
    events: ["蓝方推进", "中线争夺", "红方回收"],
  },
  {
    id: "KZ-07",
    blue: "西区第二席",
    red: "南区第四席",
    blueScore: 1,
    redScore: 1,
    segment: "决胜局",
    window: "19:08—19:15",
    elapsed: 42,
    state: "待切入",
    analyst: "双方比分持平，导播位等待裁判席确认后切入决胜局。",
    events: ["等待确认", "决胜准备", "主镜待命"],
  },
  {
    id: "KZ-11",
    blue: "东区第一席",
    red: "北区第五席",
    blueScore: 3,
    redScore: 0,
    segment: "赛后复盘",
    window: "19:22—19:29",
    elapsed: 100,
    state: "可回放",
    analyst: "比赛已经结束，时间轴保留三个可回放的局面转折点。",
    events: ["开局压制", "侧翼突破", "终局确认"],
  },
];

const experiments = [
  {
    id: "培养观察 A",
    title: "材料耐受观察",
    owner: "细胞材料组",
    phase: "第三观察段",
    window: "18:30—19:10",
    observation: 81,
    range: [68, 88],
    integrity: "稳定",
    hypothesis: "材料 A 在当前培养条件下保持形态稳定，可进入下一观察段。",
    samples: [
      { name: "对照组", state: "基线完成" },
      { name: "材料 A", state: "当前观察" },
      { name: "材料 B", state: "等待复核" },
    ],
  },
  {
    id: "培养观察 B",
    title: "表面附着观察",
    owner: "生物材料组",
    phase: "第二观察段",
    window: "19:20—20:00",
    observation: 64,
    range: [60, 76],
    integrity: "需复核",
    hypothesis: "材料 B 的附着结果接近允许范围下限，提交前须保留回滚路径。",
    samples: [
      { name: "对照组", state: "基线完成" },
      { name: "材料 B", state: "接近下限" },
      { name: "复核样本", state: "已加入" },
    ],
  },
  {
    id: "培养观察 C",
    title: "低温恢复观察",
    owner: "环境适应组",
    phase: "第一观察段",
    window: "20:10—20:48",
    observation: 73,
    range: [66, 82],
    integrity: "观察中",
    hypothesis: "恢复窗口尚未结束，当前值只用于阶段判断，不作为最终结论。",
    samples: [
      { name: "环境基线", state: "已记录" },
      { name: "恢复组", state: "当前观察" },
      { name: "常温对照", state: "等待窗口" },
    ],
  },
];

const notarialCases = [
  {
    id: "公共通行事项",
    title: "临时通行条件变更",
    party: "公共服务申请方",
    reviewer: "当值公证席",
    effective: "确认后即时生效",
    exception: "无例外",
    stage: 3,
    summary: "申请方请求调整当前通行时段，既有责任范围与撤回条件保持不变。",
    chronology: ["材料登记", "见证确认", "条件复核", "等待批准"],
  },
  {
    id: "场地使用事项",
    title: "公共场地时段确认",
    party: "场地管理方",
    reviewer: "轮值审议席",
    effective: "次日 08:00 生效",
    exception: "附带时段例外",
    stage: 2,
    summary: "场地管理方确认开放时段，例外状态只适用于维护窗口。",
    chronology: ["申请登记", "时段核对", "等待见证", "尚未批准"],
  },
  {
    id: "记录更正事项",
    title: "归档记录责任更正",
    party: "记录提交方",
    reviewer: "档案公证席",
    effective: "复核完成后生效",
    exception: "需二次复核",
    stage: 1,
    summary: "提交方请求更正责任主体；原记录保留，复核完成前不得替换。",
    chronology: ["原件保留", "更正登记", "等待复核", "尚未批准"],
  },
];

const proceedings = [
  {
    id: "交付陈述差异",
    title: "交付时间陈述复核",
    phase: "证据复核",
    owner: "程序审理席",
    difference: 14,
    threshold: 18,
    allegation: "申请方陈述的交付时间与登记记录存在差异；该陈述尚待证据支持。",
    relation: "登记记录早于陈述时间，附件的形成时间位于两者之间。",
    leaves: [
      { kind: "登记记录", source: "原始接收表", state: "来源完整" },
      { kind: "当事陈述", source: "申请方说明", state: "等待对照" },
      { kind: "随附材料", source: "交接附件", state: "时间可核对" },
    ],
  },
  {
    id: "责任范围差异",
    title: "交接责任范围复核",
    phase: "关系确认",
    owner: "证据审阅席",
    difference: 8,
    threshold: 12,
    allegation: "提交方认为责任在交接后转移；当前材料尚不能单独证明转移完成。",
    relation: "交接表与责任说明指向同一时段，但附件缺少接收状态。",
    leaves: [
      { kind: "交接表", source: "原始登记页", state: "来源完整" },
      { kind: "责任说明", source: "提交方说明", state: "范围待核" },
      { kind: "接收附件", source: "随附记录", state: "状态缺失" },
    ],
  },
  {
    id: "附件形成差异",
    title: "附件形成时间复核",
    phase: "补充请求",
    owner: "程序记录席",
    difference: 22,
    threshold: 20,
    allegation: "附件被主张为同步形成；现有记录只证明其在后续窗口内完成。",
    relation: "附件时间晚于主记录，超过当前复核窗口，需要补充来源说明。",
    leaves: [
      { kind: "主记录", source: "程序登记页", state: "来源完整" },
      { kind: "形成说明", source: "提交方说明", state: "需要补充" },
      { kind: "附件版本", source: "归档副本", state: "时间超窗" },
    ],
  },
];

const alpineRoutes = [
  {
    id: "北坡换乘线",
    title: "北坡旅客换乘窗口",
    window: "06:40—07:25",
    visibility: 6,
    wind: 18,
    source: "沿线值守记录",
    update: "06:20 更新",
    state: "可出发",
    stops: [
      { name: "山麓站", altitude: 1540, state: "开放" },
      { name: "中继台", altitude: 2010, state: "已核验" },
      { name: "高坡门", altitude: 2460, state: "等待放行" },
    ],
  },
  {
    id: "西侧补给线",
    title: "西侧补给通行窗口",
    window: "07:10—08:00",
    visibility: 4,
    wind: 24,
    source: "补给站天气记录",
    update: "06:35 更新",
    state: "条件通行",
    stops: [
      { name: "补给仓", altitude: 1420, state: "装载完成" },
      { name: "风口站", altitude: 1960, state: "限速" },
      { name: "上层仓", altitude: 2310, state: "等待放行" },
    ],
  },
  {
    id: "南谷联络线",
    title: "南谷联络安全窗口",
    window: "08:20—09:05",
    visibility: 8,
    wind: 13,
    source: "南谷站值守记录",
    update: "07:50 更新",
    state: "路线稳定",
    stops: [
      { name: "南谷站", altitude: 1280, state: "开放" },
      { name: "石桥点", altitude: 1740, state: "已核验" },
      { name: "联络门", altitude: 2190, state: "可放行" },
    ],
  },
];

const voyages = [
  {
    id: "外港归航复核",
    title: "海雾转向报告",
    route: "外港东南航道",
    watch: "晨更 05:40—07:20",
    source: "船桥值守记录",
    update: "07:28 汇总",
    plannedHeading: 214,
    verifiedHeading: 216,
    visibility: 5,
    seaState: "缓浪",
    drift: 2,
    threshold: 4,
    chronology: [
      { time: "05:40", event: "进入晨更", state: "已记录" },
      { time: "06:15", event: "海雾增厚", state: "改用沿岸标记" },
      { time: "06:48", event: "完成转向", state: "等待归档" },
      { time: "07:20", event: "交接值守", state: "来源完整" },
    ],
  },
  {
    id: "北湾避让复核",
    title: "近岸避让报告",
    route: "北湾近岸航道",
    watch: "午更 11:10—12:35",
    source: "航向与瞭望记录",
    update: "12:42 汇总",
    plannedHeading: 168,
    verifiedHeading: 173,
    visibility: 8,
    seaState: "中浪",
    drift: 5,
    threshold: 4,
    chronology: [
      { time: "11:10", event: "接替值守", state: "已记录" },
      { time: "11:46", event: "前方航道占用", state: "执行避让" },
      { time: "12:08", event: "恢复原航线", state: "偏差待复核" },
      { time: "12:35", event: "完成交接", state: "等待补充" },
    ],
  },
  {
    id: "沿岸值守交接",
    title: "沿岸航向交接报告",
    route: "西侧沿岸航段",
    watch: "暮更 17:30—19:05",
    source: "两班值守交接表",
    update: "19:12 汇总",
    plannedHeading: 286,
    verifiedHeading: 288,
    visibility: 11,
    seaState: "低浪",
    drift: 2,
    threshold: 3,
    chronology: [
      { time: "17:30", event: "暮更开始", state: "已记录" },
      { time: "18:04", event: "校验沿岸标记", state: "一致" },
      { time: "18:37", event: "修正航向", state: "已记录" },
      { time: "19:05", event: "移交后班", state: "等待归档" },
    ],
  },
];

const archivalRecords = [
  {
    id: "东路修缮呈报",
    title: "东路分段修缮复核",
    office: "道路署",
    receivingOffice: "工务复核处",
    transferTime: "今日 09:20",
    recommendation: "分两段实施，保留早间通行窗",
    state: "等待呈报",
    elapsedDays: 4,
    defaultWindow: 6,
    responsibility: "道路署负责施工分段；坊区联络处负责通行公告。",
    effective: "确认后次日 06:00 起执行",
    annotations: [
      "早间通行窗不得短于四十分钟",
      "第二施工段须等待首段验收",
      "公告由坊区联络处统一发布",
    ],
  },
  {
    id: "河道临时绕行",
    title: "河道沿线临时绕行复核",
    office: "水务署",
    receivingOffice: "道路协调处",
    transferTime: "昨日 16:45",
    recommendation: "维持北岸单向通行至水位复核",
    state: "跨署复核",
    elapsedDays: 7,
    defaultWindow: 7,
    responsibility: "水务署持有水位判断；道路协调处持有绕行解除权。",
    effective: "水位复核通过后解除绕行",
    annotations: [
      "解除前须保留北岸引导人员",
      "水位记录每两小时更新一次",
      "解除结果同步至两处值守台",
    ],
  },
  {
    id: "驿站交接更正",
    title: "驿站物资交接记录更正",
    office: "驿务处",
    receivingOffice: "档案核验处",
    transferTime: "今日 11:05",
    recommendation: "保留原记录并附加责任更正页",
    state: "原件核验",
    elapsedDays: 3,
    defaultWindow: 5,
    responsibility: "驿务处提交更正说明；档案核验处保留原页与修订关系。",
    effective: "核验完成后写入下一版归档目录",
    annotations: [
      "原记录不得覆盖",
      "更正页须注明责任变化时间",
      "接收方确认后方可写入目录",
    ],
  },
];

const deliveries = [
  {
    id: "北侧文件中继",
    title: "北侧文件交接",
    origin: "旧城交接台",
    destination: "北侧收件台",
    segment: "旧城—北侧",
    window: "18:10—18:34",
    distance: 7.4,
    load: 62,
    maxLoad: 80,
    nextCourier: "北侧接力员",
    state: "等待交接",
    conditions: [
      { name: "保持平放", state: "已确认" },
      { name: "防潮包装", state: "完整" },
      { name: "下一窗口", state: "18:34 前" },
    ],
    handoffs: [
      { name: "旧城交接台", state: "已取件" },
      { name: "中继路口", state: "运输中" },
      { name: "北侧收件台", state: "等待交接" },
    ],
  },
  {
    id: "码头冷藏交接",
    title: "码头冷藏件交接",
    origin: "近江码头",
    destination: "中央冷藏仓",
    segment: "码头—中央仓",
    window: "18:45—19:18",
    distance: 11.2,
    load: 74,
    maxLoad: 78,
    nextCourier: "中央冷链接力员",
    state: "等待冷链确认",
    conditions: [
      { name: "低温封条", state: "完整" },
      { name: "直立运输", state: "已确认" },
      { name: "下一窗口", state: "19:18 前" },
    ],
    handoffs: [
      { name: "近江码头", state: "已取件" },
      { name: "内环转接点", state: "运输中" },
      { name: "中央冷藏仓", state: "等待交接" },
    ],
  },
  {
    id: "东区回收交接",
    title: "东区回收件交接",
    origin: "东区收件台",
    destination: "旧城分拣站",
    segment: "东区—旧城",
    window: "19:05—19:27",
    distance: 5.8,
    load: 48,
    maxLoad: 75,
    nextCourier: "旧城分拣接力员",
    state: "等待接力",
    conditions: [
      { name: "清单随件", state: "已确认" },
      { name: "外箱完整", state: "完整" },
      { name: "下一窗口", state: "19:27 前" },
    ],
    handoffs: [
      { name: "东区收件台", state: "已取件" },
      { name: "高架下交接点", state: "运输中" },
      { name: "旧城分拣站", state: "等待接力" },
    ],
  },
];

const assignments = [
  {
    id: "设施维护护送",
    title: "维护组设施护送",
    owner: "现场协调席",
    window: "19:20—20:10",
    release: "人员与器材同时封存后",
    readiness: 82,
    threshold: 76,
    scope: "东侧设施入口至维护舱；仅覆盖本班次。",
    route: "东侧入口—维护舱",
    unresolved: "无未解决条件",
    people: [
      { name: "带队员", state: "就绪" },
      { name: "现场联络员", state: "就绪" },
      { name: "维护组代表", state: "已确认" },
    ],
    equipment: [
      { name: "通讯箱", state: "已封存" },
      { name: "照明组", state: "已核验" },
      { name: "医疗包", state: "已锁定" },
    ],
  },
  {
    id: "样本运输保护",
    title: "样本运输保护任务",
    owner: "运输协调席",
    window: "20:30—21:15",
    release: "运输容器与接收路线核验后",
    readiness: 76,
    threshold: 72,
    scope: "中央实验区至北侧接收门；不包含后续保管。",
    route: "中央实验区—北侧接收门",
    unresolved: "接收方到场时间待最后确认",
    people: [
      { name: "现场负责人", state: "就绪" },
      { name: "运输联络员", state: "就绪" },
      { name: "接收方代表", state: "等待到场" },
    ],
    equipment: [
      { name: "运输容器", state: "已封存" },
      { name: "通讯箱", state: "已核验" },
      { name: "备用照明", state: "已锁定" },
    ],
  },
  {
    id: "夜间设施值守",
    title: "夜间设施值守任务",
    owner: "夜班调度席",
    window: "22:00—次日 02:00",
    release: "交接记录与设备清单闭合后",
    readiness: 88,
    threshold: 80,
    scope: "北侧仓储区固定值守；不含区外调动。",
    route: "北侧值守门—仓储区",
    unresolved: "无未解决条件",
    people: [
      { name: "夜班负责人", state: "就绪" },
      { name: "巡查联络员", state: "就绪" },
      { name: "交接记录员", state: "已确认" },
    ],
    equipment: [
      { name: "通讯箱", state: "已封存" },
      { name: "巡查灯组", state: "已核验" },
      { name: "急救箱", state: "已锁定" },
    ],
  },
];

const factionContracts: Record<
  Faction,
  { task: string; element: string; interaction: string; layout: string }
> = {
  "lungmen-municipal": {
    task: "route",
    element: "ward-gate-permit",
    interaction: "civic-gate-chamfer",
    layout: "civic-gate-axis",
  },
  "leithanien-conservatory": {
    task: "dashboard",
    element: "cue-ownership-ledger",
    interaction: "cadence-control",
    layout: "horizontal-score-field",
  },
  "kazimierz-broadcast": {
    task: "broadcast",
    element: "score-lower-third-lock",
    interaction: "broadcast-wedge-snap",
    layout: "broadcast-zoning",
  },
  "rhine-lab": {
    task: "dashboard",
    element: "specimen-chamber-review-gate",
    interaction: "diagnostic-inset-calibration",
    layout: "laboratory-bench",
  },
  "laterano-notarial": {
    task: "dossier",
    element: "case-register-approval-ring",
    interaction: "ceremonial-double-ring",
    layout: "symmetrical-reading-paper",
  },
  "siracusa-dossier": {
    task: "dossier",
    element: "layered-evidence-hinge",
    interaction: "folded-docket-settle",
    layout: "layered-evidence-desk",
  },
  "kjerag-alpine": {
    task: "route",
    element: "altitude-weather-gate",
    interaction: "stitched-route-settle",
    layout: "elevation-ascent",
  },
  "iberia-nautical": {
    task: "report",
    element: "watch-heading-drift-ladder",
    interaction: "porthole-bearing-contract",
    layout: "radial-chart-watch",
  },
  "yan-archival": {
    task: "archive",
    element: "record-rail-transfer-slip",
    interaction: "folded-paper-seal-press",
    layout: "scroll-annotation-margin",
  },
  "penguin-logistics-street": {
    task: "route",
    element: "waybill-handoff-condition-tags",
    interaction: "ticketed-lane-snap",
    layout: "diagonal-handoff-lane",
  },
  "blacksteel-contract": {
    task: "dashboard",
    element: "assignment-rack-readiness-lock",
    interaction: "industrial-chamfer-lock",
    layout: "protected-equipment-rack",
  },
  "ursus-student": {
    task: "archive",
    element: "repaired-roster-alert-window",
    interaction: "repaired-paper-control",
    layout: "repaired-shared-document",
  },
};

type SignatureControlProfile = {
  key: string;
  type: "selector" | "matrix" | "stepper" | "latch";
  eyebrow: string;
  title: string;
  description: string;
  feedback: string;
  options?: string[];
  selected?: number[];
  value?: number;
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
  decrease?: string;
  increase?: string;
  off?: string;
  on?: string;
  secondary: {
    key: string;
    type:
      | "latch"
      | "commit"
      | "branch"
      | "disclosure"
      | "range"
      | "ring"
      | "pair"
      | "tags"
      | "interlock"
      | "corridor";
    eyebrow: string;
    title: string;
    description: string;
    feedback: string;
    options?: string[];
    selected?: number[];
    value?: number;
    min?: number;
    max?: number;
    step?: number;
    unit?: string;
    off?: string;
    on?: string;
    pending?: string;
    committed?: string;
    open?: string;
    closed?: string;
    panel?: string[];
    action?: string;
    prerequisite?: string;
    requiredPrimaryCount?: number;
    requiredPrimaryIndex?: number;
  };
};

const signatureControls: Record<Faction, SignatureControlProfile> = {
  "rhine-lab": {
    key: "tolerance-caliper",
    type: "stepper",
    eyebrow: "CALIBRATED INSTRUMENT",
    title: "样本容差卡尺",
    description: "以一度为单位收窄或放宽当前复核容差。",
    feedback: "当前允许温差",
    value: 3,
    min: 1,
    max: 5,
    step: 1,
    unit: "°C",
    decrease: "收窄容差",
    increase: "放宽容差",
    secondary: {
      key: "containment-latch",
      type: "latch",
      eyebrow: "CONTAINMENT PREREQUISITE",
      title: "隔离舱二段锁",
      description: "容差复核完成后，才把当前观察阶段置于可提交状态。",
      feedback: "隔离状态",
      off: "安全待机",
      on: "已武装复核",
    },
  },
  "lungmen-municipal": {
    key: "ward-gate-matrix",
    type: "selector",
    eyebrow: "CIVIC ROUTE OWNER",
    title: "坊区闸门矩阵",
    description: "指定本案当前放行闸门，医疗让行次序保持不变。",
    feedback: "当前放行门位",
    options: ["东闸", "中央门", "码头北门"],
    selected: [1],
    secondary: {
      key: "permit-punch",
      type: "commit",
      eyebrow: "ONE-WAY PERMIT",
      title: "临时通行证打孔",
      description: "把当前闸门写入本次单向放行凭据，提交后保留缺口状态。",
      feedback: "通行证状态",
      pending: "待核验打孔",
      committed: "本次通行证已打孔",
      action: "核验并打孔",
    },
  },
  "kazimierz-broadcast": {
    key: "side-ownership-switch",
    type: "selector",
    eyebrow: "LIVE VIEW OWNER",
    title: "对局视角切换",
    description: "决定战术图和下三分之一信息条的归属方。",
    feedback: "当前播报视角",
    options: ["左方视角", "中线比较", "右方视角"],
    selected: [1],
    secondary: {
      key: "bracket-lock",
      type: "branch",
      eyebrow: "TOURNAMENT BRANCH",
      title: "赛事分支锁",
      description: "选择一个赛程分支，再把它锁入当前分析画面。",
      feedback: "赛程分支",
      options: ["上支", "主线", "下支"],
      selected: [1],
      pending: "等待播出锁",
      committed: "已锁入分析画面",
      action: "锁定分支",
    },
  },
  "laterano-notarial": {
    key: "witness-pair-toggle",
    type: "matrix",
    eyebrow: "WITNESSED AUTHORITY",
    title: "双见证契约",
    description: "双方声明独立确认，完整后才进入裁定。",
    feedback: "已确认声明",
    options: ["申请方声明", "见证方记录"],
    selected: [0, 1],
    secondary: {
      key: "exception-aperture",
      type: "disclosure",
      eyebrow: "BOUNDED EXCEPTION",
      title: "例外孔径",
      description: "展开独立的例外判定，不遮挡双方声明与批准条件。",
      feedback: "例外判定",
      closed: "孔径关闭 · 无例外",
      open: "孔径开启 · 需复核",
      panel: ["时段变更需二次见证", "原责任范围保持不变"],
    },
  },
  "siracusa-dossier": {
    key: "docket-leaf-tabs",
    type: "selector",
    eyebrow: "EVIDENCE PROVENANCE",
    title: "卷宗叶签",
    description: "切换程序视图，同时保留原始证据的阅读位置。",
    feedback: "当前卷宗页",
    options: ["证据", "证词", "时序", "意见"],
    selected: [0],
    secondary: {
      key: "provenance-hinge",
      type: "disclosure",
      eyebrow: "SOURCE RELATION",
      title: "来源铰链",
      description: "沿卷宗折角展开来源关系，主证据仍停留在当前阅读位置。",
      feedback: "来源关系",
      closed: "来源页合拢",
      open: "来源页已展开",
      panel: ["主记录：登记时点 09:20", "附件：形成时点 09:47 · 晚 27 分钟"],
    },
  },
  "kjerag-alpine": {
    key: "stitched-weather-gates",
    type: "matrix",
    eyebrow: "ROUTE THRESHOLDS",
    title: "缝合天气闸",
    description: "逐项核验路线条件，缺失条件会保持可见。",
    feedback: "已满足条件",
    options: ["能见度", "侧风", "积雪承载"],
    selected: [0, 1],
    secondary: {
      key: "altitude-knot-slider",
      type: "range",
      eyebrow: "ASCENT THRESHOLD",
      title: "海拔结滑杆",
      description: "以五十米为一结设置本次路线的适应高度。",
      feedback: "适应高度",
      value: 2350,
      min: 2200,
      max: 2600,
      step: 50,
      unit: " m",
    },
  },
  "iberia-nautical": {
    key: "drift-trim-wheel",
    type: "stepper",
    eyebrow: "COURSE INSTRUMENT",
    title: "偏航微调轮",
    description: "以 0.2° 为单位修正核验航向。",
    feedback: "当前偏航修正",
    value: 1.6,
    min: -4,
    max: 4,
    step: 0.2,
    unit: "°",
    decrease: "向左修正 0.2 度",
    increase: "向右修正 0.2 度",
    secondary: {
      key: "watch-ring-selector",
      type: "ring",
      eyebrow: "WATCHKEEPING",
      title: "值守环",
      description: "把当前复核航向交给一个明确的值守时段。",
      feedback: "当前值守",
      options: ["晨更", "日更", "暮更"],
      selected: [1],
    },
  },
  "yan-archival": {
    key: "seal-press",
    type: "latch",
    eyebrow: "RECORD COMMITMENT",
    title: "案牍钤印",
    description: "一次落印表示已复核，再次按下撤回未提交状态。",
    feedback: "批复记录",
    off: "待钤印",
    on: "已复核",
    secondary: {
      key: "annotation-margin-toggle",
      type: "disclosure",
      eyebrow: "EDITORIAL MARGIN",
      title: "批注边栏",
      description: "沿案牍右侧展开责任与时限批注，不覆盖正文。",
      feedback: "批注边栏",
      closed: "边栏收起",
      open: "边栏展开",
      panel: ["责任：道路事务组", "时限：下一次跨署复核前"],
    },
  },
  "leithanien-conservatory": {
    key: "cadence-stepper",
    type: "selector",
    eyebrow: "CUE OWNERSHIP",
    title: "演序节点",
    description: "选择当前责任提示点，并保留下段准备状态。",
    feedback: "当前责任段",
    options: ["引子", "第一提示", "中央换场", "终止式"],
    selected: [1],
    secondary: {
      key: "correspondence-closure",
      type: "pair",
      eyebrow: "PAIRED CUE OWNERS",
      title: "对应闭合",
      description: "舞台与演奏提示分别确认，双方就绪后中央终止式才闭合。",
      feedback: "对应状态",
      options: ["舞台提示", "演奏提示"],
      pending: "尚未形成对应",
      committed: "双方提示已闭合",
    },
  },
  "penguin-logistics-street": {
    key: "courier-relay-rail",
    type: "selector",
    eyebrow: "HANDOFF LANE",
    title: "配送员接力轨",
    description: "运单、目的地与下一位配送员保持绑定。",
    feedback: "当前运单阶段",
    options: ["当前配送", "下位接力", "目的地签收"],
    selected: [1],
    secondary: {
      key: "parcel-condition-tear-tags",
      type: "tags",
      eyebrow: "PARCEL CONDITIONS",
      title: "包裹条件签",
      description: "逐张撕下已确认的处理条件，未确认标签继续附在运单上。",
      feedback: "已确认条件",
      options: ["防震", "冷藏", "限时"],
      selected: [0],
    },
  },
  "blacksteel-contract": {
    key: "equipment-bay-shutters",
    type: "matrix",
    eyebrow: "PROTECTED EQUIPMENT",
    title: "装备舱就绪闸",
    description: "逐项闭合装备舱，全部完成后解除部署锁。",
    feedback: "已闭合装备舱",
    options: ["通讯单元", "运输箱", "防护模块"],
    selected: [0, 2],
    secondary: {
      key: "prerequisite-interlock",
      type: "interlock",
      eyebrow: "DEPENDENCY INTERLOCK",
      title: "部署前置互锁",
      description: "三个装备舱必须全部闭合，合约出口才允许解除。",
      feedback: "部署互锁",
      pending: "仍有装备舱未闭合",
      committed: "合约出口已解除",
      action: "解除部署互锁",
      prerequisite: "闭合全部装备舱",
      requiredPrimaryCount: 3,
    },
  },
  "ursus-student": {
    key: "shared-supply-tabs",
    type: "matrix",
    eyebrow: "SHARED RESPONSIBILITY",
    title: "共用物资责任条",
    description: "在受损记录上标明已经有人接手的安置物资。",
    feedback: "已有人接手",
    options: ["医务", "热食", "保暖", "转移车"],
    selected: [0, 2],
    secondary: {
      key: "transfer-corridor-latch",
      type: "corridor",
      eyebrow: "SAFE TRANSFER",
      title: "转移通道锁",
      description: "至少三项责任有人接手，且转移车必须明确归属，通道才可开启。",
      feedback: "转移通道",
      pending: "通道保持关闭",
      committed: "安全转移通道已开启",
      action: "打开转移通道",
      prerequisite: "需要三项责任与转移车归属",
      requiredPrimaryCount: 3,
      requiredPrimaryIndex: 3,
    },
  },
};

type FactionControlLabProfile = {
  eyebrow: string;
  title: string;
  description: string;
  entryLabel: string;
  defaultEntry: string;
  placeholder: string;
  helper: string;
  selectLabel: string;
  selectOptions: string[];
  radioLabel: string;
  radioOptions: string[];
  switchLabel: string;
  checkboxLabel: string;
  rangeLabel: string;
  rangeMin: number;
  rangeMax: number;
  rangeStep: number;
  rangeDefault: number;
  rangeUnit: string;
  commitLabel: string;
  consequence: string;
  success: string;
  layout: string;
};

const factionControlLabs: Record<Faction, FactionControlLabProfile> = {
  "rhine-lab": {
    eyebrow: "DIAGNOSTIC PRIMITIVE SUITE",
    title: "莱茵生命 · 观察复核控件台",
    description: "传统表单控件被组织成实验条目、隔离舱与阈值复核三段。",
    entryLabel: "观察条目",
    defaultEntry: "样本温差复核",
    placeholder: "输入需要复核的观察内容",
    helper: "至少四个字；保存后进入当前观察记录。",
    selectLabel: "隔离舱",
    selectOptions: ["隔离舱 A", "隔离舱 B", "复核队列"],
    radioLabel: "处理阶段",
    radioOptions: ["观察", "复核", "封存"],
    switchLabel: "异常提醒",
    checkboxLabel: "容差阈值已经核验",
    rangeLabel: "允许温差",
    rangeMin: 1,
    rangeMax: 5,
    rangeStep: 1,
    rangeDefault: 3,
    rangeUnit: "°C",
    commitLabel: "提交观察复核",
    consequence: "提交后会把条目、隔离舱、处理阶段和允许温差写入同一复核记录。",
    success: "观察复核记录已写入当前实验。",
    layout: "diagnostic-bench",
  },
  "lungmen-municipal": {
    eyebrow: "CIVIC PERMIT PRIMITIVE SUITE",
    title: "龙门 · 通行凭据控件台",
    description: "输入、选择和提交沿坊区闸门轴排布，红色只用于最终签发。",
    entryLabel: "通行事由",
    defaultEntry: "北门医务车辆放行",
    placeholder: "填写本次通行事由",
    helper: "事由会出现在临时通行凭据上。",
    selectLabel: "责任闸口",
    selectOptions: ["东闸", "中央门", "码头北门"],
    radioLabel: "让行级别",
    radioOptions: ["常规", "医疗优先", "紧急"],
    switchLabel: "同步沿线闸口",
    checkboxLabel: "责任岗已经签收",
    rangeLabel: "放行时窗",
    rangeMin: 10,
    rangeMax: 60,
    rangeStep: 5,
    rangeDefault: 30,
    rangeUnit: " 分",
    commitLabel: "签发临时凭据",
    consequence: "签发后当前闸口、让行级别与时窗会成为一次有效的通行凭据。",
    success: "临时通行凭据已签发并同步沿线闸口。",
    layout: "civic-gate-axis",
  },
  "kazimierz-broadcast": {
    eyebrow: "BROADCAST PRIMITIVE SUITE",
    title: "卡西米尔 · 播出叠层控件台",
    description: "传统控件进入直播横幅、分析分支和下三分之一信息条。",
    entryLabel: "播出标记",
    defaultEntry: "中央局面转折",
    placeholder: "填写回放标记",
    helper: "标记只用于当前录像时间轴。",
    selectLabel: "分析视角",
    selectOptions: ["左方视角", "中线比较", "右方视角"],
    radioLabel: "叠层密度",
    radioOptions: ["精简", "标准", "数据"],
    switchLabel: "显示下三分之一",
    checkboxLabel: "回放点已经复核",
    rangeLabel: "回放位置",
    rangeMin: 0,
    rangeMax: 100,
    rangeStep: 5,
    rangeDefault: 65,
    rangeUnit: "%",
    commitLabel: "锁定播出状态",
    consequence: "锁定后视角、回放点和叠层密度会作为一组播出状态保存。",
    success: "当前分析画面已锁定到播出队列。",
    layout: "broadcast-frame",
  },
  "laterano-notarial": {
    eyebrow: "NOTARIAL PRIMITIVE SUITE",
    title: "拉特兰 · 审议批准控件台",
    description: "通用表单被收束为对称阅读纸、当事方选择与最终批准环。",
    entryLabel: "审议事项",
    defaultEntry: "公共通行时段变更",
    placeholder: "填写需要审议的事项",
    helper: "事项文字会进入批准文书的主标题。",
    selectLabel: "当前当事方",
    selectOptions: ["申请方", "见证方", "复核方"],
    radioLabel: "审议结论",
    radioOptions: ["保留", "附条件", "批准"],
    switchLabel: "展开例外说明",
    checkboxLabel: "双方声明已经完整",
    rangeLabel: "生效延迟",
    rangeMin: 0,
    rangeMax: 60,
    rangeStep: 10,
    rangeDefault: 20,
    rangeUnit: " 分",
    commitLabel: "进入正式批准",
    consequence: "批准前仍可返回修改；确认后结论与生效延迟会写入审议记录。",
    success: "审议结论已完成双环确认。",
    layout: "symmetric-paper",
  },
  "siracusa-dossier": {
    eyebrow: "DOSSIER PRIMITIVE SUITE",
    title: "叙拉古 · 证据程序控件台",
    description: "输入、来源选择和程序确认分布在层叠卷宗与裁定拉签之间。",
    entryLabel: "证据摘要",
    defaultEntry: "附件形成时间晚于主记录",
    placeholder: "概括当前证据差异",
    helper: "摘要必须保持为程序描述，不把主张写成事实。",
    selectLabel: "卷宗叶",
    selectOptions: ["证据", "证词", "时序"],
    radioLabel: "程序状态",
    radioOptions: ["待核", "需补充", "可裁定"],
    switchLabel: "并列来源",
    checkboxLabel: "来源关系已经确认",
    rangeLabel: "形成时间差",
    rangeMin: 0,
    rangeMax: 60,
    rangeStep: 3,
    rangeDefault: 27,
    rangeUnit: " 分",
    commitLabel: "提交程序意见",
    consequence: "提交后只记录来源关系、时间差与程序意见，不改写原始证据。",
    success: "程序意见已附在当前卷宗底边。",
    layout: "layered-docket",
  },
  "kjerag-alpine": {
    eyebrow: "ALPINE ROUTE PRIMITIVE SUITE",
    title: "谢拉格 · 高原通行控件台",
    description: "传统控件沿天气 lintel、路线节点与高处通行门逐级上升。",
    entryLabel: "路线说明",
    defaultEntry: "西侧补给路线复核",
    placeholder: "填写路线用途",
    helper: "说明与路线、天气阈值共同构成出发条件。",
    selectLabel: "路线",
    selectOptions: ["西侧补给线", "南谷短线", "上层仓线"],
    radioLabel: "出发窗口",
    radioOptions: ["早窗", "午窗", "延后"],
    switchLabel: "持续天气更新",
    checkboxLabel: "安全阈值已经确认",
    rangeLabel: "适应高度",
    rangeMin: 2200,
    rangeMax: 2600,
    rangeStep: 50,
    rangeDefault: 2350,
    rangeUnit: " m",
    commitLabel: "开启通行窗口",
    consequence: "开启后路线、窗口与适应高度会固定到本次高原通行计划。",
    success: "通行窗口已在高处路线门开启。",
    layout: "elevation-ascent",
  },
  "iberia-nautical": {
    eyebrow: "WATCHKEEPING PRIMITIVE SUITE",
    title: "伊比利亚 · 航向值守控件台",
    description: "通用控件围绕航向仪、值守环与舷窗式确认区组织。",
    entryLabel: "航向报告",
    defaultEntry: "外港归航航向复核",
    placeholder: "填写航向复核说明",
    helper: "说明与航向值、值守时段同时归档。",
    selectLabel: "值守班次",
    selectOptions: ["晨更", "日更", "暮更"],
    radioLabel: "航向处置",
    radioOptions: ["保持", "微调", "避让"],
    switchLabel: "偏航提醒",
    checkboxLabel: "船桥记录已经核验",
    rangeLabel: "核验航向",
    rangeMin: 180,
    rangeMax: 240,
    rangeStep: 2,
    rangeDefault: 214,
    rangeUnit: "°",
    commitLabel: "归档航向报告",
    consequence: "归档后航向、处置与班次会进入同一值守报告，不再显示为实时读数。",
    success: "航向报告已归档到当前值守。",
    layout: "radial-watch",
  },
  "yan-archival": {
    eyebrow: "ARCHIVAL PRIMITIVE SUITE",
    title: "炎国 · 跨署呈报控件台",
    description: "输入与选择落在行政纸页，开关和校验留在独立批注边栏。",
    entryLabel: "呈报摘要",
    defaultEntry: "东路分段修缮复核",
    placeholder: "填写呈报摘要",
    helper: "摘要进入案牍正文，批注只记录责任和时限。",
    selectLabel: "接收署",
    selectOptions: ["道路事务组", "工务复核处", "档案处"],
    radioLabel: "案牍阶段",
    radioOptions: ["拟稿", "复核", "归档"],
    switchLabel: "显示批注边栏",
    checkboxLabel: "责任与时限已经核对",
    rangeLabel: "生效时长",
    rangeMin: 1,
    rangeMax: 12,
    rangeStep: 1,
    rangeDefault: 6,
    rangeUnit: " 小时",
    commitLabel: "钤印并呈报",
    consequence: "落印只发生一次；接收署、阶段与时长会写入跨署记录。",
    success: "跨署呈报已经钤印并进入档案处。",
    layout: "annotation-sheet",
  },
  "leithanien-conservatory": {
    eyebrow: "CADENCE PRIMITIVE SUITE",
    title: "莱塔尼亚 · 排练提示控件台",
    description: "通用控件被编入演序、提示责任与终止式确认的水平节拍。",
    entryLabel: "排练提示",
    defaultEntry: "中央换场准备",
    placeholder: "填写提示内容",
    helper: "提示会出现在当前演序节点，不生成装饰性乐谱。",
    selectLabel: "演序段落",
    selectOptions: ["引子", "第一提示", "中央换场"],
    radioLabel: "责任角色",
    radioOptions: ["舞台", "演奏", "总控"],
    switchLabel: "同步双方提示",
    checkboxLabel: "责任人已经应答",
    rangeLabel: "当前提示点",
    rangeMin: 1,
    rangeMax: 16,
    rangeStep: 1,
    rangeDefault: 8,
    rangeUnit: " / 16",
    commitLabel: "闭合当前终止式",
    consequence: "闭合后提示内容、责任角色和提示点会成为下一段开始前的共同状态。",
    success: "双方提示已经对称闭合。",
    layout: "cadence-field",
  },
  "penguin-logistics-street": {
    eyebrow: "DISPATCH PRIMITIVE SUITE",
    title: "企鹅物流 · 城市交接控件台",
    description: "输入、条件和提交附着在深蓝城市路线上的可撕运单。",
    entryLabel: "运单备注",
    defaultEntry: "冷藏件下一站交接",
    placeholder: "填写配送备注",
    helper: "备注随运单移动，不会脱离目的地与下一位配送员。",
    selectLabel: "下一配送员",
    selectOptions: ["当前配送", "下位接力", "目的地签收"],
    radioLabel: "交接阶段",
    radioOptions: ["取件", "运输", "交接"],
    switchLabel: "发送路线提醒",
    checkboxLabel: "包裹条件已经确认",
    rangeLabel: "交接容差",
    rangeMin: 5,
    rangeMax: 30,
    rangeStep: 5,
    rangeDefault: 15,
    rangeUnit: " 分",
    commitLabel: "交给下一配送员",
    consequence: "提交后备注、包裹条件与容差会随运单进入下一段配送。",
    success: "运单已沿交接线移交下一配送员。",
    layout: "diagonal-waybill",
  },
  "blacksteel-contract": {
    eyebrow: "CONTRACT PRIMITIVE SUITE",
    title: "黑钢国际 · 合约就绪控件台",
    description: "通用控件被安置在任务顶轨、装备舱和出口互锁之间。",
    entryLabel: "合约范围",
    defaultEntry: "北侧仓储区固定值守",
    placeholder: "填写本次合约范围",
    helper: "范围必须明确包含与不包含的任务区域。",
    selectLabel: "任务分组",
    selectOptions: ["人员任务", "装备任务", "路线任务"],
    radioLabel: "就绪等级",
    radioOptions: ["核对", "封装", "可部署"],
    switchLabel: "联动合约范围",
    checkboxLabel: "装备与路线前置均已闭合",
    rangeLabel: "就绪阈值",
    rangeMin: 50,
    rangeMax: 100,
    rangeStep: 10,
    rangeDefault: 80,
    rangeUnit: "%",
    commitLabel: "解除部署出口",
    consequence: "解除后合约范围、任务分组与就绪阈值会作为一次部署条件锁定。",
    success: "部署出口已解除，合约边界保持可见。",
    layout: "equipment-rack",
  },
  "ursus-student": {
    eyebrow: "REPAIRED RECORD PRIMITIVE SUITE",
    title: "乌萨斯学生自治团 · 安置记录控件台",
    description: "传统控件保持为修补纸页、学生责任与克制的安全转移记录。",
    entryLabel: "转移备注",
    defaultEntry: "医务与保暖物资随队",
    placeholder: "填写安全转移备注",
    helper: "备注只记录生存协调，不使用煽情或军事化描述。",
    selectLabel: "安置点",
    selectOptions: ["东侧防空层", "旧礼堂避难点", "临时医务室"],
    radioLabel: "转移次序",
    radioOptions: ["医务先行", "分组转移", "等待窗口"],
    switchLabel: "开启低声提醒",
    checkboxLabel: "学生责任人已经明确",
    rangeLabel: "安全窗口",
    rangeMin: 10,
    rangeMax: 60,
    rangeStep: 5,
    rangeDefault: 25,
    rangeUnit: " 分",
    commitLabel: "写入共享转移记录",
    consequence: "确认后备注、安置点、责任与窗口会写在共享记录，不代表乌萨斯国家身份。",
    success: "转移安排已写入学生共享记录。",
    layout: "repaired-document",
  },
};

function FactionControlLab({
  faction,
  onClose,
}: {
  faction: Faction;
  onClose: () => void;
}) {
  const profile = factionControlLabs[faction];
  const idPrefix = `control-lab-${faction}`;
  const [entry, setEntry] = useState(profile.defaultEntry);
  const [scope, setScope] = useState(profile.selectOptions[0]);
  const [mode, setMode] = useState(profile.radioOptions[1]);
  const [syncEnabled, setSyncEnabled] = useState(true);
  const [acknowledged, setAcknowledged] = useState(false);
  const [rangeValue, setRangeValue] = useState(profile.rangeDefault);
  const [touched, setTouched] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [lastCommit, setLastCommit] = useState("");
  const [toast, setToast] = useState("");
  const labRef = useRef<HTMLDialogElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const menuRef = useRef<HTMLDetailsElement>(null);

  const entryValid = entry.trim().length >= 4;
  const draftKey = JSON.stringify([entry.trim(), scope, mode, syncEnabled, acknowledged, rangeValue]);
  const committed = !busy && lastCommit === draftKey;
  const ready = entryValid && acknowledged && !busy && !committed;
  const actionHint = busy
    ? "正在写入已确认的内容。"
    : committed
      ? "当前内容已写入，修改字段后可再次提交。"
      : !entryValid
        ? "请在输入区填写至少四个字。"
        : !acknowledged
          ? `请先确认：${profile.checkboxLabel}`
          : "";
  const completion =
    (entryValid ? 30 : 0) +
    (acknowledged ? 30 : 0) +
    (scope ? 15 : 0) +
    (mode ? 15 : 0) +
    (syncEnabled ? 10 : 0);
  const rangeProgress =
    ((rangeValue - profile.rangeMin) /
      (profile.rangeMax - profile.rangeMin)) *
    100;

  useEffect(() => {
    labRef.current?.showModal();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (confirmOpen && !dialog.open) {
      dialog.showModal();
    } else if (!confirmOpen && dialog.open) {
      dialog.close();
    }
  }, [confirmOpen]);

  useEffect(() => {
    if (!busy) return;
    const timer = window.setTimeout(() => {
      setBusy(false);
      setToast(profile.success);
    }, 680);
    return () => window.clearTimeout(timer);
  }, [busy, profile.success]);

  const closeMenu = () => {
    menuRef.current?.removeAttribute("open");
  };

  const resetLab = () => {
    if (busy) return;
    setEntry(profile.defaultEntry);
    setScope(profile.selectOptions[0]);
    setMode(profile.radioOptions[1]);
    setSyncEnabled(true);
    setAcknowledged(false);
    setRangeValue(profile.rangeDefault);
    setTouched(false);
    setLastCommit("");
    setToast("已恢复本阵营控件台默认值。");
    closeMenu();
  };

  const copySummary = async () => {
    const summary = `${entry}｜${scope}｜${mode}｜${rangeValue}${profile.rangeUnit}`;
    try {
      if (!navigator.clipboard) throw new Error("clipboard unavailable");
      await navigator.clipboard.writeText(summary);
      setToast("当前控件摘要已复制。");
    } catch {
      setToast("当前环境未开放剪贴板，摘要仍保留在确认区。");
    }
    closeMenu();
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setTouched(true);
    if (ready) setConfirmOpen(true);
  };

  const commitLab = () => {
    setConfirmOpen(false);
    setToast("");
    setLastCommit(draftKey);
    setBusy(true);
  };

  return (
    <dialog
      ref={labRef}
      aria-labelledby={`${idPrefix}-title`}
      className={`faction-control-lab control-lab-${faction}`}
      data-lab-layout={profile.layout}
      onClose={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}
    >
      <section
        className="control-lab-shell"
        aria-labelledby={`${idPrefix}-title`}
      >
        <header className="control-lab-head">
          <div>
            <span>{profile.eyebrow}</span>
            <h2 id={`${idPrefix}-title`}>{profile.title}</h2>
            <p>{profile.description}</p>
          </div>

          <div className="control-lab-tools">
            <details ref={menuRef} className="control-lab-menu">
              <summary aria-label="打开控件台菜单">更多</summary>
              <div>
                <button type="button" onClick={copySummary}>
                  复制当前摘要
                </button>
                <button type="button" onClick={resetLab} disabled={busy}>
                  恢复阵营默认值
                </button>
                <button type="button" disabled>
                  批量处理 · 前置不足
                </button>
              </div>
            </details>
            <button
              type="button"
              className="control-lab-close"
              aria-label="关闭完整控件实验台"
              onClick={() => labRef.current?.close()}
            >
              ×
            </button>
          </div>
        </header>

        <form
          className="control-lab-form"
          aria-busy={busy}
          onSubmit={handleSubmit}
        >
          <section className="lab-zone lab-entry-zone">
            <header>
              <span>01 / TEXT INPUT</span>
              <b>输入、清除与校验</b>
            </header>
            <div className="lab-field-heading">
              <label htmlFor={`${idPrefix}-entry`}>
                {profile.entryLabel}
              </label>
              <span className="lab-tooltip">
                <button
                  type="button"
                  aria-describedby={`${idPrefix}-tooltip`}
                >
                  ?
                </button>
                <span id={`${idPrefix}-tooltip`} role="tooltip">
                  {profile.helper}
                </span>
              </span>
            </div>
            <div className="lab-text-control" data-invalid={touched && !entryValid}>
              <input
                id={`${idPrefix}-entry`}
                type="text"
                value={entry}
                placeholder={profile.placeholder}
                aria-invalid={touched && !entryValid}
                aria-describedby={`${idPrefix}-entry-help`}
                onBlur={() => setTouched(true)}
                onChange={(event) => {
                  setEntry(event.currentTarget.value);
                  setToast("");
                }}
              />
              <button
                type="button"
                aria-label={`清除${profile.entryLabel}`}
                disabled={!entry}
                onClick={() => {
                  setEntry("");
                  setTouched(true);
                }}
              >
                清除
              </button>
            </div>
            <small
              id={`${idPrefix}-entry-help`}
              className={touched && !entryValid ? "is-error" : ""}
            >
              {touched && !entryValid
                ? "请至少输入四个字后再继续。"
                : profile.helper}
            </small>
          </section>

          <section className="lab-zone lab-choice-zone">
            <header>
              <span>02 / SELECT + RADIO</span>
              <b>选择与分组</b>
            </header>
            <label className="lab-select-field">
              <span>{profile.selectLabel}</span>
              <select
                value={scope}
                onChange={(event) => setScope(event.currentTarget.value)}
              >
                {profile.selectOptions.map((option) => (
                  <option key={option}>{option}</option>
                ))}
              </select>
            </label>
            <fieldset className="lab-radio-group">
              <legend>{profile.radioLabel}</legend>
              {profile.radioOptions.map((option) => (
                <label key={option}>
                  <input
                    type="radio"
                    name={`${idPrefix}-mode`}
                    value={option}
                    checked={mode === option}
                    onChange={(event) => setMode(event.currentTarget.value)}
                  />
                  <i aria-hidden="true" />
                  <span>{option}</span>
                </label>
              ))}
            </fieldset>
          </section>

          <section className="lab-zone lab-binary-zone">
            <header>
              <span>03 / CHECK + SWITCH</span>
              <b>二元状态</b>
            </header>
            <label className="lab-check-control">
              <input
                type="checkbox"
                checked={acknowledged}
                onChange={(event) =>
                  setAcknowledged(event.currentTarget.checked)
                }
              />
              <i aria-hidden="true" />
              <span>{profile.checkboxLabel}</span>
            </label>
            <label className="lab-switch-control">
              <input
                type="checkbox"
                role="switch"
                checked={syncEnabled}
                onChange={(event) =>
                  setSyncEnabled(event.currentTarget.checked)
                }
              />
              <i aria-hidden="true">
                <span />
              </i>
              <span>{profile.switchLabel}</span>
              <b>{syncEnabled ? "开启" : "关闭"}</b>
            </label>
          </section>

          <section className="lab-zone lab-instrument-zone">
            <header>
              <span>04 / RANGE + PROGRESS</span>
              <b>连续值与完成度</b>
            </header>
            <div className="lab-range-heading">
              <label htmlFor={`${idPrefix}-range`}>
                {profile.rangeLabel}
              </label>
              <output htmlFor={`${idPrefix}-range`}>
                {rangeValue}
                {profile.rangeUnit}
              </output>
            </div>
            <input
              id={`${idPrefix}-range`}
              className="lab-range-control"
              type="range"
              min={profile.rangeMin}
              max={profile.rangeMax}
              step={profile.rangeStep}
              value={rangeValue}
              style={
                {
                  "--lab-range-progress": `${rangeProgress}%`,
                } as CSSProperties
              }
              onChange={(event) =>
                setRangeValue(Number(event.currentTarget.value))
              }
            />
            <div className="lab-progress-row">
              <span>表单完成度</span>
              <progress max="100" value={completion}>
                {completion}%
              </progress>
              <output>{completion}%</output>
            </div>
          </section>

          <section className="lab-zone lab-action-zone">
            <header>
              <b>确认写入</b>
            </header>
            <dl>
              <div>
                <dt>{profile.entryLabel}</dt>
                <dd>{entry || "尚未填写"}</dd>
              </div>
              <div>
                <dt>{profile.selectLabel}</dt>
                <dd>{scope}</dd>
              </div>
              <div>
                <dt>{profile.radioLabel}</dt>
                <dd>{mode}</dd>
              </div>
            </dl>
            <p>{profile.consequence}</p>
            <button
              type="submit"
              className="lab-primary-action"
              disabled={!ready}
              data-busy={busy}
              data-committed={committed}
              aria-describedby={actionHint ? `${idPrefix}-action-hint` : undefined}
            >
              {busy ? (
                <>
                  <i aria-hidden="true" />
                  正在写入…
                </>
              ) : committed ? "已写入" : (
                profile.commitLabel
              )}
            </button>
            {actionHint ? <small id={`${idPrefix}-action-hint`}>{actionHint}</small> : null}
            {toast ? (
              <div className="control-lab-toast" role="status" aria-live="polite">
                <span>{toast}</span>
                <button
                  type="button"
                  aria-label="关闭结果提示"
                  onClick={() => setToast("")}
                >
                  ×
                </button>
              </div>
            ) : null}
          </section>
        </form>

        <dialog
          ref={dialogRef}
          className="control-lab-dialog"
          aria-labelledby={`${idPrefix}-dialog-title`}
          onCancel={() => setConfirmOpen(false)}
          onClose={() => setConfirmOpen(false)}
        >
          <span>CONFIRM COMMITMENT / 最终确认</span>
          <h3 id={`${idPrefix}-dialog-title`}>{profile.commitLabel}</h3>
          <p>{profile.consequence}</p>
          <dl>
            <div>
              <dt>{profile.entryLabel}</dt>
              <dd>{entry}</dd>
            </div>
            <div>
              <dt>状态</dt>
              <dd>
                {scope} · {mode} · {rangeValue}
                {profile.rangeUnit}
              </dd>
            </div>
          </dl>
          <footer>
            <button type="button" onClick={() => setConfirmOpen(false)}>
              返回修改
            </button>
            <button type="button" className="is-confirm" onClick={commitLab}>
              确认写入
            </button>
          </footer>
        </dialog>

      </section>
    </dialog>
  );
}

function SignatureControlDock({ faction }: { faction: Faction }) {
  const profile = signatureControls[faction];
  const [open, setOpen] = useState(false);
  const [labOpen, setLabOpen] = useState(false);
  const [selected, setSelected] = useState<number[]>(profile.selected ?? []);
  const [value, setValue] = useState(profile.value ?? 0);
  const [latched, setLatched] = useState(false);
  const [secondarySelected, setSecondarySelected] = useState<number[]>(
    profile.secondary.selected ?? [],
  );
  const [secondaryValue, setSecondaryValue] = useState(
    profile.secondary.value ?? 0,
  );
  const [secondaryActive, setSecondaryActive] = useState(false);
  const [secondaryOpen, setSecondaryOpen] = useState(false);
  const [secondaryCommitted, setSecondaryCommitted] = useState(false);
  const [pairReady, setPairReady] = useState([false, false]);

  const selectedLabels =
    profile.options?.filter((_, index) => selected.includes(index)) ?? [];
  const digits = Number.isInteger(profile.step ?? 1) ? 0 : 1;
  const secondary = profile.secondary;
  const secondaryDigits = Number.isInteger(secondary.step ?? 1) ? 0 : 1;
  const secondaryLabels =
    secondary.options?.filter((_, index) =>
      secondarySelected.includes(index),
    ) ?? [];
  const primaryReady =
    selected.length >= (secondary.requiredPrimaryCount ?? 0) &&
    (secondary.requiredPrimaryIndex === undefined ||
      selected.includes(secondary.requiredPrimaryIndex));
  const pairComplete = pairReady.every(Boolean);

  const toggleOption = (index: number) => {
    if (
      secondary.type === "interlock" ||
      secondary.type === "corridor"
    ) {
      setSecondaryCommitted(false);
    }
    if (profile.type === "selector") {
      setSelected([index]);
      return;
    }
    setSelected((current) =>
      current.includes(index)
        ? current.filter((entry) => entry !== index)
        : [...current, index],
    );
  };

  const secondaryStatus = (() => {
    switch (secondary.type) {
      case "range":
        return `${secondaryValue.toFixed(secondaryDigits)}${secondary.unit}`;
      case "latch":
        return secondaryActive ? secondary.on : secondary.off;
      case "commit":
        return secondaryCommitted ? secondary.committed : secondary.pending;
      case "branch":
        return `${secondarySelected.length ? secondaryLabels[0] : "未选分支"} · ${
          secondaryCommitted ? secondary.committed : secondary.pending
        }`;
      case "disclosure":
        return secondaryOpen ? secondary.open : secondary.closed;
      case "ring":
        return secondaryLabels[0] ?? "未安排";
      case "pair":
        return pairComplete
          ? secondary.committed
          : `${pairReady.filter(Boolean).length} / 2 已确认`;
      case "tags":
        return secondaryLabels.length ? secondaryLabels.join("、") : "尚未撕取";
      case "interlock":
      case "corridor":
        return secondaryCommitted
          ? secondary.committed
          : primaryReady
            ? "前置条件已满足"
            : secondary.pending;
    }
  })();

  return (
    <>
      <aside
        className={`signature-control-dock signature-${faction} ${open ? "is-open" : "is-collapsed"}`}
        data-signature-key={profile.key}
        aria-label={`${profile.title}阵营专属控件`}
      >
      <button
        type="button"
        className="signature-dock-trigger"
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
      >
        <span>阵营专属控件</span>
        <b>{profile.title}</b>
        <i aria-hidden="true">{open ? "收起" : "展开"}</i>
      </button>

      {open ? (
        <div className="signature-dock-panel">
          <header><p>{profile.description}</p></header>

          {profile.type === "stepper" ? (
            <div
              className="signature-stepper"
              role="group"
              aria-label={profile.title}
            >
              <button
                type="button"
                disabled={value <= (profile.min ?? value)}
                aria-label={profile.decrease}
                onClick={() =>
                  setValue((current) =>
                    Math.max(
                      profile.min ?? current,
                      Number(
                        (current - (profile.step ?? 1)).toFixed(digits),
                      ),
                    ),
                  )
                }
              >
                −
              </button>
              <output>
                {value.toFixed(digits)}
                {profile.unit}
              </output>
              <button
                type="button"
                disabled={value >= (profile.max ?? value)}
                aria-label={profile.increase}
                onClick={() =>
                  setValue((current) =>
                    Math.min(
                      profile.max ?? current,
                      Number(
                        (current + (profile.step ?? 1)).toFixed(digits),
                      ),
                    ),
                  )
                }
              >
                ＋
              </button>
            </div>
          ) : profile.type === "latch" ? (
            <button
              type="button"
              className="signature-latch"
              aria-pressed={latched}
              onClick={() => setLatched((current) => !current)}
            >
              <span aria-hidden="true">
                <i />
              </span>
              <b>{latched ? profile.on : profile.off}</b>
            </button>
          ) : (
            <div
              className="signature-options"
              role="group"
              aria-label={profile.title}
            >
              {profile.options?.map((option, index) => (
                <button
                  type="button"
                  key={option}
                  aria-pressed={selected.includes(index)}
                  onClick={() => toggleOption(index)}
                >
                  <span>{String(index + 1).padStart(2, "0")}</span>
                  <b>{option}</b>
                </button>
              ))}
            </div>
          )}

          <p className="signature-live" aria-live="polite">
            {profile.feedback}：
            {profile.type === "stepper"
              ? `${value.toFixed(digits)}${profile.unit}`
              : profile.type === "latch"
                ? latched
                  ? profile.on
                  : profile.off
                : selectedLabels.length
                  ? selectedLabels.join("、")
                  : "尚未确认"}
          </p>

          <section
            className="signature-secondary"
            data-secondary-key={secondary.key}
            aria-labelledby={`${secondary.key}-title`}
          >
            <header>
              <span>{secondary.eyebrow}</span>
              <h3 id={`${secondary.key}-title`}>{secondary.title}</h3>
              <p>{secondary.description}</p>
            </header>

            {secondary.type === "range" ? (
              <div className="secondary-range">
                <output htmlFor={`${secondary.key}-input`}>
                  {secondaryValue.toFixed(secondaryDigits)}
                  {secondary.unit}
                </output>
                <input
                  id={`${secondary.key}-input`}
                  type="range"
                  min={secondary.min}
                  max={secondary.max}
                  step={secondary.step}
                  value={secondaryValue}
                  style={
                    {
                      "--secondary-progress": `${
                        ((secondaryValue - (secondary.min ?? 0)) /
                          ((secondary.max ?? 1) - (secondary.min ?? 0))) *
                        100
                      }%`,
                    } as CSSProperties
                  }
                  aria-label={secondary.title}
                  onChange={(event) =>
                    setSecondaryValue(Number(event.currentTarget.value))
                  }
                />
                <div aria-hidden="true">
                  <span>{secondary.min}</span>
                  <span>{secondary.max}</span>
                </div>
              </div>
            ) : secondary.type === "latch" ? (
              <button
                type="button"
                className="secondary-latch"
                aria-pressed={secondaryActive}
                onClick={() => setSecondaryActive((current) => !current)}
              >
                <span aria-hidden="true">
                  <i />
                  <i />
                </span>
                <b>{secondaryActive ? secondary.on : secondary.off}</b>
              </button>
            ) : secondary.type === "commit" ? (
              <button
                type="button"
                className="secondary-commit"
                disabled={secondaryCommitted}
                onClick={() => setSecondaryCommitted(true)}
              >
                <span aria-hidden="true" />
                <b>
                  {secondaryCommitted
                    ? secondary.committed
                    : secondary.action}
                </b>
              </button>
            ) : secondary.type === "branch" ? (
              <div className="secondary-branch">
                <div role="group" aria-label="选择赛事分支">
                  {secondary.options?.map((option, index) => (
                    <button
                      type="button"
                      key={option}
                      aria-pressed={secondarySelected.includes(index)}
                      onClick={() => {
                        setSecondarySelected([index]);
                        setSecondaryCommitted(false);
                      }}
                    >
                      <i aria-hidden="true" />
                      <span>{option}</span>
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  className="branch-lock"
                  aria-pressed={secondaryCommitted}
                  onClick={() => setSecondaryCommitted((current) => !current)}
                >
                  {secondaryCommitted ? "解除播出锁" : secondary.action}
                </button>
              </div>
            ) : secondary.type === "disclosure" ? (
              <div className="secondary-disclosure">
                <button
                  type="button"
                  aria-expanded={secondaryOpen}
                  aria-controls={`${secondary.key}-panel`}
                  onClick={() => setSecondaryOpen((current) => !current)}
                >
                  <span aria-hidden="true" />
                  <b>{secondaryOpen ? secondary.open : secondary.closed}</b>
                </button>
                {secondaryOpen ? (
                  <div id={`${secondary.key}-panel`}>
                    {secondary.panel?.map((line) => <p key={line}>{line}</p>)}
                  </div>
                ) : null}
              </div>
            ) : secondary.type === "ring" ? (
              <div
                className="secondary-ring"
                role="radiogroup"
                aria-label={secondary.title}
              >
                {secondary.options?.map((option, index) => (
                  <button
                    type="button"
                    role="radio"
                    key={option}
                    aria-checked={secondarySelected.includes(index)}
                    onClick={() => setSecondarySelected([index])}
                  >
                    <i aria-hidden="true" />
                    <span>{option}</span>
                  </button>
                ))}
              </div>
            ) : secondary.type === "pair" ? (
              <div className="secondary-pair">
                {secondary.options?.map((option, index) => (
                  <button
                    type="button"
                    key={option}
                    aria-pressed={pairReady[index]}
                    onClick={() =>
                      setPairReady((current) =>
                        current.map((ready, entry) =>
                          entry === index ? !ready : ready,
                        ),
                      )
                    }
                  >
                    <i aria-hidden="true" />
                    <span>{option}</span>
                  </button>
                ))}
                <output data-complete={pairComplete}>
                  {pairComplete ? "闭合" : "待对应"}
                </output>
              </div>
            ) : secondary.type === "tags" ? (
              <div
                className="secondary-tags"
                role="group"
                aria-label={secondary.title}
              >
                {secondary.options?.map((option, index) => (
                  <button
                    type="button"
                    key={option}
                    aria-pressed={secondarySelected.includes(index)}
                    onClick={() =>
                      setSecondarySelected((current) =>
                        current.includes(index)
                          ? current.filter((entry) => entry !== index)
                          : [...current, index],
                      )
                    }
                  >
                    <i aria-hidden="true" />
                    <span>{option}</span>
                  </button>
                ))}
              </div>
            ) : (
              <div
                className={`secondary-dependent ${
                  primaryReady ? "is-ready" : "is-blocked"
                }`}
              >
                <div>
                  <span>
                    {selected.length} / {profile.options?.length ?? 0}
                  </span>
                  <b>
                    {primaryReady ? "允许执行" : secondary.prerequisite}
                  </b>
                </div>
                <button
                  type="button"
                  disabled={!primaryReady || secondaryCommitted}
                  onClick={() => setSecondaryCommitted(true)}
                >
                  {secondaryCommitted ? secondary.committed : secondary.action}
                </button>
              </div>
            )}

            <p className="secondary-live" aria-live="polite">
              {secondary.feedback}：{secondaryStatus}
            </p>
          </section>

          <button
            type="button"
            className="signature-lab-open"
            onClick={() => setLabOpen(true)}
          >
            <span>TRADITIONAL UI PRIMITIVES / 完整基础控件</span>
            <b>打开阵营控件实验台</b>
            <i aria-hidden="true">13 种状态 →</i>
          </button>
        </div>
      ) : null}
      </aside>

      {labOpen ? (
        <FactionControlLab
          key={faction}
          faction={faction}
          onClose={() => setLabOpen(false)}
        />
      ) : null}
    </>
  );
}

export default function Home() {
  const [{ faction, depth }, setSelection] = useState(readSelection);
  const [switcherOpen, setSwitcherOpen] = useState(false);
  const switcherRef = useRef<HTMLDialogElement>(null);
  const [routeId, setRouteId] = useState(routes[0].id);
  const [movementId, setMovementId] = useState(movements[1].id);
  const [broadcastId, setBroadcastId] = useState(broadcasts[0].id);
  const [experimentId, setExperimentId] = useState(experiments[0].id);
  const [caseId, setCaseId] = useState(notarialCases[0].id);
  const [proceedingId, setProceedingId] = useState(proceedings[0].id);
  const [alpineRouteId, setAlpineRouteId] = useState(alpineRoutes[0].id);
  const [voyageId, setVoyageId] = useState(voyages[0].id);
  const [archivalRecordId, setArchivalRecordId] = useState(
    archivalRecords[0].id,
  );
  const [deliveryId, setDeliveryId] = useState(deliveries[0].id);
  const [assignmentId, setAssignmentId] = useState(assignments[0].id);
  const [lungmenResult, setLungmenResult] = useState("");
  const [leithanienResult, setLeithanienResult] = useState("");
  const [kazimierzResult, setKazimierzResult] = useState("");
  const [rhineResult, setRhineResult] = useState("");
  const [lateranoResult, setLateranoResult] = useState("");
  const [siracusaResult, setSiracusaResult] = useState("");
  const [kjeragResult, setKjeragResult] = useState("");
  const [iberiaResult, setIberiaResult] = useState("");
  const [yanResult, setYanResult] = useState("");
  const [penguinResult, setPenguinResult] = useState("");
  const [blacksteelResult, setBlacksteelResult] = useState("");
  const [ursusResult, setUrsusResult] = useState("");
  const [centralGateVerified, setCentralGateVerified] = useState(true);
  const [medicalPriority, setMedicalPriority] = useState(true);
  const [permitPriority, setPermitPriority] = useState(2);
  const [cueRead, setCueRead] = useState(true);
  const [centralAisle, setCentralAisle] = useState(true);
  const [cadence, setCadence] = useState(72);
  const [midlineVisible, setMidlineVisible] = useState(true);
  const [sideLock, setSideLock] = useState(true);
  const [replayPosition, setReplayPosition] = useState(broadcasts[0].elapsed);
  const [provenanceConfirmed, setProvenanceConfirmed] = useState(true);
  const [rollbackPrepared, setRollbackPrepared] = useState(true);
  const [observationValue, setObservationValue] = useState(
    experiments[0].observation,
  );
  const [witnessConfirmed, setWitnessConfirmed] = useState(true);
  const [reversalRead, setReversalRead] = useState(true);
  const [approvalStage, setApprovalStage] = useState(notarialCases[0].stage);
  const [recordOriginal, setRecordOriginal] = useState(true);
  const [contextConfirmed, setContextConfirmed] = useState(true);
  const [differenceWindow, setDifferenceWindow] = useState(
    proceedings[0].threshold,
  );
  const [weatherSourceConfirmed, setWeatherSourceConfirmed] = useState(true);
  const [suspensionRuleRead, setSuspensionRuleRead] = useState(true);
  const [visibilityThreshold, setVisibilityThreshold] = useState(5);
  const [watchSourceConfirmed, setWatchSourceConfirmed] = useState(true);
  const [hazardRuleRead, setHazardRuleRead] = useState(true);
  const [driftThreshold, setDriftThreshold] = useState(voyages[0].threshold);
  const [originalRecordRetained, setOriginalRecordRetained] = useState(true);
  const [receivingOfficeConfirmed, setReceivingOfficeConfirmed] =
    useState(true);
  const [reviewWindowDays, setReviewWindowDays] = useState(
    archivalRecords[0].defaultWindow,
  );
  const [waybillVerified, setWaybillVerified] = useState(true);
  const [conditionTagsRead, setConditionTagsRead] = useState(true);
  const [loadLimit, setLoadLimit] = useState(deliveries[0].maxLoad);
  const [personnelReady, setPersonnelReady] = useState(true);
  const [equipmentSealed, setEquipmentSealed] = useState(true);
  const [readinessThreshold, setReadinessThreshold] = useState(
    assignments[0].threshold,
  );
  const [medicalSupplyReady, setMedicalSupplyReady] = useState(true);
  const [corridorVerified, setCorridorVerified] = useState(false);
  const [alertWindow, setAlertWindow] = useState(13);

  const selectedRoute =
    routes.find((route) => route.id === routeId) ?? routes[0];
  const selectedMovement =
    movements.find((movement) => movement.id === movementId) ?? movements[0];
  const selectedBroadcast =
    broadcasts.find((broadcast) => broadcast.id === broadcastId) ??
    broadcasts[0];
  const selectedExperiment =
    experiments.find((experiment) => experiment.id === experimentId) ??
    experiments[0];
  const selectedCase =
    notarialCases.find((entry) => entry.id === caseId) ?? notarialCases[0];
  const selectedProceeding =
    proceedings.find((entry) => entry.id === proceedingId) ?? proceedings[0];
  const selectedAlpineRoute =
    alpineRoutes.find((entry) => entry.id === alpineRouteId) ?? alpineRoutes[0];
  const selectedVoyage =
    voyages.find((entry) => entry.id === voyageId) ?? voyages[0];
  const selectedArchivalRecord =
    archivalRecords.find((entry) => entry.id === archivalRecordId) ??
    archivalRecords[0];
  const selectedDelivery =
    deliveries.find((entry) => entry.id === deliveryId) ?? deliveries[0];
  const selectedAssignment =
    assignments.find((entry) => entry.id === assignmentId) ?? assignments[0];
  const currentFactionOption =
    factionOptions.find((option) => option.id === faction) ?? factionOptions[0];
  const contract = factionContracts[faction];
  const taskReviews: Record<Faction, TaskReview> = {
    "lungmen-municipal": {
      heading: "签发临时通行令", record: selectedRoute.destination,
      detail: `${selectedRoute.id} · 让行级别 ${permitPriority}。通行令将加入沿线检查站的队列。`,
      done: "通行令已签发", result: lungmenResult,
      checks: [[centralGateVerified, "核验中央门"], [medicalPriority, "保留医疗通行优先"]],
    },
    "leithanien-conservatory": {
      heading: "锁定排练次序", record: selectedMovement.title,
      detail: `当前速度 ${cadence} BPM。锁定后由舞台监督解除次序。`,
      done: "排练次序已锁定", result: leithanienResult,
      checks: [[cueRead, "阅读首席提示"], [centralAisle, "保留中央通道"]],
    },
    "kazimierz-broadcast": {
      heading: "锁定播出状态", record: selectedBroadcast.id,
      detail: `回放点 ${replayPosition}%。主镜头与阵营叠层将一并锁定。`,
      done: "播出状态已锁定", result: kazimierzResult,
      checks: [[midlineVisible, "显示中线分析"], [sideLock, "锁定当前阵营"]],
    },
    "rhine-lab": {
      heading: "批准进入下一观察阶段", record: selectedExperiment.title,
      detail: `当前观察值 ${observationValue}，允许范围 ${selectedExperiment.range.join("–")}。超出范围须回滚。`,
      done: "观察阶段已批准", result: rhineResult,
      checks: [
        [provenanceConfirmed, "确认样本来源"],
        [rollbackPrepared, "保留回滚路径"],
        [observationValue >= selectedExperiment.range[0] && observationValue <= selectedExperiment.range[1],
          `观察值 ${observationValue} 超出 ${selectedExperiment.range.join("–")}`],
      ],
    },
    "laterano-notarial": {
      heading: "批准案卷", record: selectedCase.title,
      detail: `${selectedCase.effective}。例外状态为「${selectedCase.exception}」，将随案卷归档。`,
      done: "案卷已批准", result: lateranoResult,
      checks: [[witnessConfirmed, "确认见证材料"], [reversalRead, "阅读撤回规则"],
        [approvalStage >= 3, `当前为阶段 ${approvalStage}，须到达阶段 3`]],
    },
    "siracusa-dossier": {
      heading: "提交程序裁定", record: selectedProceeding.title,
      detail: `形成时间差 ${selectedProceeding.difference} 分钟，窗口 ${differenceWindow} 分钟。原始记录将保留。`,
      done: "裁定已提交", result: siracusaResult,
      checks: [[recordOriginal, "保留原始记录"], [contextConfirmed, "确认上下文"],
        [selectedProceeding.difference <= differenceWindow, `时间差 ${selectedProceeding.difference} 分钟超过 ${differenceWindow} 分钟窗口`]],
    },
    "kjerag-alpine": {
      heading: "开放离站窗口", record: selectedAlpineRoute.title,
      detail: `${selectedAlpineRoute.window} · 能见度 ${selectedAlpineRoute.visibility} km，侧风 ${selectedAlpineRoute.wind} m/s。门限失效时在最近核验点停留。`,
      done: "离站窗口已开放", result: kjeragResult,
      checks: [[weatherSourceConfirmed, "确认沿线天气来源"], [suspensionRuleRead, "阅读中止规则"],
        [selectedAlpineRoute.visibility >= visibilityThreshold, `能见度 ${selectedAlpineRoute.visibility} km 低于 ${visibilityThreshold} km 门限`],
        [selectedAlpineRoute.wind <= 25, `侧风 ${selectedAlpineRoute.wind} m/s 超过 25 m/s`]],
    },
    "iberia-nautical": {
      heading: "归档航向报告", record: selectedVoyage.title,
      detail: `${selectedVoyage.update}。偏航 ${selectedVoyage.drift}°，允许 ${driftThreshold}°。`,
      done: "航向报告已归档", result: iberiaResult,
      checks: [[watchSourceConfirmed, "确认值守来源"], [hazardRuleRead, "阅读风险规则"],
        [selectedVoyage.drift <= driftThreshold, `偏航 ${selectedVoyage.drift}° 超过 ${driftThreshold}°`]],
    },
    "yan-archival": {
      heading: "呈报并归档", record: selectedArchivalRecord.title,
      detail: `接收衙署为${selectedArchivalRecord.receivingOffice}。原记录将保留。`,
      done: "呈报已归档", result: yanResult,
      checks: [[originalRecordRetained, "保留原件"], [receivingOfficeConfirmed, "确认接收衙署"],
        [selectedArchivalRecord.elapsedDays <= reviewWindowDays, `已过 ${selectedArchivalRecord.elapsedDays} 日，超出 ${reviewWindowDays} 日复核期`]],
    },
    "penguin-logistics-street": {
      heading: "确认接力交接", record: selectedDelivery.title,
      detail: `负载 ${selectedDelivery.load} / ${loadLimit}，交接给${selectedDelivery.nextCourier}后开启下一路段。`,
      done: "交接已完成", result: penguinResult,
      checks: [[waybillVerified, "核验交接运单"], [conditionTagsRead, "确认包裹条件"],
        [selectedDelivery.load <= loadLimit, `负载 ${selectedDelivery.load} 超过上限 ${loadLimit}`]],
    },
    "blacksteel-contract": {
      heading: "锁定条件并部署", record: selectedAssignment.title,
      detail: `装备就绪度 ${selectedAssignment.readiness}%，门限 ${readinessThreshold}%。确认后开放 ${selectedAssignment.window} 的部署窗口。`,
      done: "部署条件已锁定", result: blacksteelResult,
      checks: [[personnelReady, "确认人员名单"], [equipmentSealed, "封存装备"],
        [selectedAssignment.readiness >= readinessThreshold, `就绪度 ${selectedAssignment.readiness}% 低于 ${readinessThreshold}%`]],
    },
    "ursus-student": {
      heading: "确认安全转移清单", record: "东廊 · 7 人",
      detail: `将在 ${alertWindow} 分钟窗口内前往门口交接。`,
      done: "转移清单已确认", result: ursusResult,
      checks: [[medicalSupplyReady, "核验应急物资"], [corridorVerified, "检查安全通道"],
        [alertWindow >= 8, `转移窗口为 ${alertWindow} 分钟，至少需要 8 分钟`]],
    },
  };
  const activeTask = taskReviews[faction];

  const clearFactionResults = () => {
    setLungmenResult("");
    setLeithanienResult("");
    setKazimierzResult("");
    setRhineResult("");
    setLateranoResult("");
    setSiracusaResult("");
    setKjeragResult("");
    setIberiaResult("");
    setYanResult("");
    setPenguinResult("");
    setBlacksteelResult("");
    setUrsusResult("");
  };

  const selectStudy = (nextFaction: Faction, nextDepth: Depth) => {
    if (nextFaction !== faction || nextDepth !== depth) {
      const url = new URL(window.location.href);
      url.searchParams.set("faction", nextFaction);
      url.searchParams.set("depth", nextDepth);
      window.history.pushState({}, "", url);
      setSelection({ faction: nextFaction, depth: nextDepth });
      if (nextFaction !== faction) clearFactionResults();
    }
    switcherRef.current?.close();
  };

  useEffect(() => {
    const syncHistory = () => setSelection(readSelection());
    window.addEventListener("popstate", syncHistory);
    return () => window.removeEventListener("popstate", syncHistory);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.terraFaction = faction;
    document.documentElement.dataset.terraDepth = depth;
    document.documentElement.dataset.terraTask = contract.task;
    document.documentElement.dataset.terraElement = contract.element;
    document.documentElement.dataset.terraInteraction = contract.interaction;
    document.documentElement.dataset.terraLayout = contract.layout;
    document.documentElement.dataset.terraControl =
      signatureControls[faction].key;
    document.title = `${currentFactionOption.label} · Ark UI`;
  }, [contract, currentFactionOption.label, depth, faction]);

  return (
    <main
      className="showcase"
      data-terra-faction={faction}
      data-terra-depth={depth}
      data-terra-task={contract.task}
      data-terra-element={contract.element}
      data-terra-interaction={contract.interaction}
      data-terra-layout={contract.layout}
      data-terra-control={signatureControls[faction].key}
    >
      <div className="faction-flyout">
        <button
          type="button"
          className="flyout-trigger"
          aria-expanded={switcherOpen}
          aria-controls="faction-switcher-panel"
          aria-haspopup="dialog"
          onClick={() => {
            switcherRef.current?.showModal();
            setSwitcherOpen(true);
          }}
        >
          <span className="flyout-current">
            <b>{currentFactionOption.label}</b>
            <small>{depth === "moderate" ? "中等" : "极繁"} · 切换阵营</small>
          </span>
          <i aria-hidden="true">↗</i>
        </button>
        <dialog
          ref={switcherRef}
          id="faction-switcher-panel"
          className="study-switcher study-picker"
          aria-labelledby="faction-switcher-title"
          onClose={() => setSwitcherOpen(false)}
          onClick={(event) => {
            if (event.target === event.currentTarget) event.currentTarget.close();
          }}
        >
            <nav
              aria-label="选择阵营界面"
            >
              <header className="switcher-header">
                <a href="../../">← Ark UI 总览</a>
                <strong id="faction-switcher-title">选择阵营界面</strong>
                <button
                  type="button"
                  aria-label="收起阵营选择"
                  onClick={() => switcherRef.current?.close()}
                >
                  关闭
                </button>
              </header>
              <div className="switcher-group">
                {factionOptions.map((option) => (
                  <button
                    type="button"
                    key={option.id}
                    data-study={option.id}
                    className={faction === option.id ? "is-active" : ""}
                    aria-pressed={faction === option.id}
                    onClick={() => selectStudy(option.id, depth)}
                  >
                    <span className="study-sample" aria-hidden="true" />
                    <b>{option.label}</b>
                    <small>{factionTasks[option.id]}</small>
                  </button>
                ))}
              </div>
              <div className="depth-switcher" aria-label="选择应用深度">
                <span>应用深度</span>
                <button
                  type="button"
                  className={depth === "moderate" ? "is-active" : ""}
                  aria-pressed={depth === "moderate"}
                  onClick={() => selectStudy(faction, "moderate")}
                >
                  <span>中等</span>
                </button>
                <button
                  type="button"
                  className={depth === "maximal" ? "is-active" : ""}
                  aria-pressed={depth === "maximal"}
                  onClick={() => selectStudy(faction, "maximal")}
                >
                  <span>极繁</span>
                </button>
              </div>
            </nav>
        </dialog>
      </div>

      <SignatureControlDock key={faction} faction={faction} />

      {faction === "lungmen-municipal" ? (
        <section
          className={`lungmen-shell route-${selectedRoute.id.toLowerCase()}`}
          aria-labelledby="lungmen-title"
        >
          <header className="lm-topbar">
            <div className="lm-authority">
              <span className="authority-block" aria-hidden="true">
                龍
              </span>
              <div>
                <p>Municipal Movement Office</p>
                <h1 id="lungmen-title">龙门辖区通行调度</h1>
              </div>
            </div>
            <dl className="lm-shift">
              <div>
                <dt>值班时段</dt>
                <dd>18:00—22:00</dd>
              </div>
              <div>
                <dt>当前队列</dt>
                <dd>03 / 稳定</dd>
              </div>
            </dl>
          </header>

          <section
            className={`lm-commandbar maximal-only ${lungmenResult ? "is-issued" : ""}`}
            aria-label="临时通行令全域状态"
          >
            <div>
              <span>MAXIMAL ROUTE COMPOSITION</span>
              <strong>全域通行联动</strong>
            </div>
            <dl>
              <div>
                <dt>许可窗口</dt>
                <dd>{selectedRoute.permitWindow}</dd>
              </div>
              <div>
                <dt>交接位置</dt>
                <dd>{selectedRoute.handoff}</dd>
              </div>
              <div>
                <dt>沿线同步</dt>
                <dd>{lungmenResult ? "03 / 已下发" : "00 / 待签发"}</dd>
              </div>
            </dl>
            <i aria-hidden="true">
              <b />
            </i>
          </section>

          <div className="lm-workspace">
            <aside className="lm-districts" aria-label="辖区导航">
              <p className="vertical-label">DISTRICT CONTROL</p>
              <div className="district-stack">
                {["03", "07", "09", "12"].map((district) => (
                  <button
                    type="button"
                    key={district}
                    className={
                      selectedRoute.id.endsWith(district) ? "is-current" : ""
                    }
                    onClick={() => {
                      const match = routes.find((route) =>
                        route.id.endsWith(district),
                      );
                      if (match) {
                        setRouteId(match.id);
                        setLungmenResult("");
                      }
                    }}
                  >
                    <span>{district}</span>
                    <small>区</small>
                  </button>
                ))}
              </div>
              <p className="rail-note">仅显示本班次可调度区域</p>
            </aside>

            <section className="lm-stage" aria-labelledby="route-heading">
              <div className="lm-stage-heading">
                <div>
                  <p className="micro-label">
                    SELECTED MOVEMENT / 已选通行任务
                  </p>
                  <h2 id="route-heading">{selectedRoute.destination}</h2>
                </div>
                <span className="route-code">{selectedRoute.id}</span>
              </div>

              <div
                key={selectedRoute.id}
                className="civic-map"
                role="img"
                aria-label={`${selectedRoute.district}至${selectedRoute.destination}的通行路线示意`}
              >
                <div className="map-sector sector-a">旧城</div>
                <div className="map-sector sector-b">内环</div>
                <div className="map-sector sector-c">近江</div>
                <div className="route-path path-one" aria-hidden="true" />
                <div className="route-path path-two" aria-hidden="true" />
                <span className="map-node node-origin">起</span>
                <span className="map-node node-check">检</span>
                <span className="map-node node-destination">达</span>
                <section
                  className={`lm-checkpoint-matrix maximal-only ${lungmenResult ? "is-issued" : ""}`}
                  aria-label={`${selectedRoute.id}沿线检查站状态`}
                >
                  <header>
                    <span>沿线检查站</span>
                    <b>{lungmenResult ? "SYNCED" : "PREVIEW"}</b>
                  </header>
                  <ol>
                    {selectedRoute.checkpoints.map((checkpoint, index) => (
                      <li key={checkpoint.name}>
                        <span>{String(index + 1).padStart(2, "0")}</span>
                        <strong>{checkpoint.name}</strong>
                        <small>
                          {lungmenResult ? "已同步" : checkpoint.state}
                        </small>
                      </li>
                    ))}
                  </ol>
                </section>
                <div
                  className={`lm-priority-lane ${lungmenResult ? "is-issued" : ""}`}
                  aria-label={`${selectedRoute.district}通行顺序`}
                >
                  <span>让行次序</span>
                  {selectedRoute.sequence.map((step, index) => (
                    <span className="priority-step" key={step}>
                      <b>{step}</b>
                      {index < selectedRoute.sequence.length - 1 ? (
                        <i aria-hidden="true" />
                      ) : null}
                    </span>
                  ))}
                  <small>{selectedRoute.sequenceNote}</small>
                </div>
                <div
                  className={`lm-gate-permit ${lungmenResult ? "is-issued" : ""}`}
                  aria-label={`${selectedRoute.district}通行闸签`}
                >
                  <span>坊区闸签</span>
                  <strong>{selectedRoute.district}</strong>
                  <i>检</i>
                  <i>行</i>
                  <small>民生运输 / 02</small>
                </div>
              </div>

              <div className="lm-route-detail">
                <dl>
                  <div>
                    <dt>预计抵达</dt>
                    <dd>{selectedRoute.eta}</dd>
                  </div>
                  <div>
                    <dt>辖区状态</dt>
                    <dd>{selectedRoute.status}</dd>
                  </div>
                </dl>
                <p>{selectedRoute.detail}</p>
              </div>

              <section
                className={`lm-permit-ledger maximal-only ${lungmenResult ? "is-issued" : ""}`}
                aria-label="通行令状态链"
              >
                <span>通行令状态链</span>
                <ol>
                  <li className="is-complete">路线核对</li>
                  <li className="is-complete">让行排序</li>
                  <li className={lungmenResult ? "is-complete" : "is-current"}>
                    {lungmenResult ? "沿线已同步" : "等待签发"}
                  </li>
                  <li>窗口结束后失效</li>
                </ol>
                <small>{selectedRoute.permitWindow} · 改道时回到路线核对</small>
              </section>

              <section
                className={`faction-control-rack lm-control-rack ${lungmenResult ? "is-submitted" : ""}`}
                aria-labelledby="lm-control-title"
              >
                <header>
                  <span>CONTROL / 闸签校验</span>
                  <strong id="lm-control-title">通行条件与让行级别</strong>
                </header>
                <div className="control-checks">
                  <label>
                    <input
                      type="checkbox"
                      checked={centralGateVerified}
                      onChange={(event) => {
                        setCentralGateVerified(event.target.checked);
                        setLungmenResult("");
                      }}
                    />
                    <span className="control-check-shape" aria-hidden="true" />
                    <span>中央门已核验</span>
                  </label>
                  <label>
                    <input
                      type="checkbox"
                      checked={medicalPriority}
                      onChange={(event) => {
                        setMedicalPriority(event.target.checked);
                        setLungmenResult("");
                      }}
                    />
                    <span className="control-check-shape" aria-hidden="true" />
                    <span>医疗车辆先行</span>
                  </label>
                </div>
                <label className="control-range">
                  <span>
                    <b>门栓滑块</b>
                    <output>{permitPriority} / 03</output>
                  </span>
                  <input
                    type="range"
                    min="1"
                    max="3"
                    step="1"
                    value={permitPriority}
                    aria-label="让行级别"
                    style={
                      {
                        "--control-progress": `${((permitPriority - 1) / 2) * 100}%`,
                      } as CSSProperties
                    }
                    onChange={(event) => {
                      setPermitPriority(Number(event.target.value));
                      setLungmenResult("");
                    }}
                  />
                  <small>普通 · 优先 · 紧急</small>
                </label>
                <TaskReadiness task={activeTask} className="interaction-proof" />
              </section>

              <div className="lm-action-row">
                <p>
                  签发后，本任务会进入沿线检查站的当前队列。变更路线须重新核验。
                </p>
                <TaskAction
                  task={activeTask}
                  onCommit={() =>
                    setLungmenResult(
                      `${selectedRoute.id} 临时通行令已签发；让行级别 ${permitPriority}，沿线检查站已同步。`,
                    )
                  }
                >
                  签发临时通行令
                  <span aria-hidden="true">↗</span>
                </TaskAction>
              </div>
              <p className="action-result" aria-live="polite">
                {lungmenResult}
              </p>
            </section>

            <aside className="lm-queue" aria-labelledby="queue-title">
              <div className="queue-heading">
                <p className="micro-label">ACTIVE QUEUE</p>
                <h2 id="queue-title">待处理通行</h2>
              </div>
              <ol>
                {routes.map((route, index) => (
                  <li
                    key={route.id}
                    className={route.id === routeId ? "is-selected" : ""}
                  >
                    <button
                      type="button"
                      aria-label={`选择 ${route.id} ${route.destination}`}
                      onClick={() => {
                        setRouteId(route.id);
                        setLungmenResult("");
                      }}
                    >
                      <span className="queue-number">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <span className="queue-copy">
                        <strong>{route.destination}</strong>
                        <small>
                          {route.id} · {route.status}
                        </small>
                      </span>
                      <span aria-hidden="true">→</span>
                    </button>
                  </li>
                ))}
              </ol>
              <div className="queue-legend">
                <span>
                  <i className="legend-dot active" /> 当前选择
                </span>
                <span>
                  <i className="legend-dot normal" /> 正常通行
                </span>
              </div>
            </aside>
          </div>
        </section>
      ) : faction === "leithanien-conservatory" ? (
        <section
          className={`leithanien-shell movement-${selectedMovement.id.toLowerCase()}`}
          aria-labelledby="leithanien-title"
        >
          <header className="lt-header">
            <div className="lt-edition">No. 04</div>
            <div className="lt-title">
              <p>Abendprobe / Evening Rehearsal</p>
              <h1 id="leithanien-title">莱塔尼亚晚间排练次序</h1>
            </div>
            <div className="lt-date">
              <span>07.28</span>
              <small>第七码头音乐厅</small>
            </div>
          </header>

          <section
            className={`lt-scorebar maximal-only ${leithanienResult ? "is-locked" : ""}`}
            aria-label="当前排练总谱状态"
          >
            <div>
              <span>MAXIMAL SEQUENCE COMPOSITION</span>
              <strong>排练总谱联动</strong>
            </div>
            <dl>
              <div>
                <dt>当前小节</dt>
                <dd>{selectedMovement.measureRange}</dd>
              </div>
              <div>
                <dt>解除负责人</dt>
                <dd>{selectedMovement.releaseOwner}</dd>
              </div>
              <div>
                <dt>次序状态</dt>
                <dd>{leithanienResult ? "已锁定" : "等待确认"}</dd>
              </div>
            </dl>
            <i aria-hidden="true">
              <b />
            </i>
          </section>

          <div className="lt-workspace">
            <nav className="lt-program" aria-labelledby="program-title">
              <div>
                <p className="lt-kicker">PROGRAM REGISTER</p>
                <h2 id="program-title">排练节目表</h2>
              </div>
              <ol>
                {movements.map((movement) => (
                  <li
                    key={movement.id}
                    className={movement.id === movementId ? "is-selected" : ""}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setMovementId(movement.id);
                        setLeithanienResult("");
                      }}
                    >
                      <span className="movement-roman">{movement.id}</span>
                      <span>
                        <strong>{movement.title}</strong>
                        <small>{movement.window}</small>
                      </span>
                    </button>
                  </li>
                ))}
              </ol>
              <p className="program-note">
                次序只表示本次排练安排，不代表正式演出节目。
              </p>
            </nav>

            <section className="lt-stage" aria-labelledby="movement-title">
              <div className="lt-stage-head">
                <div>
                  <p className="lt-kicker">CURRENT PASSAGE</p>
                  <h2 id="movement-title">{selectedMovement.title}</h2>
                </div>
                <span>{selectedMovement.window}</span>
              </div>

              <div
                key={selectedMovement.id}
                className="sequence-field"
                aria-label="排练时间序列"
              >
                <div className="staff-lines" aria-hidden="true" />
                <div className="measure measure-one">
                  <span>18:40</span>
                  <i />
                </div>
                <div className="measure measure-two">
                  <span>19:00</span>
                  <i />
                </div>
                <div className="measure measure-three">
                  <span>19:20</span>
                  <i />
                </div>
                <div className="measure measure-four">
                  <span>19:48</span>
                  <i />
                </div>
                <div className="tempo-instrument" aria-hidden="true">
                  <div className="instrument-ring" />
                  <div
                    className={`instrument-hand hand-${selectedMovement.id.toLowerCase()}`}
                  />
                  <span>{selectedMovement.id}</span>
                  <small>PASSAGE</small>
                </div>
                <section
                  className={`lt-cue-matrix maximal-only ${leithanienResult ? "is-locked" : ""}`}
                  aria-label={`${selectedMovement.title}舞台席位状态`}
                >
                  <header>
                    <span>STAGE DESKS</span>
                    <b>{selectedMovement.measureRange}</b>
                  </header>
                  <ol>
                    {selectedMovement.desks.map((desk, index) => (
                      <li key={desk.name}>
                        <span>{String(index + 1).padStart(2, "0")}</span>
                        <strong>{desk.name}</strong>
                        <small>
                          {leithanienResult ? "锁定当前状态" : desk.state}
                        </small>
                      </li>
                    ))}
                  </ol>
                </section>
                <div
                  className={`lt-sequence-bracket segment-${selectedMovement.id.toLowerCase()} ${leithanienResult ? "is-locked" : ""}`}
                  aria-label={`当前${selectedMovement.title}，完整排练窗口 18:40 至 19:48`}
                >
                  <span>18:40</span>
                  <i>
                    <b />
                  </i>
                  <span>19:48</span>
                  <small>
                    {selectedMovement.id} · {selectedMovement.window}
                  </small>
                </div>
              </div>

              <div className="lt-cue-band" aria-label="本段提示责任谱">
                <span>提示责任谱</span>
                <strong>{selectedMovement.owner}</strong>
                <p>
                  <b>{selectedMovement.id}</b>
                  {selectedMovement.cue}
                </p>
              </div>

              <section
                className={`lt-cadence-ledger maximal-only ${leithanienResult ? "is-locked" : ""}`}
                aria-label="排练次序锁状态链"
              >
                <span>次序锁状态链</span>
                <ol>
                  <li className="is-complete">节目登记</li>
                  <li className="is-complete">责任提示</li>
                  <li
                    className={leithanienResult ? "is-complete" : "is-current"}
                  >
                    {leithanienResult ? "当前段已锁定" : "等待确认"}
                  </li>
                  <li>{selectedMovement.releaseOwner}可解除</li>
                </ol>
                <small>
                  {selectedMovement.window} · 小节{" "}
                  {selectedMovement.measureRange}
                </small>
              </section>

              <section
                className={`faction-control-rack lt-control-rack ${leithanienResult ? "is-submitted" : ""}`}
                aria-labelledby="lt-control-title"
              >
                <header>
                  <span>CADENCE / 乐句控制</span>
                  <strong id="lt-control-title">提示责任与排练速度</strong>
                </header>
                <div className="control-checks">
                  <label>
                    <input
                      type="checkbox"
                      checked={cueRead}
                      onChange={(event) => {
                        setCueRead(event.target.checked);
                        setLeithanienResult("");
                      }}
                    />
                    <span className="control-check-shape" aria-hidden="true" />
                    <span>责任提示已阅</span>
                  </label>
                  <label>
                    <input
                      type="checkbox"
                      checked={centralAisle}
                      onChange={(event) => {
                        setCentralAisle(event.target.checked);
                        setLeithanienResult("");
                      }}
                    />
                    <span className="control-check-shape" aria-hidden="true" />
                    <span>中央通道净空</span>
                  </label>
                </div>
                <label className="control-range">
                  <span>
                    <b>节拍针</b>
                    <output>{cadence} BPM</output>
                  </span>
                  <input
                    type="range"
                    min="48"
                    max="96"
                    step="2"
                    value={cadence}
                    aria-label="排练节拍"
                    style={
                      {
                        "--control-progress": `${((cadence - 48) / 48) * 100}%`,
                      } as CSSProperties
                    }
                    onChange={(event) => {
                      setCadence(Number(event.target.value));
                      setLeithanienResult("");
                    }}
                  />
                  <small>Adagio · Andante · Moderato</small>
                </label>
                <TaskReadiness task={activeTask} className="interaction-proof" />
              </section>

              <div className="lt-action-row">
                <p>
                  确认后，本段将锁定为当前排练次序；下一次调整需由舞台监督解除。
                </p>
                <TaskAction
                  task={activeTask}
                  onCommit={() =>
                    setLeithanienResult(
                      `${selectedMovement.title} 已按 ${cadence} BPM 确认为当前排练次序。`,
                    )
                  }
                >
                  确认排练次序
                  <span aria-hidden="true">◆</span>
                </TaskAction>
              </div>
              <p className="lt-result" aria-live="polite">
                {leithanienResult}
              </p>
            </section>

            <aside className="lt-correspondence" aria-labelledby="note-title">
              <p className="lt-kicker">CORRESPONDENCE 12-B</p>
              <h2 id="note-title">舞台往来记录</h2>
              <blockquote>
                “请保留中央通道。所有谱架调整应在本段结束标记之后进行。”
              </blockquote>
              <dl>
                <div>
                  <dt>发件</dt>
                  <dd>舞台监督室</dd>
                </div>
                <div>
                  <dt>接收</dt>
                  <dd>{selectedMovement.owner}</dd>
                </div>
                <div>
                  <dt>状态</dt>
                  <dd>已阅 / 待确认</dd>
                </div>
              </dl>
              <div className="wax-index" aria-hidden="true">
                <span>VII</span>
              </div>
            </aside>
          </div>
        </section>
      ) : faction === "kazimierz-broadcast" ? (
        <section
          className={`kazimierz-shell broadcast-${selectedBroadcast.id.toLowerCase()} ${kazimierzResult ? "is-locked" : ""}`}
          aria-labelledby="kazimierz-title"
        >
          <header className="kz-score-banner">
            <div className="kz-identity">
              <p>KAZIMIERZ ARENA CONTROL</p>
              <h1 id="kazimierz-title">卡西米尔赛事直播控制</h1>
            </div>
            <div className="kz-side kz-side-blue">
              <small>BLUE SIDE</small>
              <strong>{selectedBroadcast.blue}</strong>
              <b>{String(selectedBroadcast.blueScore).padStart(2, "0")}</b>
            </div>
            <div className="kz-match-state">
              <span>{selectedBroadcast.id}</span>
              <strong>{selectedBroadcast.segment}</strong>
              <small>{selectedBroadcast.state}</small>
            </div>
            <div className="kz-side kz-side-red">
              <b>{String(selectedBroadcast.redScore).padStart(2, "0")}</b>
              <strong>{selectedBroadcast.red}</strong>
              <small>RED SIDE</small>
            </div>
          </header>

          <section
            className={`kz-live-strip maximal-only ${kazimierzResult ? "is-confirmed" : ""}`}
            aria-label="直播总控联动"
          >
            <span>LIVE PROGRAM / 赛事直播总控</span>
            <ol>
              <li className="is-active">主镜</li>
              <li>战术镜</li>
              <li>下三分之一</li>
              <li>{kazimierzResult ? "播出已锁" : "等待导播确认"}</li>
            </ol>
            <b aria-hidden="true" />
          </section>

          <div className="kz-broadcast-layout">
            <nav className="kz-bracket" aria-labelledby="kz-bracket-title">
              <header>
                <p>PROGRAM GRID</p>
                <h2 id="kz-bracket-title">直播切换矩阵</h2>
              </header>
              <ol>
                {broadcasts.map((broadcast, index) => (
                  <li
                    key={broadcast.id}
                    className={
                      broadcast.id === broadcastId ? "is-selected" : ""
                    }
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setBroadcastId(broadcast.id);
                        setReplayPosition(broadcast.elapsed);
                        setKazimierzResult("");
                      }}
                    >
                      <span>{String(index + 1).padStart(2, "0")}</span>
                      <strong>{broadcast.id}</strong>
                      <small>{broadcast.state}</small>
                      <i aria-hidden="true">▶</i>
                    </button>
                  </li>
                ))}
              </ol>
              <div className="kz-bracket-key">
                <span>LIVE</span>
                <b>{selectedBroadcast.window}</b>
              </div>
            </nav>

            <section className="kz-stage" aria-labelledby="kz-stage-title">
              <div className="kz-stage-head">
                <div>
                  <p>ARENA FEED / 主画面</p>
                  <h2 id="kz-stage-title">{selectedBroadcast.segment}局面</h2>
                </div>
                <span>{selectedBroadcast.window}</span>
              </div>

              <div
                className={`kz-arena ${midlineVisible ? "has-midline" : ""} ${sideLock ? "has-side-lock" : ""}`}
                aria-label={`${selectedBroadcast.blue}对阵${selectedBroadcast.red}的赛场分析画面`}
              >
                <div className="kz-field-grid" aria-hidden="true" />
                <div className="kz-zone kz-zone-blue">
                  <span>BLUE CONTROL</span>
                  <b>{selectedBroadcast.blue}</b>
                </div>
                <div className="kz-zone kz-zone-red">
                  <span>RED CONTROL</span>
                  <b>{selectedBroadcast.red}</b>
                </div>
                <div className="kz-midline-analysis" aria-hidden="true">
                  <i />
                  <span>MIDLINE</span>
                </div>
                <div className="kz-marker marker-blue">B</div>
                <div className="kz-marker marker-neutral">C</div>
                <div className="kz-marker marker-red">R</div>
                <aside className="kz-live-metrics maximal-only">
                  <span>FIELD READ</span>
                  {selectedBroadcast.events.map((event, index) => (
                    <p key={event}>
                      <b>{String(index + 1).padStart(2, "0")}</b>
                      {event}
                    </p>
                  ))}
                </aside>
                <div className="kz-corner-index" aria-hidden="true">
                  <span>KZ</span>
                  <b>{selectedBroadcast.id.slice(-2)}</b>
                </div>
              </div>

              <div className="kz-lower-third">
                <div>
                  <span>ANALYSIS / 局面判断</span>
                  <strong>
                    {selectedBroadcast.segment} · {selectedBroadcast.id}
                  </strong>
                </div>
                <p>{selectedBroadcast.analyst}</p>
                <b>{sideLock ? "SIDE LOCK" : "OPEN"}</b>
              </div>

              <section
                className={`faction-control-rack kz-control-rack ${kazimierzResult ? "is-submitted" : ""}`}
                aria-labelledby="kz-control-title"
              >
                <header>
                  <span>BROADCAST / 导播条件</span>
                  <strong id="kz-control-title">画面叠层与回放定位</strong>
                </header>
                <div className="control-checks">
                  <label>
                    <input
                      type="checkbox"
                      checked={midlineVisible}
                      onChange={(event) => {
                        setMidlineVisible(event.target.checked);
                        setKazimierzResult("");
                      }}
                    />
                    <span className="control-check-shape" aria-hidden="true" />
                    <span>显示中线分析</span>
                  </label>
                  <label>
                    <input
                      type="checkbox"
                      checked={sideLock}
                      onChange={(event) => {
                        setSideLock(event.target.checked);
                        setKazimierzResult("");
                      }}
                    />
                    <span className="control-check-shape" aria-hidden="true" />
                    <span>锁定当前阵营</span>
                  </label>
                </div>
                <label className="control-range">
                  <span>
                    <b>比分回放游标</b>
                    <output>{replayPosition}%</output>
                  </span>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    step="1"
                    value={replayPosition}
                    aria-label="回放定位"
                    style={
                      {
                        "--control-progress": `${replayPosition}%`,
                      } as CSSProperties
                    }
                    onChange={(event) => {
                      setReplayPosition(Number(event.target.value));
                      setKazimierzResult("");
                    }}
                  />
                  <small>开局 · 争夺 · 当前</small>
                </label>
                <TaskReadiness task={activeTask} className="interaction-proof" />
              </section>

              <div
                className="kz-period-rail maximal-only"
                aria-label="局次进度尺"
              >
                <span>00</span>
                <i>
                  <b style={{ width: `${replayPosition}%` }} />
                  <em style={{ left: `${replayPosition}%` }} />
                </i>
                <span>100</span>
                <small>局次进度尺 / {replayPosition}%</small>
              </div>

              <div className="kz-decision-lock">
                <p>
                  确认后，主镜、阵营叠层和当前回放点将作为同一播出状态锁定。
                </p>
                <TaskAction
                  task={activeTask}
                  onCommit={() =>
                    setKazimierzResult(
                      `${selectedBroadcast.id} 已在 ${replayPosition}% 回放点锁定播出状态。`,
                    )
                  }
                >
                  锁定当前播出
                  <span aria-hidden="true">▶</span>
                </TaskAction>
              </div>
              <p className="kz-result" aria-live="polite">
                {kazimierzResult}
              </p>
            </section>
          </div>
        </section>
      ) : faction === "rhine-lab" ? (
        <section
          className={`rhine-shell experiment-${experiments.indexOf(selectedExperiment) + 1} ${rhineResult ? "is-approved" : ""}`}
          aria-labelledby="rhine-title"
        >
          <header className="rl-header">
            <div className="rl-identity">
              <span aria-hidden="true">RL</span>
              <div>
                <p>EXPERIMENT REVIEW / 实验审阅</p>
                <h1 id="rhine-title">莱茵生命观察阶段审阅台</h1>
              </div>
            </div>
            <dl>
              <div>
                <dt>当前组别</dt>
                <dd>{selectedExperiment.owner}</dd>
              </div>
              <div>
                <dt>观察窗口</dt>
                <dd>{selectedExperiment.window}</dd>
              </div>
            </dl>
          </header>

          <section
            className={`rl-calibration-strip maximal-only ${rhineResult ? "is-locked" : ""}`}
            aria-label="诊断联动状态"
          >
            <span>DIAGNOSTIC CALIBRATION</span>
            <ol>
              <li className="is-complete">样本来源</li>
              <li className="is-complete">允许范围</li>
              <li className={rhineResult ? "is-complete" : "is-current"}>
                {rhineResult ? "阶段已批准" : "等待审阅"}
              </li>
              <li>保留回滚</li>
            </ol>
            <i aria-hidden="true">
              <b />
            </i>
          </section>

          <div className="rl-bench">
            <section
              className="rl-diagnostic-stage"
              aria-labelledby="rl-stage-title"
            >
              <div className="rl-stage-head">
                <div>
                  <p>SELECTED OBSERVATION / 当前观察</p>
                  <h2 id="rl-stage-title">{selectedExperiment.title}</h2>
                </div>
                <span>{selectedExperiment.phase}</span>
              </div>

              <div className="rl-instrument-field">
                <div className="rl-grid-plane" aria-hidden="true" />
                <div
                  className={`rl-observation-ring ${rhineResult ? "is-contained" : ""}`}
                  style={
                    {
                      "--rl-value": `${observationValue}%`,
                      "--rl-min": `${selectedExperiment.range[0]}%`,
                      "--rl-max": `${selectedExperiment.range[1]}%`,
                    } as CSSProperties
                  }
                  aria-label={`当前观察值 ${observationValue}，允许范围 ${selectedExperiment.range[0]} 至 ${selectedExperiment.range[1]}`}
                >
                  <div className="rl-ring-core">
                    <span>OBSERVATION</span>
                    <strong>{observationValue}</strong>
                    <small>当前阶段值</small>
                  </div>
                  <i className="rl-orbit orbit-one" aria-hidden="true" />
                  <i className="rl-orbit orbit-two" aria-hidden="true" />
                </div>

                <section
                  className="rl-phase-matrix maximal-only"
                  aria-label="观察阶段矩阵"
                >
                  <header>
                    <span>PHASE MATRIX</span>
                    <b>{selectedExperiment.integrity}</b>
                  </header>
                  <ol>
                    <li>
                      <span>01</span>
                      <strong>来源登记</strong>
                      <small>完成</small>
                    </li>
                    <li>
                      <span>02</span>
                      <strong>基线观察</strong>
                      <small>完成</small>
                    </li>
                    <li className="is-current">
                      <span>03</span>
                      <strong>{selectedExperiment.phase}</strong>
                      <small>当前</small>
                    </li>
                    <li>
                      <span>04</span>
                      <strong>阶段结论</strong>
                      <small>{rhineResult ? "已批准" : "待审阅"}</small>
                    </li>
                  </ol>
                </section>

                <div className="rl-provenance-capsule">
                  <span>SAMPLE PROVENANCE</span>
                  <strong>{selectedExperiment.id}</strong>
                  <small>
                    {selectedExperiment.owner} · {selectedExperiment.integrity}
                  </small>
                </div>
              </div>

              <section className="rl-tolerance-rail" aria-label="观察容差尺">
                <div>
                  <span>TOLERANCE RAIL / 容差尺</span>
                  <strong>
                    {selectedExperiment.range[0]}—{selectedExperiment.range[1]}
                  </strong>
                </div>
                <i>
                  <b
                    style={{
                      left: `${selectedExperiment.range[0]}%`,
                      width: `${selectedExperiment.range[1] - selectedExperiment.range[0]}%`,
                    }}
                  />
                  <em style={{ left: `${observationValue}%` }} />
                </i>
                <small>
                  当前值位于
                  {observationValue >= selectedExperiment.range[0] &&
                  observationValue <= selectedExperiment.range[1]
                    ? "允许范围内"
                    : "允许范围外"}
                </small>
              </section>
            </section>

            <aside className="rl-review-dock" aria-labelledby="rl-review-title">
              <header>
                <p>REVIEW GATE / 审阅坞</p>
                <h2 id="rl-review-title">阶段批准条件</h2>
              </header>
              <p className="rl-hypothesis">{selectedExperiment.hypothesis}</p>

              <div className="rl-dock-checks">
                <label>
                  <input
                    type="checkbox"
                    checked={provenanceConfirmed}
                    onChange={(event) => {
                      setProvenanceConfirmed(event.target.checked);
                      setRhineResult("");
                    }}
                  />
                  <span className="rl-check-shape" aria-hidden="true" />
                  <span>样本来源已确认</span>
                </label>
                <label>
                  <input
                    type="checkbox"
                    checked={rollbackPrepared}
                    onChange={(event) => {
                      setRollbackPrepared(event.target.checked);
                      setRhineResult("");
                    }}
                  />
                  <span className="rl-check-shape" aria-hidden="true" />
                  <span>回滚路径已保留</span>
                </label>
              </div>

              <label className="rl-range">
                <span>
                  <b>观察值校准</b>
                  <output>{observationValue}</output>
                </span>
                <input
                  type="range"
                  min="50"
                  max="100"
                  value={observationValue}
                  aria-label="观察值校准"
                  style={
                    {
                      "--control-progress": `${(observationValue - 50) * 2}%`,
                    } as CSSProperties
                  }
                  onChange={(event) => {
                    setObservationValue(Number(event.target.value));
                    setRhineResult("");
                  }}
                />
                <small>50 · 允许区间 · 100</small>
              </label>

              <TaskReadiness task={activeTask} className="rl-interaction-proof" />

              <div className="rl-decision">
                <p>
                  批准后进入下一观察段；若观察值离开允许范围，须回到当前阶段。
                </p>
                <TaskAction
                  task={activeTask}
                  onCommit={() =>
                    setRhineResult(
                      `${selectedExperiment.title} 已批准进入下一观察段，回滚条件已保留。`,
                    )
                  }
                >
                  批准观察阶段
                  <span aria-hidden="true">→</span>
                </TaskAction>
              </div>
              <p className="rl-result" aria-live="polite">
                {rhineResult}
              </p>
            </aside>
          </div>

          <nav className="rl-specimen-tray" aria-label="样本观察队列">
            <span>SPECIMEN TRAY</span>
            {experiments.map((experiment) => (
              <button
                key={experiment.id}
                type="button"
                className={experiment.id === experimentId ? "is-selected" : ""}
                onClick={() => {
                  setExperimentId(experiment.id);
                  setObservationValue(experiment.observation);
                  setRhineResult("");
                }}
              >
                <small>{experiment.phase}</small>
                <strong>{experiment.id}</strong>
                <i>{experiment.integrity}</i>
              </button>
            ))}
            <div className="rl-sample-stack maximal-only">
              {selectedExperiment.samples.map((sample) => (
                <span key={sample.name}>
                  <b>{sample.name}</b>
                  <small>{sample.state}</small>
                </span>
              ))}
            </div>
          </nav>
        </section>
      ) : faction === "laterano-notarial" ? (
        <section
          className={`laterano-shell case-${notarialCases.indexOf(selectedCase) + 1} ${lateranoResult ? "is-approved" : ""}`}
          aria-labelledby="laterano-title"
        >
          <header className="la-header">
            <div>
              <p>NOTARIAL READING / 公证阅卷</p>
              <h1 id="laterano-title">拉特兰公证事项审议</h1>
            </div>
            <span>FORMAL READING MODE</span>
          </header>

          <nav className="la-case-register" aria-label="公证事项登记">
            <span>CASE REGISTER / 案目</span>
            {notarialCases.map((entry, index) => (
              <button
                key={entry.id}
                type="button"
                className={entry.id === caseId ? "is-selected" : ""}
                onClick={() => {
                  setCaseId(entry.id);
                  setApprovalStage(entry.stage);
                  setLateranoResult("");
                }}
              >
                <small>{String(index + 1).padStart(2, "0")}</small>
                <strong>{entry.id}</strong>
                <i>{entry.exception}</i>
              </button>
            ))}
          </nav>

          <div className="la-reading-field">
            <article className="la-paper" aria-labelledby="la-paper-title">
              <div className="la-paper-head">
                <div>
                  <p>SELECTED MATTER / 当前事项</p>
                  <h2 id="la-paper-title">{selectedCase.title}</h2>
                </div>
                <dl>
                  <div>
                    <dt>申请方</dt>
                    <dd>{selectedCase.party}</dd>
                  </div>
                  <div>
                    <dt>审阅席</dt>
                    <dd>{selectedCase.reviewer}</dd>
                  </div>
                </dl>
              </div>

              <div className="la-exception-corner">
                <span>EXCEPTION</span>
                <strong>{selectedCase.exception}</strong>
              </div>

              <div className="la-paper-body">
                <section
                  className="la-chronology"
                  aria-labelledby="la-chronology-title"
                >
                  <span>CHRONOLOGY</span>
                  <h3 id="la-chronology-title">审议次序</h3>
                  <ol>
                    {selectedCase.chronology.map((item, index) => (
                      <li
                        key={item}
                        className={
                          index < approvalStage
                            ? "is-complete"
                            : index === approvalStage
                              ? "is-current"
                              : ""
                        }
                      >
                        <span>{String(index + 1).padStart(2, "0")}</span>
                        <strong>{item}</strong>
                      </li>
                    ))}
                  </ol>
                </section>

                <section className="la-reading-copy">
                  <p className="la-lead">{selectedCase.summary}</p>
                  <dl>
                    <div>
                      <dt>生效状态</dt>
                      <dd>{selectedCase.effective}</dd>
                    </div>
                    <div>
                      <dt>撤回条件</dt>
                      <dd>生效前可撤回；生效后须重新审议</dd>
                    </div>
                  </dl>
                  <div className="la-witness-band">
                    <span>WITNESS COVENANT / 见证契约带</span>
                    <strong>
                      {witnessConfirmed ? "见证条件已确认" : "等待见证确认"}
                    </strong>
                    <small>{selectedCase.reviewer}</small>
                  </div>
                </section>

                <section
                  className={`la-approval-instrument ${lateranoResult ? "is-closed" : ""}`}
                  aria-label={`批准阶段 ${approvalStage} / 4`}
                >
                  <div className="la-ring ring-outer" aria-hidden="true" />
                  <div className="la-ring ring-inner" aria-hidden="true" />
                  <div className="la-stage-dial">
                    <span>APPROVAL</span>
                    <strong>{approvalStage}</strong>
                    <small>/ 04</small>
                  </div>
                  <ol className="maximal-only">
                    <li className={approvalStage >= 1 ? "is-complete" : ""}>
                      登记
                    </li>
                    <li className={approvalStage >= 2 ? "is-complete" : ""}>
                      见证
                    </li>
                    <li className={approvalStage >= 3 ? "is-complete" : ""}>
                      复核
                    </li>
                    <li className={lateranoResult ? "is-complete" : ""}>
                      批准
                    </li>
                  </ol>
                </section>
              </div>

              <section
                className={`la-control-rack ${lateranoResult ? "is-submitted" : ""}`}
                aria-labelledby="la-control-title"
              >
                <header>
                  <span>AUTHORITY / 批准条件</span>
                  <strong id="la-control-title">见证、撤回与批准阶段</strong>
                </header>
                <div className="la-checks">
                  <label>
                    <input
                      type="checkbox"
                      checked={witnessConfirmed}
                      onChange={(event) => {
                        setWitnessConfirmed(event.target.checked);
                        setLateranoResult("");
                      }}
                    />
                    <span className="la-check-shape" aria-hidden="true" />
                    <span>见证条件已确认</span>
                  </label>
                  <label>
                    <input
                      type="checkbox"
                      checked={reversalRead}
                      onChange={(event) => {
                        setReversalRead(event.target.checked);
                        setLateranoResult("");
                      }}
                    />
                    <span className="la-check-shape" aria-hidden="true" />
                    <span>撤回条件已阅</span>
                  </label>
                </div>
                <label className="la-range">
                  <span>
                    <b>批准阶段盘</b>
                    <output>{approvalStage} / 04</output>
                  </span>
                  <input
                    type="range"
                    min="1"
                    max="4"
                    step="1"
                    value={approvalStage}
                    aria-label="批准阶段"
                    style={
                      {
                        "--control-progress": `${((approvalStage - 1) / 3) * 100}%`,
                      } as CSSProperties
                    }
                    onChange={(event) => {
                      setApprovalStage(Number(event.target.value));
                      setLateranoResult("");
                    }}
                  />
                  <small>登记 · 见证 · 复核 · 批准</small>
                </label>
                <TaskReadiness task={activeTask} className="la-interaction-proof" />
              </section>

              <footer className="la-decision">
                <p>
                  确认后按所示时间生效；若存在例外，例外状态会随案卷共同归档。
                </p>
                <TaskAction
                  task={activeTask}
                  onCommit={() =>
                    setLateranoResult(
                      `${selectedCase.title} 已确认批准，${selectedCase.effective}。`,
                    )
                  }
                >
                  确认案卷批准
                  <span aria-hidden="true">◎</span>
                </TaskAction>
              </footer>
              <p className="la-result" aria-live="polite">
                {lateranoResult}
              </p>
            </article>
          </div>
        </section>
      ) : faction === "siracusa-dossier" ? (
        <section
          className={`siracusa-shell proceeding-${proceedings.indexOf(selectedProceeding) + 1} ${siracusaResult ? "is-ruled" : ""}`}
          aria-labelledby="siracusa-title"
        >
          <header className="sr-header">
            <div>
              <p>PROCEDURAL EVIDENCE DESK / 程序证据桌</p>
              <h1 id="siracusa-title">叙拉古证据程序复核</h1>
            </div>
            <dl>
              <div>
                <dt>当前阶段</dt>
                <dd>{selectedProceeding.phase}</dd>
              </div>
              <div>
                <dt>持有席位</dt>
                <dd>{selectedProceeding.owner}</dd>
              </div>
            </dl>
          </header>

          <nav className="sr-docket-tabs" aria-label="选择复核事项">
            {proceedings.map((entry, index) => (
              <button
                type="button"
                key={entry.id}
                className={entry.id === proceedingId ? "is-selected" : ""}
                onClick={() => {
                  setProceedingId(entry.id);
                  setDifferenceWindow(entry.threshold);
                  setSiracusaResult("");
                }}
              >
                <small>{String(index + 1).padStart(2, "0")}</small>
                <strong>{entry.id}</strong>
                <i>{entry.phase}</i>
              </button>
            ))}
          </nav>

          <div className="sr-evidence-desk">
            {selectedProceeding.leaves.map((leaf, index) => (
              <article
                className={`sr-leaf sr-leaf-${index + 1} ${index === 1 ? "is-contested" : ""}`}
                key={leaf.kind}
              >
                <header>
                  <span>{String(index + 1).padStart(2, "0")}</span>
                  <b>{leaf.kind}</b>
                </header>
                <p>{leaf.source}</p>
                <small>{leaf.state}</small>
              </article>
            ))}

            <article className="sr-main-dossier">
              <header className="sr-dossier-head">
                <div>
                  <p>SELECTED PROCEEDING / 当前程序</p>
                  <h2>{selectedProceeding.title}</h2>
                </div>
                <span>{selectedProceeding.phase}</span>
              </header>

              <div className="sr-reading-columns">
                <section>
                  <span>UNPROVEN STATEMENT / 未证实陈述</span>
                  <p>{selectedProceeding.allegation}</p>
                </section>
                <section>
                  <span>RELATION NOTE / 证据关系</span>
                  <p>{selectedProceeding.relation}</p>
                </section>
              </div>

              <section
                className={`sr-evidence-hinge ${
                  selectedProceeding.difference <= differenceWindow
                    ? "is-within"
                    : "is-outside"
                }`}
                aria-label="证据时间差铰链"
              >
                <div>
                  <span>EVIDENCE HINGE / 证据铰链</span>
                  <strong>{selectedProceeding.difference} 分</strong>
                  <small>现有材料时间差</small>
                </div>
                <i aria-hidden="true" />
                <div>
                  <span>REVIEW WINDOW / 复核窗口</span>
                  <strong>{differenceWindow} 分</strong>
                  <small>
                    {selectedProceeding.difference <= differenceWindow
                      ? "关系可在当前程序内复核"
                      : "超出窗口，须请求补充材料"}
                  </small>
                </div>
              </section>

              <section
                className={`sr-control-rack ${siracusaResult ? "is-submitted" : ""}`}
                aria-labelledby="sr-control-title"
              >
                <header>
                  <span>PROVENANCE / 来源条件</span>
                  <strong id="sr-control-title">原件、语境与复核窗口</strong>
                </header>
                <div className="sr-checks">
                  <label>
                    <input
                      type="checkbox"
                      checked={recordOriginal}
                      onChange={(event) => {
                        setRecordOriginal(event.target.checked);
                        setSiracusaResult("");
                      }}
                    />
                    <span className="sr-check-shape" aria-hidden="true" />
                    <span>原始记录仍保留</span>
                  </label>
                  <label>
                    <input
                      type="checkbox"
                      checked={contextConfirmed}
                      onChange={(event) => {
                        setContextConfirmed(event.target.checked);
                        setSiracusaResult("");
                      }}
                    />
                    <span className="sr-check-shape" aria-hidden="true" />
                    <span>陈述语境已核对</span>
                  </label>
                </div>
                <label className="sr-range">
                  <span>
                    <b>允许复核窗口</b>
                    <output>{differenceWindow} 分</output>
                  </span>
                  <input
                    type="range"
                    min="6"
                    max="30"
                    step="2"
                    value={differenceWindow}
                    aria-label="允许复核窗口"
                    style={
                      {
                        "--control-progress": `${((differenceWindow - 6) / 24) * 100}%`,
                      } as CSSProperties
                    }
                    onChange={(event) => {
                      setDifferenceWindow(Number(event.target.value));
                      setSiracusaResult("");
                    }}
                  />
                  <small>06 · 程序容差 · 30 分</small>
                </label>
                <TaskReadiness task={activeTask} className="sr-interaction-proof" />
              </section>

              <footer className="sr-ruling-band">
                <p>
                  当前窗口只判断证据关系是否足以继续复核，不对未证实陈述作事实认定。
                </p>
                <TaskAction
                  task={activeTask}
                  onCommit={() =>
                    setSiracusaResult(
                      `${selectedProceeding.title} 已进入程序复核，原始记录继续保留。`,
                    )
                  }
                >
                  提交程序裁定
                  <span aria-hidden="true">↘</span>
                </TaskAction>
              </footer>
              <p className="sr-result" aria-live="polite">
                {siracusaResult}
              </p>
            </article>
          </div>
        </section>
      ) : faction === "kjerag-alpine" ? (
        <section
          className={`kjerag-shell alpine-${alpineRoutes.indexOf(selectedAlpineRoute) + 1} ${kjeragResult ? "is-released" : ""}`}
          aria-labelledby="kjerag-title"
        >
          <header className="kj-weather-lintel">
            <div className="kj-identity">
              <p>ALPINE PASSAGE DESK / 高原通行台</p>
              <h1 id="kjerag-title">谢拉格高原安全路线</h1>
            </div>
            <dl>
              <div>
                <dt>能见距离</dt>
                <dd>{selectedAlpineRoute.visibility} km</dd>
              </div>
              <div>
                <dt>阵风</dt>
                <dd>{selectedAlpineRoute.wind} m/s</dd>
              </div>
              <div>
                <dt>观测来源</dt>
                <dd>{selectedAlpineRoute.source}</dd>
              </div>
              <div>
                <dt>记录时间</dt>
                <dd>{selectedAlpineRoute.update}</dd>
              </div>
            </dl>
          </header>

          <div className="kj-ascent-stage">
            <nav className="kj-route-selector" aria-label="选择高原路线">
              <span>ROUTE WINDOWS</span>
              {alpineRoutes.map((route, index) => (
                <button
                  type="button"
                  key={route.id}
                  className={route.id === alpineRouteId ? "is-selected" : ""}
                  onClick={() => {
                    setAlpineRouteId(route.id);
                    setKjeragResult("");
                  }}
                >
                  <small>{String(index + 1).padStart(2, "0")}</small>
                  <strong>{route.id}</strong>
                  <i>{route.window}</i>
                </button>
              ))}
            </nav>

            <section className="kj-route-field" aria-label="高原路线海拔示意">
              <div className="kj-contour contour-one" aria-hidden="true" />
              <div className="kj-contour contour-two" aria-hidden="true" />
              <div className="kj-ascent-line" aria-hidden="true" />
              <span className="kj-altitude-ribbon">
                ALTITUDE / {selectedAlpineRoute.stops[0].altitude}—
                {selectedAlpineRoute.stops[2].altitude} m
              </span>

              {selectedAlpineRoute.stops.map((stop, index) => (
                <article
                  key={stop.name}
                  className={`kj-stop kj-stop-${index + 1}`}
                >
                  <span aria-hidden="true">{index + 1}</span>
                  <strong>{stop.name}</strong>
                  <small>{stop.altitude} m</small>
                  <i>{stop.state}</i>
                </article>
              ))}

              <article
                className={`kj-passage-gate ${kjeragResult ? "is-open" : ""}`}
              >
                <span>PASSAGE GATE / 通行织门</span>
                <h2>{selectedAlpineRoute.title}</h2>
                <dl>
                  <div>
                    <dt>通行窗口</dt>
                    <dd>{selectedAlpineRoute.window}</dd>
                  </div>
                  <div>
                    <dt>路线状态</dt>
                    <dd>{selectedAlpineRoute.state}</dd>
                  </div>
                </dl>
                <b>{kjeragResult ? "GATE OPEN" : "HELD AT ENDPOINT"}</b>
              </article>
            </section>

            <aside className="kj-safety-panel">
              <header>
                <span>WEATHER GATE / 天气门限</span>
                <strong>离站条件与中止规则</strong>
              </header>

              <div className="kj-thresholds">
                <div
                  className={
                    selectedAlpineRoute.visibility >= visibilityThreshold
                      ? "is-safe"
                      : "is-held"
                  }
                >
                  <span>能见距离</span>
                  <b>
                    {selectedAlpineRoute.visibility} / {visibilityThreshold} km
                  </b>
                  <small>须不低于所设门限</small>
                </div>
                <div
                  className={
                    selectedAlpineRoute.wind <= 25 ? "is-safe" : "is-held"
                  }
                >
                  <span>阵风</span>
                  <b>{selectedAlpineRoute.wind} / 25 m/s</b>
                  <small>超过 25 m/s 中止放行</small>
                </div>
              </div>

              <div className="kj-checks">
                <label>
                  <input
                    type="checkbox"
                    checked={weatherSourceConfirmed}
                    onChange={(event) => {
                      setWeatherSourceConfirmed(event.target.checked);
                      setKjeragResult("");
                    }}
                  />
                  <span className="kj-check-shape" aria-hidden="true" />
                  <span>沿线天气来源已确认</span>
                </label>
                <label>
                  <input
                    type="checkbox"
                    checked={suspensionRuleRead}
                    onChange={(event) => {
                      setSuspensionRuleRead(event.target.checked);
                      setKjeragResult("");
                    }}
                  />
                  <span className="kj-check-shape" aria-hidden="true" />
                  <span>途中中止规则已阅</span>
                </label>
              </div>

              <label className="kj-range">
                <span>
                  <b>最低能见门限</b>
                  <output>{visibilityThreshold} km</output>
                </span>
                <input
                  type="range"
                  min="2"
                  max="8"
                  value={visibilityThreshold}
                  aria-label="最低能见门限"
                  style={
                    {
                      "--control-progress": `${((visibilityThreshold - 2) / 6) * 100}%`,
                    } as CSSProperties
                  }
                  onChange={(event) => {
                    setVisibilityThreshold(Number(event.target.value));
                    setKjeragResult("");
                  }}
                />
                <small>02 · 沿线门限 · 08 km</small>
              </label>

              <TaskReadiness task={activeTask} className="kj-interaction-proof" />

              <footer className="kj-departure-decision">
                <p>离站后如任一沿线门限失效，应在最近核验点中止继续上升。</p>
                <TaskAction
                  task={activeTask}
                  onCommit={() =>
                    setKjeragResult(
                      `${selectedAlpineRoute.id} 已开放 ${selectedAlpineRoute.window} 离站窗口。`,
                    )
                  }
                >
                  开放离站窗口
                  <span aria-hidden="true">╱</span>
                </TaskAction>
              </footer>
              <p className="kj-result" aria-live="polite">
                {kjeragResult}
              </p>
            </aside>
          </div>
        </section>
      ) : faction === "iberia-nautical" ? (
        <section
          className={`iberia-shell voyage-${voyages.indexOf(selectedVoyage) + 1} ${iberiaResult ? "is-archived" : ""}`}
          aria-labelledby="iberia-title"
        >
          <header className="ib-header">
            <div>
              <p>NAUTICAL WATCH ARCHIVE / 航海值守档案</p>
              <h1 id="iberia-title">伊比利亚航向复核报告</h1>
            </div>
            <dl>
              <div>
                <dt>当前值守</dt>
                <dd>{selectedVoyage.watch}</dd>
              </div>
              <div>
                <dt>海况</dt>
                <dd>{selectedVoyage.seaState}</dd>
              </div>
              <div>
                <dt>能见距离</dt>
                <dd>{selectedVoyage.visibility} km</dd>
              </div>
            </dl>
          </header>

          <div className="ib-chart-watch">
            <nav className="ib-watch-selectors" aria-label="选择航行报告">
              <span>WATCH REGISTER</span>
              {voyages.map((voyage, index) => (
                <button
                  type="button"
                  key={voyage.id}
                  className={voyage.id === voyageId ? "is-selected" : ""}
                  onClick={() => {
                    setVoyageId(voyage.id);
                    setDriftThreshold(voyage.threshold);
                    setIberiaResult("");
                  }}
                >
                  <i aria-hidden="true">{String(index + 1).padStart(2, "0")}</i>
                  <strong>{voyage.id}</strong>
                  <small>{voyage.watch}</small>
                </button>
              ))}
            </nav>

            <section className="ib-chart-field" aria-label="航向与偏航复核海图">
              <div className="ib-chart-ring ring-a" aria-hidden="true" />
              <div className="ib-chart-ring ring-b" aria-hidden="true" />
              <div className="ib-chart-ring ring-c" aria-hidden="true" />
              <div className="ib-bearing-line planned" aria-hidden="true" />
              <div className="ib-bearing-line verified" aria-hidden="true" />

              <article className="ib-heading-instrument">
                <span>VERIFIED HEADING / 已核航向</span>
                <strong>{selectedVoyage.verifiedHeading}°</strong>
                <small>
                  计划 {selectedVoyage.plannedHeading}° · 偏差{" "}
                  {selectedVoyage.drift}°
                </small>
                <div className="ib-heading-scale" aria-hidden="true">
                  {Array.from({ length: 13 }, (_, index) => (
                    <i key={index} />
                  ))}
                </div>
              </article>

              <ol className="ib-watch-chronology" aria-label="值守时序">
                {selectedVoyage.chronology.map((entry, index) => (
                  <li key={`${entry.time}-${entry.event}`}>
                    <span>{entry.time}</span>
                    <i aria-hidden="true">{index + 1}</i>
                    <strong>{entry.event}</strong>
                    <small>{entry.state}</small>
                  </li>
                ))}
              </ol>

              <section
                className={`ib-drift-ladder ${
                  selectedVoyage.drift <= driftThreshold
                    ? "is-within"
                    : "is-outside"
                }`}
                aria-label="偏航复核阶梯"
              >
                <header>
                  <span>DRIFT LADDER / 偏航阶梯</span>
                  <b>
                    {selectedVoyage.drift}° / {driftThreshold}°
                  </b>
                </header>
                <div>
                  {Array.from({ length: 7 }, (_, index) => (
                    <i
                      key={index}
                      className={
                        index < selectedVoyage.drift ? "is-current" : ""
                      }
                    />
                  ))}
                </div>
                <small>
                  {selectedVoyage.drift <= driftThreshold
                    ? "当前偏差可在本次值守报告内归档"
                    : "偏差超过阈值，须补充转向说明"}
                </small>
              </section>

              <article className="ib-vessel-inset">
                <span>READING FIELD / 航线摘要</span>
                <h2>{selectedVoyage.title}</h2>
                <dl>
                  <div>
                    <dt>航段</dt>
                    <dd>{selectedVoyage.route}</dd>
                  </div>
                  <div>
                    <dt>来源</dt>
                    <dd>{selectedVoyage.source}</dd>
                  </div>
                  <div>
                    <dt>汇总</dt>
                    <dd>{selectedVoyage.update}</dd>
                  </div>
                </dl>
              </article>

              <aside
                className={`ib-report-plaque ${iberiaResult ? "is-confirmed" : ""}`}
                aria-labelledby="ib-report-title"
              >
                <header>
                  <span>REPORT PLAQUE / 报告牌</span>
                  <strong id="ib-report-title">航向归档条件</strong>
                </header>
                <div className="ib-checks">
                  <label>
                    <input
                      type="checkbox"
                      checked={watchSourceConfirmed}
                      onChange={(event) => {
                        setWatchSourceConfirmed(event.target.checked);
                        setIberiaResult("");
                      }}
                    />
                    <span className="ib-check-shape" aria-hidden="true" />
                    <span>值守来源已确认</span>
                  </label>
                  <label>
                    <input
                      type="checkbox"
                      checked={hazardRuleRead}
                      onChange={(event) => {
                        setHazardRuleRead(event.target.checked);
                        setIberiaResult("");
                      }}
                    />
                    <span className="ib-check-shape" aria-hidden="true" />
                    <span>超差处置条件已阅</span>
                  </label>
                </div>
                <label className="ib-range">
                  <span>
                    <b>允许偏航阈值</b>
                    <output>{driftThreshold}°</output>
                  </span>
                  <input
                    type="range"
                    min="2"
                    max="8"
                    value={driftThreshold}
                    aria-label="允许偏航阈值"
                    style={
                      {
                        "--control-progress": `${((driftThreshold - 2) / 6) * 100}%`,
                      } as CSSProperties
                    }
                    onChange={(event) => {
                      setDriftThreshold(Number(event.target.value));
                      setIberiaResult("");
                    }}
                  />
                  <small>02 · 报告阈值 · 08°</small>
                </label>
                <TaskReadiness task={activeTask} className="ib-interaction-proof" />
                <TaskAction
                  task={activeTask}
                  onCommit={() =>
                    setIberiaResult(
                      `${selectedVoyage.title} 已按 ${selectedVoyage.update} 的值守记录归档。`,
                    )
                  }
                >
                  确认航向报告
                  <span aria-hidden="true">◉</span>
                </TaskAction>
                <p aria-live="polite">{iberiaResult}</p>
              </aside>
            </section>
          </div>
        </section>
      ) : faction === "yan-archival" ? (
        <section
          className={`yan-shell record-${archivalRecords.indexOf(selectedArchivalRecord) + 1} ${yanResult ? "is-sealed" : ""}`}
          aria-labelledby="yan-title"
        >
          <header className="yn-paper-head">
            <div>
              <p>ADMINISTRATIVE ARCHIVE / 行政档案</p>
              <h1 id="yan-title">炎国跨署呈报复核</h1>
            </div>
            <span>ARCHIVAL READING / 原件保留模式</span>
          </header>

          <nav className="yn-record-index" aria-label="选择行政记录">
            {archivalRecords.map((record, index) => (
              <button
                type="button"
                key={record.id}
                className={record.id === archivalRecordId ? "is-selected" : ""}
                onClick={() => {
                  setArchivalRecordId(record.id);
                  setReviewWindowDays(record.defaultWindow);
                  setYanResult("");
                }}
              >
                <small>{String(index + 1).padStart(2, "0")}</small>
                <strong>{record.id}</strong>
                <i>{record.state}</i>
              </button>
            ))}
          </nav>

          <div className="yn-scroll-field">
            <article className="yn-long-sheet">
              <div className="yn-title-column" aria-hidden="true">
                呈报
              </div>
              <header className="yn-record-title">
                <div>
                  <p>SELECTED RECORD / 当前案牍</p>
                  <h2>{selectedArchivalRecord.title}</h2>
                </div>
                <dl>
                  <div>
                    <dt>持有衙署</dt>
                    <dd>{selectedArchivalRecord.office}</dd>
                  </div>
                  <div>
                    <dt>当前状态</dt>
                    <dd>{selectedArchivalRecord.state}</dd>
                  </div>
                </dl>
              </header>

              <div className="yn-reading-body">
                <section className="yn-main-copy">
                  <span>RESPONSIBILITY / 责任边界</span>
                  <p>{selectedArchivalRecord.responsibility}</p>
                  <span>EFFECTIVE STATE / 生效条件</span>
                  <p>{selectedArchivalRecord.effective}</p>
                </section>

                <aside className="yn-annotation-margin">
                  <span>ANNOTATION / 批注边栏</span>
                  <ol>
                    {selectedArchivalRecord.annotations.map(
                      (annotation, index) => (
                        <li key={annotation}>
                          <i>{index + 1}</i>
                          <p>{annotation}</p>
                        </li>
                      ),
                    )}
                  </ol>
                </aside>
              </div>

              <section className="yn-transfer-slip" aria-label="跨衙署移交笺">
                <span>INTEROFFICE RECORD SLIP / 跨署移交笺</span>
                <dl>
                  <div>
                    <dt>移交自</dt>
                    <dd>{selectedArchivalRecord.office}</dd>
                  </div>
                  <div>
                    <dt>接收处</dt>
                    <dd>{selectedArchivalRecord.receivingOffice}</dd>
                  </div>
                  <div>
                    <dt>移交时间</dt>
                    <dd>{selectedArchivalRecord.transferTime}</dd>
                  </div>
                  <div>
                    <dt>处理建议</dt>
                    <dd>{selectedArchivalRecord.recommendation}</dd>
                  </div>
                </dl>
              </section>

              <section
                className={`yn-control-band ${yanResult ? "is-committed" : ""}`}
                aria-labelledby="yn-control-title"
              >
                <header>
                  <span>ARCHIVE CONDITIONS / 归档条件</span>
                  <strong id="yn-control-title">原件、接收与复核期限</strong>
                </header>
                <div className="yn-checks">
                  <label>
                    <input
                      type="checkbox"
                      checked={originalRecordRetained}
                      onChange={(event) => {
                        setOriginalRecordRetained(event.target.checked);
                        setYanResult("");
                      }}
                    />
                    <span className="yn-check-shape" aria-hidden="true" />
                    <span>原始记录继续保留</span>
                  </label>
                  <label>
                    <input
                      type="checkbox"
                      checked={receivingOfficeConfirmed}
                      onChange={(event) => {
                        setReceivingOfficeConfirmed(event.target.checked);
                        setYanResult("");
                      }}
                    />
                    <span className="yn-check-shape" aria-hidden="true" />
                    <span>接收衙署已确认</span>
                  </label>
                </div>
                <label className="yn-range">
                  <span>
                    <b>允许复核期限</b>
                    <output>{reviewWindowDays} 日</output>
                  </span>
                  <input
                    type="range"
                    min="3"
                    max="10"
                    value={reviewWindowDays}
                    aria-label="允许复核期限"
                    style={
                      {
                        "--control-progress": `${((reviewWindowDays - 3) / 7) * 100}%`,
                      } as CSSProperties
                    }
                    onChange={(event) => {
                      setReviewWindowDays(Number(event.target.value));
                      setYanResult("");
                    }}
                  />
                  <small>
                    已流转 {selectedArchivalRecord.elapsedDays} 日 · 上限 10 日
                  </small>
                </label>
                <TaskReadiness task={activeTask} className="yn-interaction-proof" />
              </section>

              <footer className="yn-petition-fold">
                <div>
                  <span>PETITION FOLD / 呈报折页</span>
                  <p>
                    呈报后保留原记录；超过复核期限或接收状态变化时，退回当前案牍重新核对。
                  </p>
                </div>
                <TaskAction
                  task={activeTask}
                  onCommit={() =>
                    setYanResult(
                      `${selectedArchivalRecord.title} 已呈报 ${selectedArchivalRecord.receivingOffice}，原件仍保留。`,
                    )
                  }
                >
                  呈报并归档
                  <span aria-hidden="true">印</span>
                </TaskAction>
              </footer>
              <p className="yn-result" aria-live="polite">
                {yanResult}
              </p>
            </article>
          </div>
        </section>
      ) : faction === "penguin-logistics-street" ? (
        <section
          className={`penguin-shell delivery-${deliveries.indexOf(selectedDelivery) + 1} ${penguinResult ? "is-handed-off" : ""}`}
          aria-labelledby="penguin-title"
        >
          <header className="pg-dispatch-head">
            <div>
              <p>STREET HANDOFF DESK / 城市交接台</p>
              <h1 id="penguin-title">企鹅物流城市交接调度</h1>
            </div>
            <span className="provisional-mark">
              EVIDENCE-BOUNDED · MEDIUM CONFIDENCE
            </span>
            <dl>
              <div>
                <dt>当前窗口</dt>
                <dd>{selectedDelivery.window}</dd>
              </div>
              <div>
                <dt>待交接</dt>
                <dd>03 件</dd>
              </div>
            </dl>
          </header>

          <div className="pg-street-field">
            <div className="pg-city-grid" aria-hidden="true">
              <span>旧城</span>
              <span>内环</span>
              <span>北侧</span>
            </div>
            <div className="pg-diagonal-lane" aria-hidden="true">
              <i />
              <i />
            </div>

            <nav className="pg-waybill-stack" aria-label="选择待交接运单">
              <span>DISPATCH STACK / 运单栈</span>
              {deliveries.map((delivery, index) => (
                <button
                  type="button"
                  key={delivery.id}
                  className={delivery.id === deliveryId ? "is-selected" : ""}
                  aria-pressed={delivery.id === deliveryId}
                  onClick={() => {
                    setDeliveryId(delivery.id);
                    setLoadLimit(delivery.maxLoad);
                    setPenguinResult("");
                  }}
                >
                  <i>{String(index + 1).padStart(2, "0")}</i>
                  <span>
                    <strong>{delivery.id}</strong>
                    <small>
                      {delivery.origin} → {delivery.destination}
                    </small>
                  </span>
                  <b>{delivery.window}</b>
                </button>
              ))}
            </nav>

            <article className="pg-active-waybill">
              <header>
                <span>REMOVABLE WAYBILL / 可撕交接运单</span>
                <b>{selectedDelivery.state}</b>
              </header>
              <div className="pg-waybill-route">
                <span>{selectedDelivery.origin}</span>
                <i aria-hidden="true" />
                <span>{selectedDelivery.destination}</span>
              </div>
              <h2>{selectedDelivery.title}</h2>
              <dl>
                <div>
                  <dt>当前路段</dt>
                  <dd>{selectedDelivery.segment}</dd>
                </div>
                <div>
                  <dt>路程</dt>
                  <dd>{selectedDelivery.distance} km</dd>
                </div>
                <div>
                  <dt>装载值</dt>
                  <dd>{selectedDelivery.load} / 100</dd>
                </div>
                <div>
                  <dt>下一接力</dt>
                  <dd>{selectedDelivery.nextCourier}</dd>
                </div>
              </dl>
            </article>

            <ol className="pg-handoff-nodes" aria-label="本次交接节点">
              {selectedDelivery.handoffs.map((handoff, index) => (
                <li
                  key={handoff.name}
                  className={
                    penguinResult || index < 2 ? "is-complete" : "is-current"
                  }
                >
                  <i>{index + 1}</i>
                  <strong>{handoff.name}</strong>
                  <small>{penguinResult ? "交接完成" : handoff.state}</small>
                </li>
              ))}
            </ol>

            <aside className="pg-condition-tags" aria-label="包裹条件标签">
              <span>PARCEL CONDITION / 包裹条件</span>
              {selectedDelivery.conditions.map((condition) => (
                <div key={condition.name}>
                  <strong>{condition.name}</strong>
                  <small>{condition.state}</small>
                </div>
              ))}
            </aside>
          </div>

          <section
            className={`pg-handoff-strip ${penguinResult ? "is-dispatched" : ""}`}
            aria-labelledby="pg-control-title"
          >
            <header>
              <span>HANDOFF STRIP / 下一接力</span>
              <strong id="pg-control-title">{selectedDelivery.nextCourier}</strong>
            </header>
            <div className="pg-checks">
              <label>
                <input
                  type="checkbox"
                  checked={waybillVerified}
                  onChange={(event) => {
                    setWaybillVerified(event.target.checked);
                    setPenguinResult("");
                  }}
                />
                <span className="pg-check-shape" aria-hidden="true" />
                <span>交接运单已核对</span>
              </label>
              <label>
                <input
                  type="checkbox"
                  checked={conditionTagsRead}
                  onChange={(event) => {
                    setConditionTagsRead(event.target.checked);
                    setPenguinResult("");
                  }}
                />
                <span className="pg-check-shape" aria-hidden="true" />
                <span>包裹条件已确认</span>
              </label>
            </div>
            <label className="pg-range">
              <span>
                <b>本段允许装载上限</b>
                <output>{loadLimit} / 100</output>
              </span>
              <input
                type="range"
                min="40"
                max="90"
                value={loadLimit}
                aria-label="本段允许装载上限"
                style={
                  {
                    "--control-progress": `${((loadLimit - 40) / 50) * 100}%`,
                  } as CSSProperties
                }
                onChange={(event) => {
                  setLoadLimit(Number(event.target.value));
                  setPenguinResult("");
                }}
              />
              <small>
                当前装载 {selectedDelivery.load} · 不得高于本段上限
              </small>
            </label>
            <TaskReadiness task={activeTask} className="pg-interaction-proof" />
            <TaskAction
              task={activeTask}
              onCommit={() =>
                setPenguinResult(
                  `${selectedDelivery.title} 已交给${selectedDelivery.nextCourier}，下一路段已开放。`,
                )
              }
            >
              交给下一接力
              <span aria-hidden="true">→</span>
            </TaskAction>
            <p aria-live="polite">{penguinResult}</p>
          </section>
        </section>
      ) : faction === "blacksteel-contract" ? (
        <section
          className={`blacksteel-shell assignment-${assignments.indexOf(selectedAssignment) + 1} ${blacksteelResult ? "is-released" : ""}`}
          aria-labelledby="blacksteel-title"
        >
          <header className="bs-assignment-lintel">
            <div>
              <p>CONTRACT READINESS DESK / 合约就绪台</p>
              <h1 id="blacksteel-title">黑钢国际合约就绪台</h1>
            </div>
            <span className="provisional-mark">
              EVIDENCE-BOUNDED · MEDIUM CONFIDENCE
            </span>
            <dl>
              <div>
                <dt>任务窗口</dt>
                <dd>{selectedAssignment.window}</dd>
              </div>
              <div>
                <dt>当前持有人</dt>
                <dd>{selectedAssignment.owner}</dd>
              </div>
            </dl>
          </header>

          <nav className="bs-assignment-rail" aria-label="选择保护任务">
            <span>ASSIGNMENT RAIL</span>
            {assignments.map((assignment, index) => (
              <button
                type="button"
                key={assignment.id}
                className={assignment.id === assignmentId ? "is-selected" : ""}
                aria-pressed={assignment.id === assignmentId}
                onClick={() => {
                  setAssignmentId(assignment.id);
                  setReadinessThreshold(assignment.threshold);
                  setBlacksteelResult("");
                }}
              >
                <i>{String(index + 1).padStart(2, "0")}</i>
                <strong>{assignment.id}</strong>
                <small>{assignment.window}</small>
              </button>
            ))}
          </nav>

          <div className="bs-protected-rack">
            <section className="bs-bay bs-people-bay">
              <header>
                <span>01 / PERSONNEL</span>
                <strong>人员就绪仓</strong>
              </header>
              <ol>
                {selectedAssignment.people.map((person) => (
                  <li key={person.name}>
                    <span>{person.name}</span>
                    <b>{blacksteelResult ? "任务锁定" : person.state}</b>
                  </li>
                ))}
              </ol>
              <i className="bs-shutter" aria-hidden="true" />
            </section>

            <article className="bs-scope-plate">
              <span>CONTRACT SCOPE / 合约范围</span>
              <h2>{selectedAssignment.title}</h2>
              <p>{selectedAssignment.scope}</p>
              <dl>
                <div>
                  <dt>任务路线</dt>
                  <dd>{selectedAssignment.route}</dd>
                </div>
                <div>
                  <dt>解除条件</dt>
                  <dd>{selectedAssignment.release}</dd>
                </div>
                <div>
                  <dt>未解决项</dt>
                  <dd>{selectedAssignment.unresolved}</dd>
                </div>
              </dl>
            </article>

            <section className="bs-bay bs-equipment-bay">
              <header>
                <span>02 / EQUIPMENT</span>
                <strong>装备保护仓</strong>
              </header>
              <ol>
                {selectedAssignment.equipment.map((equipment) => (
                  <li key={equipment.name}>
                    <span>{equipment.name}</span>
                    <b>{blacksteelResult ? "任务锁定" : equipment.state}</b>
                  </li>
                ))}
              </ol>
              <i className="bs-shutter" aria-hidden="true" />
            </section>

            <section className="bs-readiness-scan" aria-label="任务就绪扫描">
              <header>
                <span>READINESS SCAN / 就绪扫描</span>
                <b>
                  {selectedAssignment.readiness}% / {readinessThreshold}%
                </b>
              </header>
              <div>
                {Array.from({ length: 10 }, (_, index) => (
                  <i
                    key={index}
                    className={
                      index < Math.round(selectedAssignment.readiness / 10)
                        ? "is-ready"
                        : ""
                    }
                  />
                ))}
              </div>
              <small>
                {selectedAssignment.readiness >= readinessThreshold
                  ? "达到当前部署门限"
                  : "低于当前部署门限"}
              </small>
            </section>
          </div>

          <section
            className={`bs-readiness-lock ${blacksteelResult ? "is-locked" : ""}`}
            aria-labelledby="bs-control-title"
          >
            <header>
              <span>READINESS LOCK / 就绪条件锁</span>
              <strong id="bs-control-title">人员、器材与部署门限</strong>
            </header>
            <div className="bs-checks">
              <label>
                <input
                  type="checkbox"
                  checked={personnelReady}
                  onChange={(event) => {
                    setPersonnelReady(event.target.checked);
                    setBlacksteelResult("");
                  }}
                />
                <span className="bs-check-shape" aria-hidden="true" />
                <span>人员名单已确认</span>
              </label>
              <label>
                <input
                  type="checkbox"
                  checked={equipmentSealed}
                  onChange={(event) => {
                    setEquipmentSealed(event.target.checked);
                    setBlacksteelResult("");
                  }}
                />
                <span className="bs-check-shape" aria-hidden="true" />
                <span>装备舱已封存</span>
              </label>
            </div>
            <label className="bs-range">
              <span>
                <b>最低部署就绪门限</b>
                <output>{readinessThreshold}%</output>
              </span>
              <input
                type="range"
                min="60"
                max="90"
                step="2"
                value={readinessThreshold}
                aria-label="最低部署就绪门限"
                style={
                  {
                    "--control-progress": `${((readinessThreshold - 60) / 30) * 100}%`,
                  } as CSSProperties
                }
                onChange={(event) => {
                  setReadinessThreshold(Number(event.target.value));
                  setBlacksteelResult("");
                }}
              />
              <small>
                当前就绪 {selectedAssignment.readiness}% · 最高门限 90%
              </small>
            </label>
            <TaskReadiness task={activeTask} className="bs-interaction-proof" />
            <TaskAction
              task={activeTask}
              onCommit={() =>
                setBlacksteelResult(
                  `${selectedAssignment.title} 已通过就绪锁，部署窗口 ${selectedAssignment.window} 已开放。`,
                )
              }
            >
              锁定条件并部署
              <span aria-hidden="true">⌄</span>
            </TaskAction>
            <p aria-live="polite">{blacksteelResult}</p>
          </section>
        </section>
      ) : (
        <section
          className={`ursus-shell ${ursusResult ? "is-transferred" : ""}`}
          aria-labelledby="ursus-title"
        >
          <header className="us-document-head">
            <div>
              <p>SHARED SHELTER RECORD / 共用安置记录</p>
              <h1 id="ursus-title">乌萨斯学生自治团战时安置台</h1>
            </div>
            <span className="provisional-mark">
              PROVISIONAL · MEDIUM-LOW CONFIDENCE
            </span>
            <dl>
              <div>
                <dt>警报窗口</dt>
                <dd>{alertWindow} 分</dd>
              </div>
              <div>
                <dt>待转移人员</dt>
                <dd>07 人</dd>
              </div>
            </dl>
          </header>

          <div className="us-document-field">
            <aside className="us-conflict-notes" aria-label="受损路线批注">
              <span>边缘批注 / MARGIN NOTES</span>
              <ul>
                <li>
                  <b>北门</b>
                  <small>外侧受损，停止使用</small>
                </li>
                <li>
                  <b>医务间</b>
                  <small>物资清点完成</small>
                </li>
                <li>
                  <b>东廊</b>
                  <small>{corridorVerified ? "已核验可通行" : "等待核验"}</small>
                </li>
              </ul>
            </aside>

            <article className="us-roster">
              <header>
                <div>
                  <span>REPAIRED ROSTER / 修补名册</span>
                  <h2>本轮安全转移记录</h2>
                </div>
                <b>{ursusResult ? "已转移" : "准备中"}</b>
              </header>
              <ol>
                <li>
                  <span>01—03</span>
                  <strong>低年级学生</strong>
                  <small>由记录员带队</small>
                </li>
                <li>
                  <span>04—05</span>
                  <strong>医务协助组</strong>
                  <small>携带医务包</small>
                </li>
                <li>
                  <span>06—07</span>
                  <strong>物资责任人</strong>
                  <small>完成门口交接</small>
                </li>
              </ol>

              <section className="us-supply-board" aria-label="共用物资状态">
                <header>
                  <span>SHARED SUPPLIES / 共用物资</span>
                  <b>{medicalSupplyReady ? "03 / 04 已分配" : "02 / 04 已分配"}</b>
                </header>
                <div>
                  <span className={medicalSupplyReady ? "is-owned" : ""}>
                    <b>医务</b>
                    <small>{medicalSupplyReady ? "已接手" : "待接手"}</small>
                  </span>
                  <span className="is-owned">
                    <b>热食</b>
                    <small>已接手</small>
                  </span>
                  <span className="is-owned">
                    <b>保暖</b>
                    <small>已接手</small>
                  </span>
                  <span>
                    <b>转移车</b>
                    <small>到门口交接</small>
                  </span>
                </div>
              </section>

              <section className="us-transfer-line maximal-only">
                <span>SAFE TRANSFER / 安全转移线</span>
                <ol>
                  <li className="is-complete">名册核对</li>
                  <li className="is-complete">医务物资</li>
                  <li className={corridorVerified ? "is-complete" : "is-current"}>
                    东廊核验
                  </li>
                  <li className={ursusResult ? "is-complete" : ""}>门口交接</li>
                </ol>
              </section>
            </article>

            <section
              className={`us-control-block ${ursusResult ? "is-submitted" : ""}`}
              aria-labelledby="us-control-title"
            >
              <header>
                <span>TRANSFER CHECK / 转移检查</span>
                <strong id="us-control-title">物资、通道与警报窗口</strong>
              </header>
              <div className="us-checks">
                <label>
                  <input
                    type="checkbox"
                    checked={medicalSupplyReady}
                    onChange={(event) => {
                      setMedicalSupplyReady(event.target.checked);
                      setUrsusResult("");
                    }}
                  />
                  <span aria-hidden="true" />
                  <b>医务物资已接手</b>
                </label>
                <label>
                  <input
                    type="checkbox"
                    checked={corridorVerified}
                    onChange={(event) => {
                      setCorridorVerified(event.target.checked);
                      setUrsusResult("");
                    }}
                  />
                  <span aria-hidden="true" />
                  <b>东廊通道已核验</b>
                </label>
              </div>
              <label className="us-alert-tape">
                <span>
                  <b>安全移动窗口</b>
                  <output>{alertWindow} 分</output>
                </span>
                <input
                  type="range"
                  min="3"
                  max="18"
                  step="1"
                  value={alertWindow}
                  aria-label="安全移动窗口"
                  style={
                    {
                      "--control-progress": `${((alertWindow - 3) / 15) * 100}%`,
                    } as CSSProperties
                  }
                  onChange={(event) => {
                    setAlertWindow(Number(event.target.value));
                    setUrsusResult("");
                  }}
                />
                <small>低于 8 分钟时停止本轮转移</small>
              </label>
              <TaskReadiness task={activeTask} className="us-interaction-proof" />
              <TaskAction
                task={activeTask}
                onCommit={() =>
                  setUrsusResult(
                    `东廊转移清单已确认，07 人将在 ${alertWindow} 分钟窗口内前往门口交接。`,
                  )
                }
              >
                确认安全转移清单
                <span aria-hidden="true">✓</span>
              </TaskAction>
              <p aria-live="polite">{ursusResult}</p>
            </section>
          </div>
        </section>
      )}

      <footer className="study-footer">
        <span>Terra Faction Interface Study</span>
        <span>
          {depth === "maximal" ? "Maximal" : "Moderate"} Depth / Original
          Clean-room Composition
        </span>
      </footer>
    </main>
  );
}
