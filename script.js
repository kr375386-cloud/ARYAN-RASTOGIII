const screens = [...document.querySelectorAll(".screen")];
let audioContext;
let melodyTimer = null;
let isMusicPlaying = false;
let treeAnimationFrame = null;

const melody = [
  [261.63, 360], [261.63, 180], [293.66, 540], [261.63, 540], [349.23, 540], [329.63, 900],
  [261.63, 360], [261.63, 180], [293.66, 540], [261.63, 540], [392.00, 540], [349.23, 900],
  [261.63, 360], [261.63, 180], [523.25, 540], [440.00, 540], [349.23, 540], [329.63, 540], [293.66, 900],
  [466.16, 360], [466.16, 180], [440.00, 540], [349.23, 540], [392.00, 540], [349.23, 1080]
];

function playTone(frequency, duration) {
  const now = audioContext.currentTime;
  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();
  oscillator.type = "triangle";
  oscillator.frequency.value = frequency;
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.045, now + 0.025);
  gain.gain.setValueAtTime(0.045, now + duration * 0.72);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  oscillator.connect(gain);
  gain.connect(audioContext.destination);
  oscillator.start(now);
  oscillator.stop(now + duration);
}

function playNextNote(index = 0) {
  if (!isMusicPlaying) return;
  const [frequency, duration] = melody[index];
  playTone(frequency, duration / 1000);
  melodyTimer = setTimeout(() => {
    playNextNote((index + 1) % melody.length);
  }, duration);
}

async function startMusic() {
  if (isMusicPlaying) return;
  if (!audioContext) {
    audioContext = new (window.AudioContext || window.webkitAudioContext)();
  }
  await audioContext.resume();
  isMusicPlaying = true;
  playNextNote();
}

document.addEventListener("pointerdown", startMusic, { once: true });
document.addEventListener("keydown", startMusic, { once: true });

document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible" && isMusicPlaying && audioContext.state === "suspended") {
    audioContext.resume();
  }
});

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
  const branches = [];

  function branch(x, y, length, angle, depth, startAt = 0) {
    if (depth === 0) return;
    const x2 = x + Math.cos(angle) * length;
    const y2 = y + Math.sin(angle) * length;
    const index = branches.length;
    branches.push({
      x,
      y,
      x2,
      y2,
      depth,
      startAt,
      flower: depth <= 2 && (index + depth) % 5 === 0
    });
    const childStart = startAt + 155;
    branch(x2, y2, length * 0.72, angle - 0.48, depth - 1, childStart);
    branch(x2, y2, length * 0.72, angle + 0.48, depth - 1, childStart);
  }

  branch(width / 2, height * 0.92, Math.min(width * 0.14, 110), -Math.PI / 2, 8);
  if (treeAnimationFrame !== null) cancelAnimationFrame(treeAnimationFrame);

  const startedAt = performance.now();
  const branchDuration = 280;
  const finishAt = Math.max(...branches.map(({ startAt }) => startAt + branchDuration));

  function animateTree(now) {
    ctx.clearRect(0, 0, width, height);
    for (const segment of branches) {
      const progress = Math.max(0, Math.min(1, (now - startedAt - segment.startAt) / branchDuration));
      if (progress === 0) continue;

      const eased = 1 - (1 - progress) ** 2;
      ctx.beginPath();
      ctx.moveTo(segment.x, segment.y);
      ctx.lineTo(
        segment.x + (segment.x2 - segment.x) * eased,
        segment.y + (segment.y2 - segment.y) * eased
      );
      ctx.strokeStyle = "rgba(255, 180, 210, .8)";
      ctx.lineWidth = 1 + segment.depth * 0.35;
      ctx.shadowColor = "rgba(255, 100, 170, .65)";
      ctx.shadowBlur = 8;
      ctx.stroke();
      ctx.shadowBlur = 0;

      if (segment.depth <= 2 && progress > 0.8) {
        const bloomScale = Math.min(1, (progress - 0.8) * 5);
        ctx.save();
        ctx.translate(segment.x2, segment.y2);
        ctx.scale(bloomScale, bloomScale);
        ctx.globalAlpha = bloomScale;

        if (segment.flower) {
          ctx.shadowColor = "rgba(255, 115, 180, .9)";
          ctx.shadowBlur = 10;
          ctx.fillStyle = ["#ff70a8", "#ffb3cf", "#e7a6ff"][segment.depth % 3];
          for (let petal = 0; petal < 5; petal++) {
            const angle = (petal * Math.PI * 2) / 5;
            ctx.beginPath();
            ctx.arc(Math.cos(angle) * 4, Math.sin(angle) * 4, 3.2, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.shadowBlur = 0;
          ctx.fillStyle = "#ffe49a";
          ctx.beginPath();
          ctx.arc(0, 0, 2.6, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = "#ffb3cf";
          ctx.beginPath();
          ctx.arc(0, 0, 2, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();
      }
    }

    if (now - startedAt < finishAt) {
      treeAnimationFrame = requestAnimationFrame(animateTree);
    } else {
      treeAnimationFrame = null;
    }
  }

  treeAnimationFrame = requestAnimationFrame(animateTree);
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
