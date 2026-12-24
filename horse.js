const $ = selector => document.querySelector(selector);
const reduce = matchMedia("(prefers-reduced-motion: reduce)");

// Family tree
const family = [...document.querySelectorAll(".tree button")];
for (const button of family) button.onclick = () => {
  for (const other of family) other.setAttribute("aria-pressed", String(other === button));
  const ref = $("#note sup");
  ref.firstChild.textContent = button.dataset.ref;
  ref.firstChild.href = "#ref-" + button.dataset.ref;
  ref.firstChild.setAttribute("aria-label", "Reference " + button.dataset.ref);
  $("#note").textContent = button.dataset.note;
  $("#note").append(ref);
};

// The slope, in real time: 500 metres in 29.4 seconds
const climb = $("#climb");
const runner = $(".hill img");
const metres = $("#metres");
let began, frame;
function rise(now) {
  if (began === undefined) began = now;
  const t = Math.min(29.4, (now - began) / 1000);
  const up = t / 29.4;
  runner.style.setProperty("--up", up);
  if (!reduce.matches) runner.style.transform = "translateY(" + -Math.abs(Math.sin(t * 13)) * 9 + "%)";
  metres.textContent = Math.floor(up * 500) + " m, " + t.toFixed(1) + " s";
  if (t < 29.4) frame = requestAnimationFrame(rise);
  else {
    runner.style.transform = "";
    metres.textContent = "500 m in 29.4 seconds";
    climb.textContent = "Again. He did this four times";
  }
}
climb.onclick = () => {
  cancelAnimationFrame(frame);
  began = undefined;
  climb.textContent = "Start again";
  frame = requestAnimationFrame(rise);
};
climb.hidden = false;

// One measure at a time, race by race
const measures = {
  odds: [1, 5, v => v.toFixed(1), "The crowd doubted him once. He went off at 4.5 for the Spring Stakes, his first race beyond a mile, and won by seven lengths.", "Lower odds mean a stronger favourite. The scale runs from 1 to 5."],
  weight: [485, 515, v => v + " kg", "He was at his heaviest for his last race, 22 kilograms up on the Satsuki Sho.", "The scale runs from 485 to 515 kg."],
  last: [32, 38, v => v.toFixed(1) + " s", "His fastest finish was his first. He started badly and had to come from behind.", "Time for the last 600 metres. The scale runs from 32 to 38 seconds."],
};
const choices = [...document.querySelectorAll("[data-key]")];
function measure(key) {
  const [low, high, label, reading, scale] = measures[key];
  for (const cell of document.querySelectorAll(".dots td")) {
    const value = Number(cell.dataset[key]);
    cell.style.setProperty("--at", (value - low) / (high - low));
    cell.lastChild.textContent = label(value);
  }
  for (const choice of choices) choice.setAttribute("aria-pressed", String(choice.dataset.key === key));
  $("#reading").textContent = reading;
  $("#scale").textContent = scale;
}
for (const choice of choices) choice.onclick = () => measure(choice.dataset.key);
choices[0].parentElement.hidden = false;
measure("odds");
