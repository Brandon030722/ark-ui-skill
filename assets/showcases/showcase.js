const root = document.querySelector(".family-showcase");
const depthButtons = [...root.querySelectorAll("[data-set-depth]")];
const navButtons = [...root.querySelectorAll("[data-view]")];
const [primary, secondary] = root.querySelectorAll("[data-demo-action]");
const status = root.querySelector("[data-live-status]");
const panel = root.querySelector(".family-panel");
const panelTitle = panel.querySelector(".panel-head span");
const panelState = panel.querySelector(".panel-head strong");
const panelList = panel.querySelector("dl");
const heading = root.querySelector("h1");
const initialTitle = heading.innerHTML;
const primaryLabel = primary.textContent;
const secondaryLabel = secondary.textContent;
const topStatus = root.querySelector(".family-status");
const topStatusValue = document.createTextNode("");
const back = root.querySelector(".family-brand");
back.href = "../../index.html";
back.title = "All Ark UI studies";
topStatus.replaceChildren(topStatus.querySelector("i"), topStatusValue);

const studies = {
  ark: {
    label: "Choose access route",
    records: [
      ["North access", "Ready", ["Teams", "3"], ["Checkpoints", "4"], ["Decision window", "08:40"]],
      ["Service corridor", "Ready", ["Teams", "2"], ["Checkpoints", "3"], ["Decision window", "06:20"]],
      ["Archive gate", "Held", ["Teams", "0"], ["Checkpoints", "2"], ["Blocker", "Gate inspection"]],
    ],
    sections: {
      dossiers: [["Signal team", "Available · north access"], ["Logistics team", "Available · service corridor"], ["Survey team", "Available · north access"]],
      archive: [["Previous shift", "Deployment cleared"], ["Archive gate", "Inspection pending"]],
    },
    commit: ["Confirm deployment", "Deployed"],
  },
  endfield: {
    label: "Compare transfer destinations",
    records: [
      ["Depot west", "Verified", ["Load", "18 units"], ["Power reserve", "82%"], ["Departure", "13:50"]],
      ["Ridge relay", "Verified", ["Load", "24 units"], ["Power reserve", "68%"], ["Departure", "14:20"]],
      ["Forward site", "Reserved", ["Load", "12 units"], ["Power reserve", "44%"], ["Blocker", "Power reserve below 60%"]],
    ],
    sections: {
      reports: [["Power guideline", "Reserve must be at least 60%"], ["Last load check", "All cargo crates sealed"]],
    },
    picker: "routes",
    initial: 1,
    commit: ["Approve selected transfer", "Approved"],
  },
  exa: {
    label: "Read chronology",
    records: [
      ["Salt grass plain", "Recorded", ["Day", "45"], ["Weather", "Crosswind"], ["Field notes", "Stone and salt · 2 observations"]],
      ["Third horizon", "Current", ["Day", "46"], ["Weather", "Calm"], ["Field notes", "Low cloud · 3 observations"]],
      ["Quiet observatory", "Next", ["Day", "47"], ["Weather", "Clear"], ["Field notes", "Moonset · 2 observations"]],
    ],
    sections: {
      subjects: [["Salt crust", "Layer boundaries are visible along the southern footpath."], ["Upper cloud", "Low fog clears after dawn."], ["Moonset", "The observatory window faces west."]],
      notices: [["Walking window", "Depart after 05:20."], ["Field condition", "The observatory stair is narrow."]],
    },
    initial: 1,
  },
  popucom: {
    label: "Pick a challenge",
    records: [
      ["Prism Route", "Open", ["Players", "2 of 4"], ["Shared stars", "8"], ["Checkpoint", "Color switch"]],
      ["Bubble Bridge", "Open", ["Players", "2 of 4"], ["Shared stars", "5"], ["Checkpoint", "Timing rail"]],
      ["Sunset Slide", "Open", ["Players", "2 of 4"], ["Shared stars", "3"], ["Checkpoint", "Relay ramp"]],
    ],
    sections: {
      rewards: [["Prism Route", "8 shared stars"], ["Bubble Bridge", "5 shared stars"], ["Sunset Slide", "3 shared stars"]],
    },
    picker: "challenges",
  },
  corporate: {
    label: "Browse projects",
    records: [
      ["World systems", "Featured", ["Format", "Interactive"], ["Focus", "World-building"]],
      ["Visual research", "In progress", ["Format", "Editorial"], ["Focus", "Material studies"]],
      ["Build with us", "Open roles", ["Format", "Studio"], ["Focus", "Design and engineering"]],
    ],
    sections: {
      studio: [["World systems", "A study of believable places built from player decisions."], ["Visual research", "An investigation of light, material and scale across scenes."]],
      careers: [["Design", "Interaction and visual systems."], ["Engineering", "Runtime tools and UI implementation."]],
    },
  },
};

const study = studies[root.dataset.family];
const [overview, alternate, last] = navButtons.map((button) => button.dataset.view);
const track = root.querySelector(".stage-track");
const lede = root.querySelector(".family-lede");
const intro = lede.textContent;
const phaseDecor = root.querySelector(".panel-route");
phaseDecor?.setAttribute("aria-hidden", "true");
const courseBoard = root.querySelector(".prism-course");
const actionGroup = root.querySelector(".family-actions");
const partyActions = root.querySelector(".party-actions");
const selfSlot = root.querySelector(".slot-you");

const selection = document.createElement("div");
selection.className = "record-picker";
track.replaceChildren(selection);
selection.setAttribute("role", "group");
selection.setAttribute("aria-label", study.label);
const section = document.createElement("dl");
section.className = "study-entries";
lede.after(section);
const dialog = document.createElement("dialog");
dialog.className = "study-confirm";
dialog.setAttribute("aria-labelledby", "study-confirm-title");
dialog.innerHTML = '<form method="dialog"><h2 id="study-confirm-title"></h2><p></p><div><button value="cancel" autofocus>Cancel</button><button value="confirm">Confirm</button></div></form>';
root.append(dialog);

let selected = study.initial ?? 0;
let view = overview;
const committed = new Set();
let ready = false;

function addDefinition(list, label, value) {
  const row = document.createElement("div");
  const name = document.createElement("dt");
  const description = document.createElement("dd");
  name.textContent = label;
  description.textContent = value;
  row.append(name, description);
  list.append(row);
}

const pickerButtons = study.records.map(([name, recordState], index) => {
  const button = document.createElement("button");
  button.type = "button";
  const title = document.createElement("strong");
  title.textContent = name;
  const detail = document.createElement("small");
  detail.textContent = recordState;
  button.append(title, detail);
  button.addEventListener("click", () => {
    const resetReady = Boolean(courseBoard && ready && selected !== index);
    selected = index;
    if (resetReady) ready = false;
    render();
    status.textContent = resetReady
      ? `Selected ${name}. Your ready status was cleared.`
      : `Selected ${name}.`;
  });
  selection.append(button);
  return button;
});

function showView(next, moveFocus = false) {
  view = next;
  render();
  if (moveFocus) {
    heading.tabIndex = -1;
    heading.focus();
  }
}

function render() {
  const [name, recordState, ...facts] = study.records[selected];
  const recordCommitted = committed.has(selected);
  const showRecords = view === overview || view === study.picker;
  for (const button of navButtons) {
    if (button.dataset.view === view) button.setAttribute("aria-current", "page");
    else button.removeAttribute("aria-current");
  }
  if (view === overview) heading.innerHTML = initialTitle;
  else heading.textContent = navButtons.find((button) => button.dataset.view === view).lastChild.textContent.trim();
  lede.textContent = view === overview ? intro : view === study.picker ? study.label : "";
  lede.hidden = !lede.textContent;
  panel.hidden = !showRecords;
  track.hidden = !showRecords;
  section.hidden = showRecords;
  section.replaceChildren();
  if (!section.hidden) {
    for (const entry of study.sections[view]) addDefinition(section, ...entry);
  }

  panelTitle.textContent = name;
  panelState.textContent = recordCommitted ? study.commit[1] : recordState;
  panelList.replaceChildren();
  for (const [label, value] of facts) {
    addDefinition(panelList, label, label === "Players" && ready ? "3 of 4" : value);
  }
  if (courseBoard) {
    const values = Object.fromEntries(facts);
    courseBoard.hidden = !showRecords;
    courseBoard.dataset.route = String(selected);
    courseBoard.querySelector("h2").textContent = name;
    courseBoard.querySelector(".course-reward strong").textContent = values["Shared stars"];
    courseBoard.querySelector("[data-prism-checkpoint]").textContent = values.Checkpoint;
    panelTitle.textContent = "Your party";
    panelState.textContent = ready ? "3 of 4 ready" : "2 of 4 ready";
    selfSlot.dataset.ready = String(ready);
    selfSlot.querySelector("small").textContent = ready ? "Ready" : "Not ready";
    const actionTarget = showRecords ? partyActions : lede.parentElement;
    if (actionGroup.parentElement !== actionTarget) actionTarget.append(actionGroup);
  }
  topStatusValue.textContent = panelState.textContent;
  pickerButtons.forEach((button, index) => {
    button.setAttribute("aria-pressed", String(index === selected));
    const detail = button.querySelector("small");
    if (courseBoard) {
      detail.textContent = study.records[index].find(([label]) => label === "Checkpoint")[1];
    } else {
      detail.textContent = committed.has(index) ? study.commit[1] : study.records[index][1];
    }
  });
  if (phaseDecor) phaseDecor.dataset.position = String(selected);
  primary.hidden = !showRecords;
  primary.disabled = Boolean(study.commit && (recordCommitted || facts.some(([label]) => label === "Blocker")));
  primary.textContent = root.dataset.family === "popucom" && ready ? "Undo ready" : primaryLabel;
  if (courseBoard) primary.setAttribute("aria-pressed", String(ready));
  if (root.dataset.family === "exa" && selected === study.records.length - 1) {
    primary.textContent = "Review first entry";
  }
  secondary.hidden = view === alternate;
  secondary.textContent = view === overview ? secondaryLabel : "Back to overview";
}

primary.addEventListener("click", () => {
  if (study.commit) {
    dialog.returnValue = "";
    dialog.querySelector("h2").textContent = study.commit[0];
    dialog.querySelector("p").textContent = study.records[selected][0];
    dialog.showModal();
  } else if (root.dataset.family === "popucom") {
    ready = !ready;
    render();
    status.textContent = ready ? "You are ready." : "Your ready status was cleared.";
  } else if (root.dataset.family === "exa") {
    selected = (selected + 1) % study.records.length;
    render();
    status.textContent = `Reading ${study.records[selected][0]}.`;
  } else {
    showView(selected === 2 ? last : alternate, true);
  }
});

dialog.addEventListener("close", () => {
  if (dialog.returnValue !== "confirm") return;
  committed.add(selected);
  render();
  pickerButtons[selected].focus();
  status.textContent = `${study.records[selected][0]} · ${study.commit[1]}.`;
});

secondary.addEventListener("click", () => {
  showView(view !== overview ? overview : root.dataset.family === "corporate" ? last : alternate, true);
});
navButtons.forEach((button) => button.addEventListener("click", () => showView(button.dataset.view)));

function setDepth(value) {
  const allowed = ["minimal", "moderate", "complex", "maximal"];
  const depth = allowed.includes(value) ? value : "complex";
  root.dataset.depth = depth;
  document.documentElement.dataset.arkDepth = depth;
  depthButtons.forEach((button) => button.setAttribute("aria-pressed", String(button.dataset.setDepth === depth)));
  const url = new URL(location.href);
  url.searchParams.set("depth", depth);
  history.replaceState({}, "", url);
}

depthButtons.forEach((button) => button.addEventListener("click", () => setDepth(button.dataset.setDepth)));
status.textContent = "";
document.documentElement.dataset.arkTheme = root.dataset.family;
setDepth(new URLSearchParams(location.search).get("depth") || root.dataset.depth);
render();
