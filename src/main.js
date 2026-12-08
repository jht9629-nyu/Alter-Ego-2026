// Query params: ?speed=60  (image scroll speed in px/sec at 1080x1920)
const params = new URLSearchParams(location.search);
const SPEED = parseFloat(params.get('speed')) || 60;

const stage = document.getElementById('stage');
const track = document.getElementById('track');

// --- scale the 1080x1920 stage to fit the window ---
function fit() {
  const s = Math.min(innerWidth / 1080, innerHeight / 1920);
  stage.style.transform = `translate(-50%, -50%) scale(${s})`;
}
addEventListener('resize', fit);
fit();

// --- make sure videos keep playing (autoplay can be blocked or stall) ---
for (const v of document.querySelectorAll('video')) {
  v.play().catch(() => {});
  v.addEventListener('pause', () => v.play().catch(() => {}));
}

// --- vertical image scroller ---
// The image list is rendered twice; when the first copy has scrolled fully
// out of view we jump back by its height, which makes the loop seamless.
const images = window.IMAGES || [];
function addSet() {
  for (const name of images) {
    const img = document.createElement('img');
    img.src = 'images/' + encodeURIComponent(name);
    img.alt = '';
    track.appendChild(img);
  }
}
addSet();
addSet();

let offset = 0;
let last = performance.now();
function tick(now) {
  const dt = Math.min((now - last) / 1000, 0.1);
  last = now;
  const setHeight = track.scrollHeight / 2;
  if (setHeight > 0) {
    offset = (offset + SPEED * dt) % setHeight;
    track.style.transform = `translateY(${-offset}px)`;
  }
  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);

// --- click: fullscreen;  m: toggle sound ---
stage.addEventListener('click', () => {
  if (!document.fullscreenElement) document.documentElement.requestFullscreen?.();
  else document.exitFullscreen?.();
});
addEventListener('keydown', (e) => {
  if (e.key === 'm') {
    for (const v of document.querySelectorAll('video')) v.muted = !v.muted;
  }
});
