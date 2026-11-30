const screens = [...document.querySelectorAll(".screen")];
let audioContext;
let melodyTimer;
let isMusicPlaying = false;

const melody = [
  261.63, 261.63, 293.66, 261.63, 349.23, 329.63,
  261.63, 261.63, 293.66, 261.63, 392.00, 349.23,
  261.63, 261.63, 523.25, 440.00, 349.23, 329.63, 293.66,
  466.16, 466.16, 440.00, 349.23, 392.00, 349.23
];
let melodyIndex = 0;

function playTone(frequency) {
  if (!audioContext) return;

  const now = audioContext.currentTime;
  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();
  oscillator.type = "sine";
  oscillator.frequency.value = frequency;
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.08, now + 0.03);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.55);
  oscillator.connect(gain);
  gain.connect(audioContext.destination);
  oscillator.start(now);
  oscillator.stop(now + 0.58);
}

function startMusic() {
  if (!audioContext) {
    audioContext = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (audioContext.state === "suspended") audioContext.resume();
  if (melodyTimer) return;

  isMusicPlaying = true;
  playTone(melody[melodyIndex]);
  melodyIndex = (melodyIndex + 1) % melody.length;
  melodyTimer = setInterval(() => {
    playTone(melody[melodyIndex]);
    melodyIndex = (melodyIndex + 1) % melody.length;
  }, 650);
}

document.addEventListener("pointerdown", startMusic, { once: true });
document.addEventListener("keydown", startMusic, { once: true });

function showScreen(id) {
  const current = document.querySelector(".screen.active");
  if (current) current.classList.remove("active");

  const next = document.getElementById(id);
  if (!next) return;
  next.classList.add("active");

  if (id === "treeScreen") startTreeStory();
  if (id === "finalScreen") createConfetti();
}

document.querySelectorAll("[data-next]").forEach((button) => {
  button.addEventListener("click", () => showScreen(button.dataset.next));
});

function startTreeStory() {
  drawTree();
  const lines = [...document.querySelectorAll("#messageLines p")];
  const container = document.getElementById("messageLines");
  const nextButton = document.querySelector("#treeScreen .secondary-button");
  container.style.display = "block";
  lines.forEach((line) => line.classList.remove("show"));
  nextButton.classList.remove("visible");

  lines.forEach((line, index) => {
    setTimeout(() => line.classList.add("show"), 800 + index * 900);
  });
  setTimeout(() => nextButton.classList.add("visible"), 3700);
}

function drawTree() {
  const canvas = document.getElementById("treeCanvas");
  const ctx = canvas.getContext("2d");
  const dpr = window.devicePixelRatio || 1;
  canvas.width = canvas.clientWidth * dpr;
  canvas.height = canvas.clientHeight * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight);

  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  ctx.strokeStyle = "rgba(255, 180, 210, .75)";
  ctx.lineWidth = 3;

  function branch(x, y, length, angle, depth) {
    if (depth === 0) return;
    const x2 = x + Math.cos(angle) * length;
    const y2 = y + Math.sin(angle) * length;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    branch(x2, y2, length * 0.72, angle - 0.48, depth - 1);
    branch(x2, y2, length * 0.72, angle + 0.48, depth - 1);

    if (depth <= 2) {
      ctx.fillStyle = ["#ff70a8", "#d95cff", "#ffb3cf"][depth % 3];
      ctx.beginPath();
      ctx.arc(x2, y2, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  branch(width / 2, height * 0.92, Math.min(width * 0.14, 110), -Math.PI / 2, 8);
}

const pokeball = document.getElementById("pokeball");
pokeball.addEventListener("click", () => {
  pokeball.classList.add("open");
  document.querySelector(".pokemon-intro").classList.add("hide");
  setTimeout(() => document.getElementById("photoReveal").classList.add("show"), 500);
});

function createConfetti() {
  const confetti = document.getElementById("confetti");
  confetti.innerHTML = "";
  for (let i = 0; i < 55; i++) {
    const piece = document.createElement("span");
    piece.style.left = `${Math.random() * 100}%`;
    piece.style.animationDelay = `${Math.random() * 3}s`;
    piece.style.animationDuration = `${3 + Math.random() * 4}s`;
    piece.style.background = ["#ff70a8", "#d95cff", "#ffd166", "#ffffff"][i % 4];
    confetti.appendChild(piece);
  }
}

window.addEventListener("resize", () => {
  if (document.getElementById("treeScreen").classList.contains("active")) drawTree();
});
