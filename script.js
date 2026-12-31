// Fallback data used if index.html is opened directly via file:// without a local server.
// On GitHub Pages (or any web server), data.json is loaded dynamically and overrides this.
const DEFAULT_DATA = {
  year: "2027",
  recipientName: "My wifeyy",
  senderName: "Farhan Islam Tasin",
  intro: {
    badge: "New Year's Eve Keepsake",
    title: "Happy New Year",
    subtitle: "A quiet little pearl of memories, tucked away just for you.",
    buttonText: "Open Keepsake"
  },
  hero: {
    greeting: "To my favorite person,",
    headline: "Happy New Year 2027",
    subtext:
      "Here is to another year of quiet mornings, late-night laughter, and every small moment that makes life feel like home."
  },
  oysterQuotes: [
    "You are the rarest pearl in my whole world.",
    "Every ordinary day feels brighter with you in it.",
    "2027 is going to be our best chapter yet.",
    "Thank you for being my peace and my favorite adventure.",
    "No matter how fast time moves, I am always yours."
  ],
  letter: {
    title: "A Note for Midnight",
    paragraphs: [
      "❤️ Happy New Year, My Love! ❤️",
      "As we welcome another beautiful year, I just want to remind you how blessed I am to have you as my wife. You are my happiness, my strength, and the most precious part of my life. May this new year bring us endless love, happiness, good health, and countless beautiful memories together.",
      "No matter what life brings, I promise to keep loving you, caring for you, and standing beside you. May our love grow stronger with every passing year.",
      "Happy New Year, My Beautiful Wife! ❤️😘 Forever and always, you and me. 💕"
    ],
    closing: "With all my love,"
  },
  polaroids: [
    { image: "1.jpg", caption: "My favorite smile in the world", date: "Spring · 2026" },
    { image: "2.jpg", caption: "Laughing until we couldn't breathe", date: "Summer · 2026" },
    { image: "3.jpg", caption: "Quiet evenings, just us", date: "Autumn · 2026" },
    { image: "4.jpg", caption: "Here is to a million more in 2027", date: "Winter · 2026" }
  ],
  wishes: [
    { title: "Unplanned Adventures", text: "New streets to wander, new sunsets to chase, hand in hand." },
    { title: "Endless Laughter", text: "The kind of inside jokes that still make us smile years from now." },
    { title: "Slow Mornings", text: "Warm coffee, quiet rooms, and nowhere else we need to be." },
    { title: "Growing Together", text: "Standing behind each other's biggest dreams through every season." }
  ],
  footerText: "Crafted with love for New Year 2027"
};

let siteData = DEFAULT_DATA;
let quoteIndex = 0;
let currentLightboxIndex = 0;

// --- Load JSON Data ---
async function loadSiteData() {
  try {
    const response = await fetch("data.json", { cache: "no-store" });
    if (!response.ok) throw new Error("Failed to load data.json");
    siteData = await response.json();
  } catch (err) {
    console.info("Using built-in fallback data (upload to GitHub Pages or run a local server to load data.json dynamically).");
    siteData = DEFAULT_DATA;
  }
  renderSite();
}

// --- Clean Vintage Camera Placeholder SVG if photo file isn't added yet ---
function createPolaroidPlaceholder(filename) {
  const safeName = (filename || "photo.jpg").replace(/[<>&"']/g, "");
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400">
      <rect width="400" height="400" fill="#efe8de"/>
      <rect x="24" y="24" width="352" height="352" fill="none" stroke="#d5c6b3" stroke-width="2" stroke-dasharray="6 6"/>
      <circle cx="200" cy="162" r="44" fill="none" stroke="#b58d52" stroke-width="2.5"/>
      <circle cx="200" cy="162" r="18" fill="none" stroke="#b58d52" stroke-width="2"/>
      <rect x="148" y="128" width="104" height="68" rx="8" fill="none" stroke="#8c6f63" stroke-width="2.5"/>
      <text x="200" y="246" font-family="Georgia, serif" font-size="20" fill="#211a1d" text-anchor="middle">Add "${safeName}"</text>
      <text x="200" y="274" font-family="sans-serif" font-size="13" fill="#6b5d62" text-anchor="middle">Place image in the same folder as index.html</text>
    </svg>
  `.trim();
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

// --- Render Content ---
function renderSite() {
  const year = siteData.year || "2027";
  document.title = `Happy New Year ${year}`;

  // Intro
  setText("intro-badge", siteData.intro?.badge);
  setText("intro-year", year);
  setText("intro-subtitle", siteData.intro?.subtitle);
  setText("open-btn-text", siteData.intro?.buttonText);

  // Hero
  setText("hero-year-tag", year);
  setText("hero-greeting", siteData.hero?.greeting);
  setText("hero-recipient", siteData.recipientName);
  setText("hero-headline", siteData.hero?.headline);
  setText("hero-subtext", siteData.hero?.subtext);

  // Letter
  setText("letter-title", siteData.letter?.title);
  setText("letter-closing", siteData.letter?.closing);
  setText("letter-sender", siteData.senderName);

  const letterBody = document.getElementById("letter-body");
  if (letterBody && Array.isArray(siteData.letter?.paragraphs)) {
    letterBody.innerHTML = "";
    siteData.letter.paragraphs.forEach((pText) => {
      const p = document.createElement("p");
      p.textContent = pText;
      letterBody.appendChild(p);
    });
  }

  // Wishes (Editorial Numbered List)
  setText("wishes-year", year);
  const wishesGrid = document.getElementById("wishes-grid");
  if (wishesGrid && Array.isArray(siteData.wishes)) {
    wishesGrid.innerHTML = "";
    siteData.wishes.forEach((wish, i) => {
      const row = document.createElement("div");
      row.className = "wish-row";

      const num = document.createElement("span");
      num.className = "wish-num";
      num.textContent = String(i + 1).padStart(2, "0");

      const content = document.createElement("div");
      const title = document.createElement("h3");
      title.className = "wish-title";
      title.textContent = wish.title || "";

      const text = document.createElement("p");
      text.className = "wish-text";
      text.textContent = wish.text || "";

      content.appendChild(title);
      content.appendChild(text);
      row.appendChild(num);
      row.appendChild(content);
      wishesGrid.appendChild(row);
    });
  }

  // Polaroids
  renderPolaroids();

  // Footer
  setText("footer-text", siteData.footerText);
}

function renderPolaroids() {
  const grid = document.getElementById("polaroid-grid");
  if (!grid) return;
  grid.innerHTML = "";

  const photos = Array.isArray(siteData.polaroids) ? siteData.polaroids : [];
  photos.forEach((item, index) => {
    const card = document.createElement("article");
    card.className = "polaroid-card";
    const tilt = (index % 2 === 0 ? -1 : 1) * (1.5 + (index % 3) * 1.1);
    card.style.setProperty("--tilt", `${tilt}deg`);

    const wrap = document.createElement("div");
    wrap.className = "polaroid-photo-wrap";

    const img = document.createElement("img");
    img.src = item.image;
    img.alt = item.caption || "Our memory";
    img.loading = "lazy";
    img.onerror = () => {
      img.onerror = null;
      img.src = createPolaroidPlaceholder(item.image);
    };

    wrap.appendChild(img);

    const cap = document.createElement("p");
    cap.className = "polaroid-caption";
    cap.textContent = item.caption || "";

    const date = document.createElement("span");
    date.className = "polaroid-date";
    date.textContent = item.date || "";

    card.appendChild(wrap);
    card.appendChild(cap);
    card.appendChild(date);

    card.addEventListener("click", () => openLightbox(index));
    grid.appendChild(card);
  });
}

function setText(id, value) {
  const el = document.getElementById(id);
  if (el && value !== undefined) {
    el.textContent = value;
  }
}

// --- Lightbox ---
function openLightbox(index) {
  const photos = siteData.polaroids || [];
  if (!photos.length) return;
  currentLightboxIndex = (index + photos.length) % photos.length;
  const item = photos[currentLightboxIndex];

  const lightbox = document.getElementById("lightbox");
  const img = document.getElementById("lightbox-img");
  img.onerror = () => {
    img.onerror = null;
    img.src = createPolaroidPlaceholder(item.image);
  };
  img.src = item.image;
  img.alt = item.caption || "Memory";

  setText("lightbox-caption", item.caption || "");
  setText("lightbox-date", item.date || "");
  lightbox.classList.remove("hidden");
}

function closeLightbox() {
  document.getElementById("lightbox").classList.add("hidden");
}

// --- Web Audio Gentle Music Box ---
let audioCtx = null;
let musicPlaying = false;
let musicTimer = null;

const MELODY_NOTES = [
  392.0, 523.25, 523.25, 659.25, 587.33, 523.25, 587.33, 659.25,
  523.25, 523.25, 659.25, 783.99, 880.0,
  880.0, 783.99, 659.25, 659.25, 523.25, 587.33, 523.25, 587.33, 659.25,
  523.25, 440.0, 440.0, 392.0, 523.25
];
let noteStep = 0;

function playChimeNote(freq) {
  if (!audioCtx) return;
  const now = audioCtx.currentTime;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(freq, now);

  gain.gain.setValueAtTime(0.001, now);
  gain.gain.exponentialRampToValueAtTime(0.065, now + 0.04);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.9);

  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start(now);
  osc.stop(now + 0.95);
}

function startMusic() {
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === "suspended") {
    audioCtx.resume();
  }
  if (musicPlaying) return;
  musicPlaying = true;
  updateMusicButton();

  musicTimer = setInterval(() => {
    playChimeNote(MELODY_NOTES[noteStep % MELODY_NOTES.length]);
    noteStep++;
  }, 540);
}

function stopMusic() {
  musicPlaying = false;
  clearInterval(musicTimer);
  musicTimer = null;
  updateMusicButton();
}

function updateMusicButton() {
  const btn = document.getElementById("music-toggle");
  if (!btn) return;
  const icon = btn.querySelector(".music-icon");
  const label = btn.querySelector(".music-label");
  btn.classList.toggle("playing", musicPlaying);
  if (icon) {
    icon.className = musicPlaying
      ? "fa-solid fa-pause music-icon"
      : "fa-solid fa-play music-icon";
  }
  if (label) {
    label.textContent = musicPlaying ? "Pause" : "Play";
  }
}

// --- Canvas Stars & Champagne Fireworks Engine ---
const canvas = document.getElementById("fx-canvas");
const ctx = canvas.getContext("2d");
let stars = [];
let particles = [];

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  stars = Array.from({ length: 95 }, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    r: Math.random() * 1.4 + 0.3,
    alpha: Math.random(),
    speed: Math.random() * 0.015 + 0.004
  }));
}

function spawnFirework(x, y, count = 56) {
  const palette = ["#f4dfb9", "#e6c999", "#ffffff", "#e5c1bd", "#d4af77"];
  const cx = x ?? Math.random() * canvas.width * 0.7 + canvas.width * 0.15;
  const cy = y ?? Math.random() * canvas.height * 0.42 + canvas.height * 0.12;

  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + Math.random() * 0.2;
    const velocity = Math.random() * 4.2 + 1.4;
    particles.push({
      x: cx,
      y: cy,
      vx: Math.cos(angle) * velocity,
      vy: Math.sin(angle) * velocity,
      alpha: 1,
      decay: Math.random() * 0.012 + 0.01,
      color: palette[Math.floor(Math.random() * palette.length)],
      size: Math.random() * 1.9 + 0.9
    });
  }
}

function animateCanvas() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Subtle starlight
  stars.forEach((s) => {
    s.alpha += s.speed;
    if (s.alpha > 0.9 || s.alpha < 0.15) s.speed *= -1;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(250, 246, 240, ${s.alpha})`;
    ctx.fill();
  });

  // Champagne firework sparks
  particles = particles.filter((p) => p.alpha > 0.02);
  particles.forEach((p) => {
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.038;
    p.vx *= 0.986;
    p.alpha -= p.decay;

    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fillStyle = p.color;
    ctx.globalAlpha = Math.max(p.alpha, 0);
    ctx.fill();
  });
  ctx.globalAlpha = 1;

  requestAnimationFrame(animateCanvas);
}

// --- Scroll Reveal ---
function setupRevealObserver() {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
        }
      });
    },
    { threshold: 0.05, rootMargin: "0px 0px -10px 0px" }
  );
  document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));
}

// --- Open Intro Experience ---
function openExperience() {
  const intro = document.getElementById("intro-screen");
  const oyster = document.getElementById("intro-oyster-wrap");
  const main = document.getElementById("main-content");

  oyster.classList.add("opening");
  startMusic();

  spawnFirework(window.innerWidth * 0.3, window.innerHeight * 0.28, 60);
  spawnFirework(window.innerWidth * 0.7, window.innerHeight * 0.25, 60);
  setTimeout(() => spawnFirework(window.innerWidth * 0.5, window.innerHeight * 0.2, 72), 260);

  setTimeout(() => {
    intro.classList.add("opened");
    main.classList.remove("hidden");
    setupRevealObserver();
  }, 480);
}

// --- Event Listeners ---
document.addEventListener("DOMContentLoaded", () => {
  resizeCanvas();
  animateCanvas();
  loadSiteData();

  window.addEventListener("resize", resizeCanvas);

  // Try starting music automatically; if browser blocks autoplay until first gesture,
  // it starts immediately on the first tap/click (including "Open Keepsake").
  try {
    startMusic();
  } catch (e) {}
  const unlockAudio = (e) => {
    if (e.target && e.target.closest && e.target.closest("#music-toggle")) {
      window.removeEventListener("pointerdown", unlockAudio);
      return;
    }
    if (!musicPlaying) {
      startMusic();
    } else if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume();
    }
    window.removeEventListener("pointerdown", unlockAudio);
  };
  window.addEventListener("pointerdown", unlockAudio, { once: true });

  // Intro triggers
  document.getElementById("open-btn").addEventListener("click", openExperience);
  const oysterStage = document.getElementById("intro-oyster-wrap");
  oysterStage.addEventListener("click", openExperience);
  oysterStage.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      openExperience();
    }
  });

  // Music toggle
  document.getElementById("music-toggle").addEventListener("click", () => {
    if (musicPlaying) stopMusic();
    else startMusic();
  });

  // Pearl quote cycler
  document.getElementById("mascot-btn").addEventListener("click", () => {
    const quotes = siteData.oysterQuotes || DEFAULT_DATA.oysterQuotes;
    quoteIndex = (quoteIndex + 1) % quotes.length;
    const bubble = document.getElementById("quote-bubble");
    bubble.textContent = `"${quotes[quoteIndex]}"`;
    bubble.classList.remove("pop");
    void bubble.offsetWidth;
    bubble.classList.add("pop");
  });

  // Firework button
  document.getElementById("firework-btn").addEventListener("click", () => {
    spawnFirework();
    setTimeout(() => spawnFirework(), 240);
  });

  // Shuffle polaroids
  document.getElementById("shuffle-btn").addEventListener("click", () => {
    if (Array.isArray(siteData.polaroids)) {
      siteData.polaroids.sort(() => Math.random() - 0.5);
      renderPolaroids();
    }
  });

  // Celebrate button
  document.getElementById("love-burst-btn").addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    setTimeout(() => {
      for (let i = 0; i < 4; i++) {
        setTimeout(() => spawnFirework(), i * 220);
      }
    }, 450);
  });

  // Lightbox controls
  document.getElementById("lightbox-close").addEventListener("click", closeLightbox);
  document.getElementById("lightbox-prev").addEventListener("click", () => openLightbox(currentLightboxIndex - 1));
  document.getElementById("lightbox-next").addEventListener("click", () => openLightbox(currentLightboxIndex + 1));
  document.getElementById("lightbox").addEventListener("click", (e) => {
    if (e.target.id === "lightbox") closeLightbox();
  });
  document.addEventListener("keydown", (e) => {
    const lb = document.getElementById("lightbox");
    if (lb.classList.contains("hidden")) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowLeft") openLightbox(currentLightboxIndex - 1);
    if (e.key === "ArrowRight") openLightbox(currentLightboxIndex + 1);
  });
});
