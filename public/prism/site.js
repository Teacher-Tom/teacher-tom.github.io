"use strict";

function initTabs(tabs, panelId, initialTabId) {
  const buttons = [...tabs.querySelectorAll("button")];
  function select(button) {
    for (const item of buttons) {
      const selected = item === button;
      item.setAttribute("aria-selected", String(selected));
      item.tabIndex = selected ? 0 : -1;
      document.getElementById(item.getAttribute("aria-controls")).hidden = !selected;
    }
  }
  tabs.setAttribute("role", "tablist");
  for (const button of buttons) {
    const panel = document.getElementById(panelId(button));
    button.setAttribute("role", "tab");
    button.setAttribute("aria-controls", panel.id);
    panel.setAttribute("role", "tabpanel");
    panel.setAttribute("aria-labelledby", button.id);
    panel.tabIndex = 0;
    button.addEventListener("click", () => select(button));
  }
  tabs.addEventListener("keydown", (event) => {
    const index = buttons.indexOf(event.target);
    if (index < 0) return;
    const targets = {
      ArrowRight: (index + 1) % buttons.length,
      ArrowLeft: (index + buttons.length - 1) % buttons.length,
      Home: 0,
      End: buttons.length - 1
    };
    if (!Object.hasOwn(targets, event.key)) return;
    event.preventDefault();
    const next = buttons[targets[event.key]];
    select(next);
    next.focus();
  });
  select(initialTabId ? document.getElementById(initialTabId) : buttons[0]);
  tabs.hidden = false;
}

function initFilm() {
  const video = document.getElementById("demo");
  const cover = document.getElementById("play-demo");
  const chapters = document.querySelector(".chapters");
  const cues = [...chapters.querySelectorAll("button")];
  let pendingStart = null;

  function start(seconds) {
    cover.hidden = true;
    video.controls = true;
    if (video.readyState >= 1) video.currentTime = seconds;
    else pendingStart = seconds;
    // Browsers require play() to run in the original click gesture on mobile.
    video.play().catch(() => { video.controls = true; });
  }
  video.addEventListener("loadedmetadata", () => {
    if (pendingStart !== null) {
      video.currentTime = pendingStart;
      pendingStart = null;
    }
  });
  cover.addEventListener("click", () => {
    start(0);
    video.focus();
  });
  for (const cue of cues) {
    cue.addEventListener("click", () => start(Number(cue.dataset.start)));
  }
  video.addEventListener("timeupdate", () => {
    for (const cue of cues) {
      if (video.currentTime >= Number(cue.dataset.start) && video.currentTime < Number(cue.dataset.end)) {
        cue.setAttribute("aria-current", "true");
      } else {
        cue.removeAttribute("aria-current");
      }
    }
  });
  video.controls = false;
  video.tabIndex = 0;
  cover.hidden = false;
  chapters.hidden = false;
}

function initCitation() {
  const button = document.getElementById("copy-citation");
  const code = document.getElementById("bibtex");
  const status = document.getElementById("copy-status");
  let reset;
  button.addEventListener("click", async () => {
    let copied = false;
    try {
      await navigator.clipboard.writeText(code.textContent);
      copied = true;
    } catch {
      const range = document.createRange();
      range.selectNodeContents(code);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      copied = document.execCommand("copy");
      if (copied) selection.removeAllRanges();
    }
    button.textContent = copied ? "Copied" : "Text selected";
    status.textContent = copied ? "Citation copied to clipboard." : "Citation selected. Use your device’s copy command.";
    clearTimeout(reset);
    reset = setTimeout(() => { button.textContent = "Copy"; }, 2200);
  });
  button.hidden = false;
}

initTabs(document.querySelector(".trace-tabs"), button => "probe-" + button.dataset.probe, "tab-40");
initTabs(document.querySelector(".benchmark-tabs"), button => button.dataset.panel);
initFilm();
initCitation();
