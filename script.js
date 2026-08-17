const audio = document.getElementById("weddingAudio");
const intro = document.getElementById("intro");
const openInvitation = document.getElementById("openInvitation");
const mainContent = document.getElementById("mainContent");
const musicBtn = document.getElementById("musicBtn");
const pageLoader = document.getElementById("pageLoader");

window.addEventListener("load", () => {
  setTimeout(() => pageLoader.classList.add("done"), 450);
});

function startMusic() {
  audio.volume = 0.55;
  audio.play().then(() => musicBtn.classList.remove("paused")).catch(() => {});
}

let autoScrollStarted = false;
let autoScrollPaused = false;
let autoScrollFrame = null;
let resumeTimeout = null;

function runAutoScroll() {
  if (autoScrollStarted) return;
  autoScrollStarted = true;
  autoScrollPaused = false;

  let lastTime = performance.now();

  function step(now) {
    if (autoScrollPaused) {
      autoScrollFrame = null;
      return;
    }

    const elapsed = Math.min(now - lastTime, 40);
    lastTime = now;

    // حركة مستمرة وناعمة تبدأ فور فتح الدعوة.
    window.scrollBy(0, elapsed * 0.085);

    const atBottom =
      window.innerHeight + window.scrollY >=
      document.documentElement.scrollHeight - 2;

    if (!atBottom) {
      autoScrollFrame = requestAnimationFrame(step);
    } else {
      autoScrollStarted = false;
      autoScrollFrame = null;
    }
  }

  autoScrollFrame = requestAnimationFrame(step);
}

function pauseAutoScroll() {
  if (!autoScrollStarted) return;
  autoScrollPaused = true;
  if (autoScrollFrame) {
    cancelAnimationFrame(autoScrollFrame);
    autoScrollFrame = null;
  }
}

function resumeAutoScroll() {
  if (!autoScrollStarted) return;
  autoScrollPaused = false;
  if (!autoScrollFrame) {
    let lastTime = performance.now();

    function step(now) {
      if (autoScrollPaused) {
        autoScrollFrame = null;
        return;
      }

      const elapsed = Math.min(now - lastTime, 40);
      lastTime = now;
      window.scrollBy(0, elapsed * 0.085);

      const atBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 2;

      if (!atBottom) {
        autoScrollFrame = requestAnimationFrame(step);
      } else {
        autoScrollStarted = false;
        autoScrollFrame = null;
      }
    }

    autoScrollFrame = requestAnimationFrame(step);
  }
}

openInvitation.addEventListener("click", () => {
  intro.classList.add("closed");
  mainContent.classList.remove("is-hidden");
  musicBtn.classList.add("visible");
  startMusic();
  document.body.classList.add("opened");

  document.querySelector(".hero .reveal")?.classList.add("visible");
  document.querySelector(".hero .delay-1")?.classList.add("visible");

  // يبدأ الاسكرول فورًا — بدون أي تأخير.
  runAutoScroll();
});

// لو الضيف تدخل يدويًا، نقف مؤقتًا ثم نكمل تلقائيًا.
["wheel", "touchstart", "pointerdown", "keydown"].forEach(eventName => {
  window.addEventListener(eventName, () => {
    if (!autoScrollStarted) return;

    pauseAutoScroll();
    clearTimeout(resumeTimeout);

    resumeTimeout = setTimeout(() => {
      resumeAutoScroll();
    }, 2000);
  }, { passive: true });
});

musicBtn.addEventListener("click", () => {
  if (audio.paused) {
    startMusic();
  } else {
    audio.pause();
    musicBtn.classList.add("paused");
  }
});

// Countdown — Cairo local time (UTC+03:00 on the wedding date).
const weddingDate = new Date("2026-08-26T20:00:00+03:00").getTime();
const countdown = () => {
  const diff = weddingDate - Date.now();
  if (diff <= 0) {
    ["days","hours","minutes","seconds"].forEach(id => document.getElementById(id).textContent = "00");
    return;
  }
  const d = Math.floor(diff / 86400000);
  const h = Math.floor((diff / 3600000) % 24);
  const m = Math.floor((diff / 60000) % 60);
  const s = Math.floor((diff / 1000) % 60);
  document.getElementById("days").textContent = String(d).padStart(2,"0");
  document.getElementById("hours").textContent = String(h).padStart(2,"0");
  document.getElementById("minutes").textContent = String(m).padStart(2,"0");
  document.getElementById("seconds").textContent = String(s).padStart(2,"0");
};
countdown();
setInterval(countdown, 1000);

// Scroll reveal
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });

document.querySelectorAll(".reveal").forEach(el => revealObserver.observe(el));

// Gallery lightbox
const lightbox = document.getElementById("lightbox");
const lightboxImage = document.getElementById("lightboxImage");
const lightboxClose = document.getElementById("lightboxClose");

document.querySelectorAll(".photo-card").forEach(card => {
  card.addEventListener("click", () => {
    lightboxImage.src = card.dataset.img;
    lightbox.classList.add("open");
    document.body.style.overflow = "hidden";
  });
});
function closeLightbox() {
  lightbox.classList.remove("open");
  document.body.style.overflow = "";
}
lightboxClose.addEventListener("click", closeLightbox);
lightbox.addEventListener("click", e => {
  if (e.target === lightbox) closeLightbox();
});

// RSVP modal
const rsvpModal = document.getElementById("rsvpModal");
const rsvpOpen = document.getElementById("rsvpOpen");
const modalClose = document.getElementById("modalClose");
const modalBackdrop = document.getElementById("modalBackdrop");
const confirmMessage = document.getElementById("confirmMessage");

function closeRsvp() {
  rsvpModal.classList.remove("open");
  document.body.style.overflow = "";
}
rsvpOpen.addEventListener("click", () => {
  rsvpModal.classList.add("open");
  document.body.style.overflow = "hidden";
});
modalClose.addEventListener("click", closeRsvp);
modalBackdrop.addEventListener("click", closeRsvp);

document.querySelectorAll(".rsvp-options button").forEach(btn => {
  btn.addEventListener("click", () => {
    const response = btn.dataset.response;
    localStorage.setItem("salahYasmineRSVP", response);
    confirmMessage.textContent = "تم تسجيل اختيارك على هذا الجهاز ♥";
    document.querySelectorAll(".rsvp-options button").forEach(b => b.style.opacity = ".55");
    btn.style.opacity = "1";
  });
});

const saved = localStorage.getItem("salahYasmineRSVP");
if (saved) confirmMessage.textContent = "اختيارك السابق: " + saved;

// Escape key
document.addEventListener("keydown", e => {
  if (e.key === "Escape") {
    closeLightbox();
    closeRsvp();
  }
});
