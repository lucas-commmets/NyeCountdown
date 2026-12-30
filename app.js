if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("./sw.js").catch(() => {});
}

let audioCtx = null;
let wakeLock = null;
const soundBtn = document.getElementById("soundBtn");

async function keepAwake() {
  try {
    if ("wakeLock" in navigator && !wakeLock) {
      wakeLock = await navigator.wakeLock.request("screen");
      wakeLock.addEventListener("release", () => { wakeLock = null; });
    }
  } catch (e) {}
}

document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible" && audioCtx) keepAwake();
});

function unlockAudio() {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  if (audioCtx.state === "suspended") audioCtx.resume();
  keepAwake();
  soundBtn.textContent = "🔊 Armed & Awake";
  soundBtn.classList.add("armed");
}
soundBtn.addEventListener("click", unlockAudio);

function playConfettiPop() {
  if (!audioCtx) unlockAudio();
  const now = audioCtx.currentTime;
  const sr = audioCtx.sampleRate;

  const popLen = Math.floor(sr * 0.035);
  const popBuf = audioCtx.createBuffer(1, popLen, sr);
  const popData = popBuf.getChannelData(0);
  for (let i = 0; i < popLen; i++) {
    popData[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / popLen, 4);
  }

  const popFilter = audioCtx.createBiquadFilter();
  popFilter.type = "bandpass";
  popFilter.frequency.setValueAtTime(1400, now);
  popFilter.Q.value = 1.2;

  const pop1 = audioCtx.createBufferSource();
  pop1.buffer = popBuf;
  const pop1Gain = audioCtx.createGain();
  pop1Gain.gain.setValueAtTime(1.6, now);
  pop1.connect(popFilter).connect(pop1Gain).connect(audioCtx.destination);
  pop1.start(now);

  const pop2 = audioCtx.createBufferSource();
  pop2.buffer = popBuf;
  const pop2Gain = audioCtx.createGain();
  pop2Gain.gain.setValueAtTime(1.15, now + 0.11);
  pop2.connect(popFilter).connect(pop2Gain).connect(audioCtx.destination);
  pop2.start(now + 0.11);

  const burstLen = Math.floor(sr * 0.55);
  const burstBuf = audioCtx.createBuffer(1, burstLen, sr);
  const burstData = burstBuf.getChannelData(0);
  for (let i = 0; i < burstLen; i++) {
    const t = i / sr;
    const flutter = 0.75 + 0.25 * Math.sin(t * 140);
    burstData[i] = (Math.random() * 2 - 1) * Math.exp(-t * 8.5) * flutter;
  }
  const burstSrc = audioCtx.createBufferSource();
  burstSrc.buffer = burstBuf;

  const highpass = audioCtx.createBiquadFilter();
  highpass.type = "highpass";
  highpass.frequency.setValueAtTime(2200, now);

  const burstGain = audioCtx.createGain();
  burstGain.gain.setValueAtTime(1.1, now + 0.008);
  burstSrc.connect(highpass).connect(burstGain).connect(audioCtx.destination);
  burstSrc.start(now + 0.008);
}

function playFireworkBoom() {
  if (!audioCtx || audioCtx.state !== "running") return;
  const now = audioCtx.currentTime;
  const sr = audioCtx.sampleRate;
  const len = Math.floor(sr * 0.35);
  const buf = audioCtx.createBuffer(1, len, sr);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) {
    data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (sr * 0.08));
  }
  const src = audioCtx.createBufferSource();
  src.buffer = buf;

  const lp = audioCtx.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.setValueAtTime(420, now);

  const gain = audioCtx.createGain();
  gain.gain.setValueAtTime(0.22, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

  src.connect(lp).connect(gain).connect(audioCtx.destination);
  src.start(now);
}

let target = new Date("2027-01-01T00:00:00+11:00").getTime();
let isMidnight = false;
const els = {
  days: document.getElementById("days"),
  hours: document.getElementById("hours"),
  minutes: document.getElementById("minutes"),
  seconds: document.getElementById("seconds"),
  countdown: document.getElementById("countdown"),
  celebrate: document.getElementById("celebrate"),
  title: document.getElementById("title")
};

document.getElementById("testBtn").addEventListener("click", () => {
  unlockAudio();
  isMidnight = false;
  els.countdown.style.display = "flex";
  els.title.style.display = "block";
  els.celebrate.style.display = "none";
  target = Date.now() + 5000;
});

function triggerMidnight() {
  isMidnight = true;
  els.countdown.style.display = "none";
  els.title.style.display = "none";
  els.celebrate.style.display = "block";
  playConfettiPop();
  launchConfettiCannon();
  for (let i = 0; i < 8; i++) setTimeout(() => spawnFirework(true), i * 180);
}

function updateClock() {
  const diff = target - Date.now();
  if (diff <= 0) {
    if (!isMidnight) triggerMidnight();
    return;
  }
  els.days.textContent = String(Math.floor(diff / 86400000)).padStart(2, "0");
  els.hours.textContent = String(Math.floor((diff / 3600000) % 24)).padStart(2, "0");
  els.minutes.textContent = String(Math.floor((diff / 60000) % 60)).padStart(2, "0");
  els.seconds.textContent = String(Math.floor((diff / 1000) % 60)).padStart(2, "0");
}
updateClock();
setInterval(updateClock, 150);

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
  x: Math.random() * innerWidth,
  y: Math.random() * innerHeight,
  r: Math.random() * 1.6 + 0.4,
  a: Math.random(),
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
  if (burstNow) {
    explode(x, targetY, color);
  } else {
    rockets.push({ x, y: innerHeight + 10, targetY, vy: -(Math.random() * 4 + 7), color });
  }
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
