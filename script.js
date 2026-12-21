/* =========================================
   Mahi Birthday Website — Interactive Script
   ========================================= */

// 1. Starry Night Background Canvas
const starCanvas = document.getElementById('starCanvas');
const starCtx = starCanvas.getContext('2d');
let stars = [];

function resizeCanvases() {
  starCanvas.width = window.innerWidth;
  starCanvas.height = window.innerHeight;
  confettiCanvas.width = window.innerWidth;
  confettiCanvas.height = window.innerHeight;
  initStars();
}

function initStars() {
  const count = Math.min(180, Math.floor((window.innerWidth * window.innerHeight) / 9000));
  stars = Array.from({ length: count }, () => ({
    x: Math.random() * starCanvas.width,
    y: Math.random() * starCanvas.height,
    r: Math.random() * 1.6 + 0.4,
    alpha: Math.random(),
    speed: Math.random() * 0.015 + 0.004,
    hue: Math.random() > 0.7 ? '232, 180, 184' : '255, 248, 240'
  }));
}

function animateStars() {
  starCtx.clearRect(0, 0, starCanvas.width, starCanvas.height);
  for (const s of stars) {
    s.alpha += s.speed;
    if (s.alpha >= 1 || s.alpha <= 0.15) s.speed *= -1;
    starCtx.beginPath();
    starCtx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    starCtx.fillStyle = `rgba(${s.hue}, ${s.alpha.toFixed(2)})`;
    starCtx.fill();
  }
  requestAnimationFrame(animateStars);
}

// 2. Confetti Celebration Canvas
const confettiCanvas = document.getElementById('confettiCanvas');
const confettiCtx = confettiCanvas.getContext('2d');
let confettiPieces = [];
let confettiRunning = false;

function launchConfetti(count = 130) {
  const colors = ['#e8b4b8', '#f7d6d8', '#f5e6d3', '#ffd166', '#d8a7ca', '#ffffff'];
  for (let i = 0; i < count; i++) {
    confettiPieces.push({
      x: Math.random() * confettiCanvas.width,
      y: -20 - Math.random() * 180,
      w: Math.random() * 8 + 5,
      h: Math.random() * 5 + 3,
      color: colors[Math.floor(Math.random() * colors.length)],
      vx: (Math.random() - 0.5) * 3,
      vy: Math.random() * 3 + 2.2,
      rot: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.16,
      alpha: 1
    });
  }
  if (!confettiRunning) {
    confettiRunning = true;
    animateConfetti();
  }
}

function animateConfetti() {
  confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
  confettiPieces = confettiPieces.filter((p) => p.y < confettiCanvas.height + 30 && p.alpha > 0.05);

  for (const p of confettiPieces) {
    p.x += p.vx;
    p.y += p.vy;
    p.rot += p.vRot;
    if (p.y > confettiCanvas.height * 0.78) p.alpha -= 0.02;

    confettiCtx.save();
    confettiCtx.translate(p.x, p.y);
    confettiCtx.rotate(p.rot);
    confettiCtx.globalAlpha = Math.max(0, p.alpha);
    confettiCtx.fillStyle = p.color;
    confettiCtx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
    confettiCtx.restore();
  }

  if (confettiPieces.length > 0) {
    requestAnimationFrame(animateConfetti);
  } else {
    confettiRunning = false;
  }
}

// 3. Gentle Web Audio API Music-Box Melody (Happy Birthday)
const musicBtn = document.getElementById('musicBtn');
const musicText = document.getElementById('musicText');
let audioCtx = null;
let isPlaying = false;
let melodyTimer = null;

const notes = {
  C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23,
  G4: 392.00, A4: 440.00, Bb4: 466.16, C5: 523.25
};

const birthdayMelody = [
  ['C4', 0.4], ['C4', 0.25], ['D4', 0.6], ['C4', 0.6], ['F4', 0.6], ['E4', 1.1],
  ['C4', 0.4], ['C4', 0.25], ['D4', 0.6], ['C4', 0.6], ['G4', 0.6], ['F4', 1.1],
  ['C4', 0.4], ['C4', 0.25], ['C5', 0.6], ['A4', 0.6], ['F4', 0.6], ['E4', 0.6], ['D4', 1.0],
  ['Bb4', 0.4], ['Bb4', 0.25], ['A4', 0.6], ['F4', 0.6], ['G4', 0.6], ['F4', 1.3]
];

function playMusicBoxNote(freq, startTime, duration) {
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(freq, startTime);

  gain.gain.setValueAtTime(0.001, startTime);
  gain.gain.exponentialRampToValueAtTime(0.11, startTime + 0.03);
  gain.gain.exponentialRampToValueAtTime(0.0008, startTime + duration);

  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start(startTime);
  osc.stop(startTime + duration + 0.05);
}

function scheduleMelodyLoop() {
  if (!isPlaying) return;
  let offset = audioCtx.currentTime + 0.05;
  let totalDuration = 0;

  for (const [note, dur] of birthdayMelody) {
    playMusicBoxNote(notes[note], offset, dur);
    offset += dur;
    totalDuration += dur;
  }

  melodyTimer = setTimeout(scheduleMelodyLoop, (totalDuration + 0.8) * 1000);
}

musicBtn.addEventListener('click', () => {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }

  isPlaying = !isPlaying;
  if (isPlaying) {
    musicBtn.classList.add('playing');
    musicText.textContent = 'Pause Melody';
    scheduleMelodyLoop();
  } else {
    musicBtn.classList.remove('playing');
    musicText.textContent = 'Play Melody';
    clearTimeout(melodyTimer);
  }
});

// 4. Interactive Birthday Cake & Candles
const candles = document.querySelectorAll('.candle');
const cakeEl = document.getElementById('cake');
const blowBtn = document.getElementById('blowBtn');
const relightBtn = document.getElementById('relightBtn');
const wishMessage = document.getElementById('wishMessage');

function blowOutCandles() {
  let anyLit = false;
  candles.forEach((c) => {
    if (c.dataset.lit === 'true') {
      anyLit = true;
      c.dataset.lit = 'false';
      c.classList.remove('smoking');
      void c.offsetWidth;
      c.classList.add('smoking');
    }
  });

  if (anyLit) {
    wishMessage.textContent = '✨ May every quiet wish in your heart come true, Mahi! ✨';
    blowBtn.classList.add('hidden');
    relightBtn.classList.remove('hidden');
    launchConfetti(140);
  }
}

function relightCandles() {
  candles.forEach((c) => {
    c.dataset.lit = 'true';
    c.classList.remove('smoking');
  });
  wishMessage.textContent = '';
  relightBtn.classList.add('hidden');
  blowBtn.classList.remove('hidden');
}

blowBtn.addEventListener('click', blowOutCandles);
cakeEl.addEventListener('click', blowOutCandles);
relightBtn.addEventListener('click', relightCandles);

// 5. 3D Flip Cards
const flipCards = document.querySelectorAll('.flip-card');
flipCards.forEach((card) => {
  card.addEventListener('click', () => card.classList.toggle('flipped'));
  card.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      card.classList.toggle('flipped');
    }
  });
});

// 6. Wax-Sealed Letter
const envelope = document.getElementById('envelope');
const waxSeal = document.getElementById('waxSeal');
const letterPaper = document.getElementById('letterPaper');
const closeLetterBtn = document.getElementById('closeLetterBtn');

waxSeal.addEventListener('click', () => {
  envelope.classList.add('hidden');
  letterPaper.classList.remove('hidden');
  launchConfetti(55);
});

closeLetterBtn.addEventListener('click', () => {
  letterPaper.classList.add('hidden');
  envelope.classList.remove('hidden');
});

// 7. Sky Lantern Finale
const lanternBtn = document.getElementById('lanternBtn');
const lanternContainer = document.getElementById('lanternContainer');
const lanternCounter = document.getElementById('lanternCounter');
let lanternCount = 0;

function spawnLantern() {
  const lantern = document.createElement('div');
  lantern.className = 'sky-lantern';
  const leftPos = 8 + Math.random() * 84;
  const duration = 9 + Math.random() * 6;
  const drift = (Math.random() - 0.5) * 120;

  lantern.style.left = `${leftPos}%`;
  lantern.style.setProperty('--dur', `${duration}s`);
  lantern.style.setProperty('--drift', `${drift}px`);

  lanternContainer.appendChild(lantern);
  setTimeout(() => lantern.remove(), duration * 1000 + 200);
}

lanternBtn.addEventListener('click', () => {
  const batch = 7;
  for (let i = 0; i < batch; i++) {
    setTimeout(spawnLantern, i * 260);
  }
  lanternCount += batch;
  lanternCounter.textContent = `Lanterns released: ${lanternCount}`;
});

// Initialize
window.addEventListener('resize', resizeCanvases);
resizeCanvases();
animateStars();
