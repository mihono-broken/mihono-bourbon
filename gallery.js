const $ = selector => document.querySelector(selector);
const items = [...document.querySelectorAll(".grid a")];
const filters = [...document.querySelectorAll(".choices button")];
const dialog = $("dialog");
const frame = $(".picture");
const picture = frame.querySelector("img");
const zoom = $("#zoom");
let current, opener;

filters.forEach((filter, i) => filter.onclick = () => {
  filters.forEach(button => button.setAttribute("aria-pressed", String(button === filter)));
  items.forEach(item => item.hidden = i !== 0 && Number(item.dataset.group) !== i);
});
$(".choices").hidden = false;

function magnify(on) {
  frame.classList.toggle("zoomed", on);
  zoom.setAttribute("aria-pressed", String(on));
  zoom.textContent = on ? "Zoom out" : "Zoom in";
  frame.scrollLeft = (frame.scrollWidth - frame.clientWidth) / 2;
  frame.scrollTop = (frame.scrollHeight - frame.clientHeight) / 2;
}
zoom.onclick = () => magnify(!frame.classList.contains("zoomed"));

function show(item) {
  current = item;
  if (item.hidden) filters[0].click();
  if (!dialog.open) {
    opener = item;
    dialog.showModal();
  }
  picture.alt = item.querySelector("img").alt;
  picture.src = item.href;
  $("#title").textContent = item.querySelector("b").textContent;
  $("#description").textContent = picture.alt + ".";
  magnify(false);
}

// Keep one history entry for the viewer, even when arriving via a shared link.
function address() {
  const item = items.find(link => "#" + link.dataset.key === location.hash);
  if (item) {
    if (!history.state?.viewer) {
      history.replaceState(null, "", location.pathname + location.search);
      history.pushState({ viewer: true }, "", "#" + item.dataset.key);
    }
    show(item);
  } else if (dialog.open) {
    dialog.close();
    picture.removeAttribute("src");
    opener.focus();
  }
}
for (const item of items) item.addEventListener("click", event => {
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  history.pushState({ viewer: true }, "", "#" + item.dataset.key);
  show(item);
});
window.addEventListener("popstate", address);
window.addEventListener("hashchange", address);
address();

function move(step) {
  const visible = items.filter(item => !item.hidden);
  const item = visible[(visible.indexOf(current) + step + visible.length) % visible.length];
  history.replaceState({ viewer: true }, "", "#" + item.dataset.key);
  show(item);
}
$("#back").onclick = () => move(-1);
$("#forward").onclick = () => move(1);
$("#close").onclick = () => history.back();
dialog.oncancel = event => {
  event.preventDefault();
  history.back();
};
dialog.onkeydown = event => {
  if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
    event.preventDefault();
    move(event.key === "ArrowLeft" ? -1 : 1);
  }
};
let touch;
frame.addEventListener("touchstart", event => {
  touch = event.touches.length === 1 && !frame.classList.contains("zoomed") ? event.touches[0] : null;
}, { passive: true });
frame.addEventListener("touchend", event => {
  if (!touch) return;
  const end = event.changedTouches[0];
  const dx = end.clientX - touch.clientX;
  if (Math.abs(dx) > Math.max(42, Math.abs(end.clientY - touch.clientY))) move(dx < 0 ? 1 : -1);
  touch = null;
});

const comparison = $(".comparison");
const slider = comparison.querySelector("input");
slider.oninput = () => comparison.style.setProperty("--split", slider.value + "%");
const nearby = new IntersectionObserver(([entry]) => {
  if (!entry.isIntersecting) return;
  for (const img of comparison.querySelectorAll("img")) img.src = img.dataset.src;
  nearby.disconnect();
}, { rootMargin: "300px" });
nearby.observe(comparison);

// Browser lazy-load thresholds can include the entire grid on a fast connection.
const thumbnails = new IntersectionObserver(entries => {
  for (const { target, isIntersecting } of entries) {
    if (!isIntersecting) continue;
    target.src = target.dataset.src;
    thumbnails.unobserve(target);
  }
}, { rootMargin: "240px" });
for (const image of document.querySelectorAll(".grid img[data-src]")) thumbnails.observe(image);
