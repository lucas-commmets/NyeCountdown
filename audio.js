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

function playCountdownBeep(secLeft) {
  if (!audioCtx || audioCtx.state !== "running") return;
  const now = audioCtx.currentTime;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(secLeft <= 3 ? 1046.5 : 880, now);
  gain.gain.setValueAtTime(0.28, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
  osc.connect(gain).connect(audioCtx.destination);
  osc.start(now);
  osc.stop(now + 0.15);
}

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
    burstData[i] = (Math.random() * 2 - 1) * Math.exp(-t * 8.5) * (0.75 + 0.25 * Math.sin(t * 140));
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
