import {
  ROUTINES,
  STRETCHES,
  getRoutineById,
  getStretchById
} from "./stretches.js";

const detailElement = document.getElementById("detail");
const pageTitle = document.getElementById("page-title");
const pageIntro = document.getElementById("page-intro");
const routineList = document.getElementById("routine-list");
const stretchList = document.getElementById("stretch-list");

const params = new URLSearchParams(window.location.search);
const stretchId = params.get("stretch");
const routineId = params.get("routine");

renderLibrary();
renderDetail();

function renderLibrary() {
  routineList.replaceChildren(...ROUTINES.map((routine) => buildRoutineCard(routine)));
  stretchList.replaceChildren(...STRETCHES.map((stretch) => buildStretchCard(stretch)));
}

function renderDetail() {
  if (stretchId) {
    const stretch = getStretchById(stretchId);

    if (stretch) {
      pageTitle.textContent = stretch.name;
      pageIntro.textContent = "Stretch now. That's an order.";
      detailElement.hidden = false;
      detailElement.replaceChildren(buildStretchDetail(stretch));
      return;
    }
  }

  if (routineId) {
    const routine = getRoutineById(routineId);

    if (routine) {
      pageTitle.textContent = routine.name;
      pageIntro.textContent = routine.summary;
      detailElement.hidden = false;
      detailElement.replaceChildren(buildRoutineDetail(routine));
      return;
    }
  }

  detailElement.hidden = true;
}

function buildRoutineCard(routine) {
  return buildCard({
    title: routine.name,
    text: `${routine.duration}. ${routine.summary}`,
    href: `?routine=${encodeURIComponent(routine.id)}`
  });
}

function buildStretchCard(stretch) {
  return buildCard({
    title: stretch.name,
    text: `${stretch.duration}. ${stretch.why}`,
    href: `?stretch=${encodeURIComponent(stretch.id)}`
  });
}

function buildCard({ title, text, href }) {
  const card = document.createElement("article");
  const heading = document.createElement("h3");
  const paragraph = document.createElement("p");
  const link = document.createElement("a");

  card.className = "card";
  heading.textContent = title;
  paragraph.textContent = text;
  link.href = href;
  link.textContent = "Open case file";

  card.append(heading, paragraph, link);

  return card;
}

function buildStretchDetail(stretch) {
  const card = document.createElement("article");
  const heading = document.createElement("h2");
  const meta = document.createElement("div");
  const areaChip = document.createElement("span");
  const durationChip = document.createElement("span");
  const summary = document.createElement("p");
  const steps = document.createElement("ol");
  const backLink = document.createElement("a");

  card.className = "detail-card";
  heading.textContent = stretch.name;

  meta.className = "meta";
  areaChip.className = "chip";
  durationChip.className = "chip";
  areaChip.textContent = stretch.area;
  durationChip.textContent = stretch.duration;
  meta.append(areaChip, durationChip);

  summary.className = "summary";
  summary.textContent = stretch.why;

  steps.className = "steps";
  stretch.steps.forEach((step) => {
    const item = document.createElement("li");
    item.textContent = step;
    steps.append(item);
  });

  backLink.className = "back-link";
  backLink.href = "guide.html";
  backLink.textContent = "Back to the manual";

  card.append(heading, meta, summary, steps, backLink);
  return card;
}

function buildRoutineDetail(routine) {
  const card = document.createElement("article");
  const heading = document.createElement("h2");
  const meta = document.createElement("div");
  const durationChip = document.createElement("span");
  const summary = document.createElement("p");
  const steps = document.createElement("ol");
  const backLink = document.createElement("a");

  card.className = "detail-card";
  heading.textContent = routine.name;

  meta.className = "meta";
  durationChip.className = "chip";
  durationChip.textContent = routine.duration;
  meta.append(durationChip);

  summary.className = "summary";
  summary.textContent = routine.summary;

  steps.className = "steps";
  routine.steps.forEach((step) => {
    const item = document.createElement("li");
    item.textContent = step;
    steps.append(item);
  });

  backLink.className = "back-link";
  backLink.href = "guide.html";
  backLink.textContent = "Back to the manual";

  card.append(heading, meta, summary, steps, backLink);
  return card;
}
