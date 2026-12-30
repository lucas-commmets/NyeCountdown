if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("./sw.js").catch(() => {});
}

const backBtn = document.getElementById("backBtn");
const REAL_MIDNIGHT = new Date("2027-01-01T00:00:00+11:00").getTime();
let target = REAL_MIDNIGHT;
let isTestMode = false;
let isMidnight = false;
let lastBeepSec = null;
let resetTimer = null;

const els = {
  days: document.getElementById("days"),
  hours: document.getElementById("hours"),
  minutes: document.getElementById("minutes"),
  seconds: document.getElementById("seconds"),
  secUnit: document.getElementById("secUnit"),
  countdown: document.getElementById("countdown"),
  celebrate: document.getElementById("celebrate"),
  title: document.getElementById("title")
};

function resetToLiveCountdown() {
  clearTimeout(resetTimer);
  isTestMode = false;
  isMidnight = false;
  lastBeepSec = null;
  target = REAL_MIDNIGHT;
  backBtn.style.display = "none";
  els.secUnit.classList.remove("final");
  els.countdown.style.display = "flex";
  els.title.style.display = "block";
  els.celebrate.style.display = "none";
  updateClock();
}

backBtn.addEventListener("click", resetToLiveCountdown);

document.getElementById("testBtn").addEventListener("click", () => {
  unlockAudio();
  clearTimeout(resetTimer);
  isTestMode = true;
  isMidnight = false;
  lastBeepSec = null;
  backBtn.style.display = "inline-block";
  els.countdown.style.display = "flex";
  els.title.style.display = "block";
  els.celebrate.style.display = "none";
  target = Date.now() + 10000;
});

function triggerMidnight() {
  isMidnight = true;
  els.secUnit.classList.remove("final");
  els.countdown.style.display = "none";
  els.title.style.display = "none";
  els.celebrate.style.display = "block";
  backBtn.style.display = "inline-block";
  playConfettiPop();
  launchConfettiCannon();
  for (let i = 0; i < 8; i++) setTimeout(() => spawnFirework(true), i * 180);
  if (isTestMode) resetTimer = setTimeout(resetToLiveCountdown, 8000);
}

function updateClock() {
  const diff = target - Date.now();
  if (diff <= 0) {
    if (!isMidnight) triggerMidnight();
    return;
  }
  const totalSec = Math.ceil(diff / 1000);
  if (totalSec <= 10 && totalSec >= 1) {
    els.secUnit.classList.add("final");
    if (lastBeepSec !== totalSec) {
      lastBeepSec = totalSec;
      playCountdownBeep(totalSec);
    }
  } else {
    els.secUnit.classList.remove("final");
  }
  els.days.textContent = String(Math.floor(diff / 86400000)).padStart(2, "0");
  els.hours.textContent = String(Math.floor((diff / 3600000) % 24)).padStart(2, "0");
  els.minutes.textContent = String(Math.floor((diff / 60000) % 60)).padStart(2, "0");
  els.seconds.textContent = String(Math.floor((diff / 1000) % 60)).padStart(2, "0");
}
updateClock();
setInterval(updateClock, 100);

const canvas = document.getElementById("fx");
const ctx = canvas.getContext("2d");
function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.floor(innerWidth * dpr);
  canvas.height = Math.floor(innerHeight * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
resize();
addEventListener("resize", resize);

const palette = new Array("#ffd369", "#ff6ec7", "#7cf4ff", "#a78bfa", "#4ade80", "#ff595e");
const stars = Array.from({ length: 110 }, () => ({
  x: Math.random() * innerWidth, y: Math.random() * innerHeight,
  r: Math.random() * 1.6 + 0.4, a: Math.random(),
  da: (Math.random() * 0.02 + 0.005) * (Math.random() < 0.5 ? -1 : 1)
}));

const rockets = new Array();
const sparks = new Array();
const confetti = new Array();

function launchConfettiCannon() {
  for (let side = 0; side <= 1; side++) {
    const originX = side === 0 ? innerWidth * 0.12 : innerWidth * 0.88;
    const originY = innerHeight * 0.92;
    for (let i = 0; i < 95; i++) {
      const spread = side === 0
        ? -Math.PI / 3 + (Math.random() - 0.5) * 0.65
        : (-2 * Math.PI) / 3 + (Math.random() - 0.5) * 0.65;
      const speed = Math.random() * 14 + 9;
      confetti.push({
        x: originX, y: originY,
        vx: Math.cos(spread) * speed, vy: Math.sin(spread) * speed,
        w: Math.random() * 9 + 5, h: Math.random() * 5 + 3,
        rot: Math.random() * Math.PI * 2, vRot: (Math.random() - 0.5) * 0.25,
        color: palette[Math.floor(Math.random() * palette.length)]
      });
    }
  }
}

function spawnFirework(burstNow = false) {
  const x = Math.random() * innerWidth * 0.8 + innerWidth * 0.1;
  const targetY = Math.random() * innerHeight * 0.45 + innerHeight * 0.1;
  const color = palette[Math.floor(Math.random() * palette.length)];
  if (burstNow) explode(x, targetY, color);
  else rockets.push({ x, y: innerHeight + 10, targetY, vy: -(Math.random() * 4 + 7), color });
}

function explode(x, y, color) {
  playFireworkBoom();
  for (let i = 0; i < 55; i++) {
    const angle = (Math.PI * 2 * i) / 55 + (Math.random() - 0.5) * 0.2;
    const speed = Math.random() * 4.5 + 1.5;
    sparks.push({
      x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
      alpha: 1, decay: Math.random() * 0.018 + 0.012, color
    });
  }
}

let lastLaunch = 0;
function loop(now) {
  ctx.fillStyle = "rgba(7, 8, 20, 0.24)";
  ctx.fillRect(0, 0, innerWidth, innerHeight);
  for (const st of stars) {
    st.a += st.da;
    if (st.a <= 0.1 || st.a >= 1) st.da *= -1;
    ctx.fillStyle = `rgba(255,255,255,${st.a.toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
    ctx.fill();
  }
  if (now - lastLaunch > (isMidnight ? 350 : 1200)) {
    spawnFirework(false);
    lastLaunch = now;
  }
  for (let i = rockets.length - 1; i >= 0; i--) {
    const r = rockets[i];
    r.y += r.vy;
    r.vy *= 0.985;
    ctx.fillStyle = r.color;
    ctx.beginPath();
    ctx.arc(r.x, r.y, 2.5, 0, Math.PI * 2);
    ctx.fill();
    if (r.y <= r.targetY || r.vy > -1.5) {
      explode(r.x, r.y, r.color);
      rockets.splice(i, 1);
    }
  }
  for (let i = sparks.length - 1; i >= 0; i--) {
    const p = sparks[i];
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.07;
    p.vx *= 0.98;
    p.alpha -= p.decay;
    if (p.alpha <= 0) { sparks.splice(i, 1); continue; }
    ctx.globalAlpha = Math.max(p.alpha, 0);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
  for (let i = confetti.length - 1; i >= 0; i--) {
    const c = confetti[i];
    c.x += c.vx;
    c.y += c.vy;
    c.vy += 0.24;
    c.vx *= 0.985;
    c.rot += c.vRot;
    if (c.y > innerHeight + 20) { confetti.splice(i, 1); continue; }
    ctx.save();
    ctx.translate(c.x, c.y);
    ctx.rotate(c.rot);
    ctx.fillStyle = c.color;
    ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
    ctx.restore();
  }
  ctx.globalAlpha = 1;
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
