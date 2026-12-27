// 1. Nama tamu otomatis dari URL (?to=kka)
const params = new URLSearchParams(window.location.search);
const guestParam = params.get("to");
if (guestParam) {
  document.getElementById("guest-name").textContent = guestParam;
  document.getElementById("rsvp-name").value = guestParam;
}

const cover = document.getElementById("cover");
const leftPanel = document.getElementById("left-panel");
const mainContent = document.getElementById("main-content");
const btnOpen = document.getElementById("btn-open");
const btnMusic = document.getElementById("btn-music");
const bgMusic = document.getElementById("bg-music");
let isPlaying = false;
let heroTimer = null;

async function startMusic() {
  if (!bgMusic || isPlaying) return;
  try {
    await bgMusic.play();
    isPlaying = true;
    btnMusic?.classList.add("playing");
  } catch {
    isPlaying = false;
    btnMusic?.classList.remove("playing");
  }
}

function stopMusic() {
  if (!bgMusic) return;
  bgMusic.pause();
  isPlaying = false;
  btnMusic?.classList.remove("playing");
}

function startHeroSlideshow() {
  const slides = document.querySelectorAll(".hero-slide");
  if (slides.length <= 1 || heroTimer) return;
  let idx = 0;
  heroTimer = setInterval(() => {
    slides[idx].classList.remove("active");
    idx = (idx + 1) % slides.length;
    slides[idx].classList.add("active");
  }, 4000);
}

function initScrollReveal() {
  const targets = document.querySelectorAll(".reveal");
  if (!targets.length) return;

  if (!("IntersectionObserver" in window)) {
    targets.forEach((el) => el.classList.add("visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) entry.target.classList.add("visible");
      });
    },
    { threshold: 0.14 }
  );
  targets.forEach((el) => observer.observe(el));
}

if (btnOpen && cover && mainContent) {
  btnOpen.addEventListener("click", (e) => {
    e.preventDefault();

    if (window.innerWidth >= 900 && leftPanel) {
      leftPanel.classList.remove("hidden");
    } else if (leftPanel) {
      leftPanel.classList.add("hidden");
    }

    mainContent.classList.remove("hidden");
    btnMusic?.classList.remove("hidden");
    document.body.classList.remove("no-scroll");

    cover.classList.add("slide-up-out");
    setTimeout(() => {
      cover.classList.add("hidden");
    }, 960);

    startMusic();
    startHeroSlideshow();
    initScrollReveal();
  });
}

btnMusic?.addEventListener("click", () => {
  if (isPlaying) stopMusic();
  else startMusic();
});

// 3. Countdown
const weddingTarget = new Date("2027-01-06T09:00:00+07:00").getTime();
function renderCountdown() {
  const diff = Math.max(0, weddingTarget - Date.now());
  document.getElementById("days").textContent = String(Math.floor(diff / 86400000)).padStart(2, "0");
  document.getElementById("hours").textContent = String(Math.floor((diff / 3600000) % 24)).padStart(2, "0");
  document.getElementById("minutes").textContent = String(Math.floor((diff / 60000) % 60)).padStart(2, "0");
  document.getElementById("seconds").textContent = String(Math.floor((diff / 1000) % 60)).padStart(2, "0");
}
renderCountdown();
setInterval(renderCountdown, 1000);

// Auto-scroll + geser manual untuk mini-gallery di bawah quote
const miniGallery = document.getElementById("mini-gallery");
let miniGalleryTimer = null;
let miniPaused = false;

function autoScrollMiniGallery() {
  if (!miniGallery || miniPaused) return;
  const firstImg = miniGallery.querySelector("img");
  if (!firstImg) return;

  const step = firstImg.offsetWidth + 9; // lebar 1 foto + gap
  const maxScroll = miniGallery.scrollWidth - miniGallery.clientWidth;

  if (miniGallery.scrollLeft >= maxScroll - 5) {
    miniGallery.scrollTo({ left: 0, behavior: "smooth" });
  } else {
    miniGallery.scrollBy({ left: step, behavior: "smooth" });
  }
}

if (miniGallery) {
  miniGalleryTimer = setInterval(autoScrollMiniGallery, 2500); // geser tiap 2,5 detik

  // Berhenti sebentar saat tamu menggeser/menahan dengan jari atau mouse
  ["touchstart", "mousedown", "pointerdown", "mouseenter"].forEach((evt) => {
    miniGallery.addEventListener(evt, () => (miniPaused = true), { passive: true });
  });
  ["touchend", "mouseup", "pointerup", "mouseleave"].forEach((evt) => {
    miniGallery.addEventListener(evt, () => (miniPaused = false), { passive: true });
  });
}

// 4. Salin Rekening
document.querySelectorAll(".btn-copy").forEach((btn) => {
  btn.addEventListener("click", async () => {
    const text = btn.dataset.copy;
    try {
      await navigator.clipboard.writeText(text);
      const original = btn.textContent;
      btn.textContent = "Tersalin!";
      setTimeout(() => (btn.textContent = original), 2000);
    } catch {
      alert("Salin manual: " + text);
    }
  });
});

// 5. RSVP & Ucapan
const rsvpForm = document.getElementById("rsvp-form");
const wishesList = document.getElementById("wishes-list");

rsvpForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const name = document.getElementById("rsvp-name").value.trim();
  const status = document.getElementById("rsvp-status").value;
  const message = document.getElementById("rsvp-message").value.trim();
  if (!name || !message) return;

  const item = document.createElement("div");
  item.className = "wish-item";
  item.innerHTML = `<div class="wish-header"><strong></strong><span class="badge"></span></div><p></p>`;
  item.querySelector("strong").textContent = name;
  item.querySelector(".badge").textContent = status;
  item.querySelector("p").textContent = message;
  wishesList.prepend(item);
  rsvpForm.reset();
});