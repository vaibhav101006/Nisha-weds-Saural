(function () {
  "use strict";

  const WEDDING_TARGET_ISO = "2027-02-04T10:30:00+05:30";

  const curtain = document.getElementById("curtain");
  const openSealBtn = document.getElementById("openSealBtn");
  const openInviteBtn = document.getElementById("openInviteBtn");
  const langToggle = document.getElementById("langToggle");
  const langBadge = document.getElementById("langBadge");

  const cdDays = document.getElementById("cdDays");
  const cdHours = document.getElementById("cdHours");
  const cdMins = document.getElementById("cdMins");
  const cdSecs = document.getElementById("cdSecs");

  let currentLang = "gu";

  // ---------------------------------------------------------
  // 1. Floating Petals (Vermilion, Pearl Slate & Gold)
  // ---------------------------------------------------------
  function spawnPetals() {
    const layer = document.getElementById("petalLayer");
    if (!layer) return;
    const count = window.innerWidth < 700 ? 14 : 24;
    const variants = ["", "gold", "ivory", ""];
    for (let i = 0; i < count; i++) {
      const p = document.createElement("span");
      const variant = variants[i % variants.length];
      p.className = variant ? `petal ${variant}` : "petal";
      p.style.left = `${(i / count) * 100 + Math.random() * 4}%`;
      p.style.setProperty("--dur", `${9 + Math.random() * 9}s`);
      p.style.setProperty("--delay", `${-Math.random() * 14}s`);
      p.style.setProperty("--drift", `${(Math.random() - 0.5) * 130}px`);
      p.style.transform = `scale(${0.75 + Math.random() * 0.65})`;
      layer.appendChild(p);
    }
  }

  // ---------------------------------------------------------
  // 2. 3D Double Door Reveal
  // ---------------------------------------------------------
  function revealInvitation() {
    if (!curtain || curtain.classList.contains("is-opening")) return;
    curtain.classList.add("is-opening");
    document.body.classList.remove("curtain-locked");
    window.setTimeout(() => {
      curtain.style.display = "none";
      triggerVisibleReveals();
    }, 1150);
  }

  openSealBtn.addEventListener("click", revealInvitation);
  openInviteBtn.addEventListener("click", revealInvitation);

  // ---------------------------------------------------------
  // 3. Gujarati / English Language Switcher
  // ---------------------------------------------------------
  function setLanguage(lang) {
    currentLang = lang;
    document.documentElement.lang = lang;
    document.querySelectorAll("[data-gu][data-en]").forEach((el) => {
      const val = el.getAttribute(`data-${lang}`);
      if (val !== null) {
        if (val.includes("<br>")) {
          el.innerHTML = val;
        } else {
          el.textContent = val;
        }
      }
    });
    if (langBadge) {
      langBadge.textContent = lang === "gu" ? "EN | ગુજ" : "ગુજ | EN";
    }
  }

  if (langToggle) {
    langToggle.addEventListener("click", () => {
      setLanguage(currentLang === "gu" ? "en" : "gu");
    });
  }

  // ---------------------------------------------------------
  // 4. Live Wedding Countdown to Hast Melap
  // ---------------------------------------------------------
  function updateCountdown() {
    const target = new Date(WEDDING_TARGET_ISO).getTime();
    const diff = Math.max(0, target - Date.now());

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const mins = Math.floor((diff / (1000 * 60)) % 60);
    const secs = Math.floor((diff / 1000) % 60);

    cdDays.textContent = String(days).padStart(2, "0");
    cdHours.textContent = String(hours).padStart(2, "0");
    cdMins.textContent = String(mins).padStart(2, "0");
    cdSecs.textContent = String(secs).padStart(2, "0");
  }

  updateCountdown();
  window.setInterval(updateCountdown, 1000);

  // ---------------------------------------------------------
  // 5. Calendar (.ics) Downloads
  // ---------------------------------------------------------
  const ICS_EVENTS = {
    "day1-morning": {
      uid: "mandap-muhurat-nisha-saural@kankotri",
      start: "20270203T070000",
      end: "20270203T100000",
      summary: "Ganesh Sthapna & Mandap Muhurat — Nisha Weds Saural",
      location: "Umiya Vadi, Ganeshpura (Gambhu), Ta. Becharaji, Mehsana, Gujarat",
      description: "Ganesh Sthapna & Mandap Muhurat hosted by Patel Family."
    },
    "grah-shanti": {
      uid: "grah-shanti-nisha-saural@kankotri",
      start: "20270203T080000",
      end: "20270203T113000",
      summary: "Grah Shanti — Nisha Weds Saural",
      location: "Umiya Vadi, Ganeshpura (Gambhu), Ta. Becharaji, Mehsana, Gujarat",
      description: "Grah Shanti ritual at 8:00 AM."
    },
    "haldi-rasam": {
      uid: "haldi-nisha-saural@kankotri",
      start: "20270203T160000",
      end: "20270203T190000",
      summary: "Haldi Rasam — Nisha Weds Saural",
      location: "Umiya Vadi, Ganeshpura (Gambhu), Ta. Becharaji, Mehsana, Gujarat",
      description: "Haldi Rasam celebration at 4:00 PM."
    },
    "wedding-day": {
      uid: "hast-melap-nisha-saural@kankotri",
      start: "20270204T080000",
      end: "20270204T170000",
      summary: "Wedding Ceremony: Nisha (Nidhi) Weds Saural",
      location: "Umiya Vadi, Ganeshpura (Gambhu), Ta. Becharaji, Mehsana, Gujarat",
      description: "Jan Aagman 8:00 AM | Hast Melap 10:30 AM – 12:00 PM | Bhojan Samarambh 11:00 AM onwards | Kanya Vidai 4:35 PM."
    }
  };

  function formatVEvent(ev) {
    return [
      "BEGIN:VEVENT",
      `UID:${ev.uid}`,
      `DTSTART;TZID=Asia/Kolkata:${ev.start}`,
      `DTEND;TZID=Asia/Kolkata:${ev.end}`,
      `SUMMARY:${ev.summary}`,
      `LOCATION:${ev.location}`,
      `DESCRIPTION:${ev.description}`,
      "END:VEVENT"
    ].join("\r\n");
  }

  function downloadIcs(eventsList, filename) {
    const icsContent = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//NishaWedsSaural//DigitalKankotri//EN",
      ...eventsList.map(formatVEvent),
      "END:VCALENDAR"
    ].join("\r\n");

    const blob = new Blob([icsContent], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  document.querySelectorAll("[data-ics]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.getAttribute("data-ics");
      const ev = ICS_EVENTS[key];
      if (ev) downloadIcs([ev], `Nisha-Saural-${key}.ics`);
    });
  });

  const downloadAllBtn = document.getElementById("downloadAllIcsBtn");
  if (downloadAllBtn) {
    downloadAllBtn.addEventListener("click", () => {
      downloadIcs(Object.values(ICS_EVENTS), "Nisha-Weds-Saural-All-Events.ics");
    });
  }

  // ---------------------------------------------------------
  // 6. Scroll Reveal Observer
  // ---------------------------------------------------------
  const revealTargets = document.querySelectorAll("[data-reveal]");

  function triggerVisibleReveals() {
    if (!("IntersectionObserver" in window)) {
      revealTargets.forEach((el) => el.classList.add("is-visible"));
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );
    revealTargets.forEach((el) => observer.observe(el));
  }

  // ---------------------------------------------------------
  // 7. Lightbox with Swipe Navigation
  // ---------------------------------------------------------
  const galleryTriggers = Array.from(document.querySelectorAll(".photo-trigger"));
  const lightbox = document.getElementById("lightboxModal");
  const lightboxImg = document.getElementById("lightboxImg");
  const lightboxCaption = document.getElementById("lightboxCaption");
  const lightboxClose = document.getElementById("lightboxClose");
  const lightboxPrev = document.getElementById("lightboxPrev");
  const lightboxNext = document.getElementById("lightboxNext");
  let activePhotoIdx = 0;

  function showPhotoAt(index) {
    if (!galleryTriggers.length) return;
    activePhotoIdx = (index + galleryTriggers.length) % galleryTriggers.length;
    const trigger = galleryTriggers[activePhotoIdx];
    const img = trigger.querySelector("img");
    const cap = trigger.querySelector(".photo-caption");
    lightboxImg.src = img ? img.src : "";
    lightboxImg.alt = img ? img.alt : "";
    lightboxCaption.textContent = cap ? cap.textContent : "";
  }

  galleryTriggers.forEach((btn, idx) => {
    btn.addEventListener("click", () => {
      showPhotoAt(idx);
      lightbox.hidden = false;
    });
  });

  if (lightbox) {
    lightboxClose.addEventListener("click", () => {
      lightbox.hidden = true;
    });
    lightboxPrev.addEventListener("click", () => showPhotoAt(activePhotoIdx - 1));
    lightboxNext.addEventListener("click", () => showPhotoAt(activePhotoIdx + 1));
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) lightbox.hidden = true;
    });
    document.addEventListener("keydown", (e) => {
      if (lightbox.hidden) return;
      if (e.key === "Escape") lightbox.hidden = true;
      if (e.key === "ArrowLeft") showPhotoAt(activePhotoIdx - 1);
      if (e.key === "ArrowRight") showPhotoAt(activePhotoIdx + 1);
    });

    let touchStartX = 0;
    lightbox.addEventListener("touchstart", (e) => {
      if (e.touches.length) touchStartX = e.touches[0].clientX;
    }, { passive: true });
    lightbox.addEventListener("touchend", (e) => {
      if (!e.changedTouches.length) return;
      const dx = e.changedTouches[0].clientX - touchStartX;
      if (Math.abs(dx) > 45) {
        showPhotoAt(dx > 0 ? activePhotoIdx - 1 : activePhotoIdx + 1);
      }
    }, { passive: true });
  }

  // ---------------------------------------------------------
  // 8. Scroll-Spy for Sticky Mobile Navigation
  // ---------------------------------------------------------
  const mobileNavLinks = Array.from(document.querySelectorAll(".mobile-bottom-nav a[data-target]"));
  if ("IntersectionObserver" in window && mobileNavLinks.length) {
    const sections = ["cover", "gallery", "moments", "family"]
      .map((id) => document.getElementById(id))
      .filter(Boolean);
    const spyObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.id;
          mobileNavLinks.forEach((link) => {
            link.classList.toggle("active-pill", link.getAttribute("data-target") === id);
          });
        });
      },
      { rootMargin: "-35% 0px -45% 0px", threshold: 0.05 }
    );
    sections.forEach((sec) => spyObserver.observe(sec));
  }

  spawnPetals();
  triggerVisibleReveals();
})();
