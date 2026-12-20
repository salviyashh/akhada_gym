/* ==========================================================================
   Akhada Unisex Fitness Zone — Interactive Logic
   ========================================================================== */

(() => {
  const WHATSAPP_NUMBER = "919594575707";
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const qs = (sel, ctx = document) => ctx.querySelector(sel);
  const qsa = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  const buildWhatsAppUrl = (message) =>
    `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;

  /* ------------------------------------------------------------------------
     Toast Notification
     ------------------------------------------------------------------------ */
  const toastEl = qs("#toast");
  let toastTimer = null;

  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2600);
  }

  async function copyText(text, successMsg = "Copied to clipboard") {
    try {
      await navigator.clipboard.writeText(text);
      showToast(successMsg);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
      showToast(successMsg);
    }
  }

  /* ------------------------------------------------------------------------
     Year
     ------------------------------------------------------------------------ */
  const yearEl = qs("#year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ------------------------------------------------------------------------
     Mobile Navigation
     ------------------------------------------------------------------------ */
  const menuToggle = qs(".menu-toggle");
  const navLinks = qs("#primary-nav");

  function setMenuOpen(isOpen) {
    if (!navLinks || !menuToggle) return;
    navLinks.classList.toggle("open", isOpen);
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    menuToggle.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
  }

  if (menuToggle && navLinks) {
    menuToggle.addEventListener("click", () => {
      setMenuOpen(!navLinks.classList.contains("open"));
    });

    qsa("a, button", navLinks).forEach((el) => {
      el.addEventListener("click", () => setMenuOpen(false));
    });

    document.addEventListener("click", (e) => {
      if (!navLinks.classList.contains("open")) return;
      if (!navLinks.contains(e.target) && !menuToggle.contains(e.target)) {
        setMenuOpen(false);
      }
    });
  }

  /* ------------------------------------------------------------------------
     Scroll Progress, Sticky Header, Back to Top
     ------------------------------------------------------------------------ */
  const header = qs("#site-header");
  const progressBar = qs("#scroll-progress");
  const backToTop = qs("#back-to-top");

  function updateScrollUI() {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;

    if (progressBar) progressBar.style.width = `${pct}%`;
    if (header) header.classList.toggle("scrolled", scrollTop > 40);
    if (backToTop) backToTop.classList.toggle("show", scrollTop > 520);
  }

  window.addEventListener("scroll", updateScrollUI, { passive: true });
  updateScrollUI();

  if (backToTop) {
    backToTop.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" });
    });
  }

  /* ------------------------------------------------------------------------
     Active Navigation Highlight
     ------------------------------------------------------------------------ */
  const navAnchors = qsa(".nav-links a[href^='#']");
  const observedSections = navAnchors
    .map((a) => qs(a.getAttribute("href")))
    .filter(Boolean);

  if (observedSections.length && "IntersectionObserver" in window) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = `#${entry.target.id}`;
          navAnchors.forEach((a) => {
            a.classList.toggle("active", a.getAttribute("href") === id);
          });
        });
      },
      { rootMargin: "-35% 0px -55% 0px" }
    );
    observedSections.forEach((sec) => navObserver.observe(sec));
  }

  /* ------------------------------------------------------------------------
     Reveal on Scroll & Animated Count-Up
     ------------------------------------------------------------------------ */
  const revealEls = qsa(".reveal");

  if (reducedMotion || !("IntersectionObserver" in window)) {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  } else {
    const revealObs = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    revealEls.forEach((el) => revealObs.observe(el));
  }

  const counterEls = qsa("[data-count-to]");
  function animateCounter(el) {
    const target = parseFloat(el.dataset.countTo);
    const decimals = parseInt(el.dataset.decimals || "0", 10);
    if (Number.isNaN(target)) return;
    if (reducedMotion) {
      el.textContent = target.toFixed(decimals);
      return;
    }

    const duration = 1200;
    const start = performance.now();

    function step(now) {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      const val = target * eased;
      el.textContent = val.toFixed(decimals);
      if (progress < 1) requestAnimationFrame(step);
      else el.textContent = target.toFixed(decimals);
    }

    requestAnimationFrame(step);
  }

  if (counterEls.length) {
    if (reducedMotion || !("IntersectionObserver" in window)) {
      counterEls.forEach(animateCounter);
    } else {
      const counterObs = new IntersectionObserver(
        (entries, obs) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              animateCounter(entry.target);
              obs.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.6 }
      );
      counterEls.forEach((el) => counterObs.observe(el));
    }
  }

  /* ------------------------------------------------------------------------
     Interactive Training Zones Inspector
     ------------------------------------------------------------------------ */
  const ZONES = {
    weights: {
      badge: "ZONE 01 · STRENGTH",
      title: "WEIGHT TRAINING",
      desc: "Progressive resistance training with free weights and compound lifts designed to build lean muscle, joint stability, and measurable strength.",
      ideal: "Muscle gain, strength building & body recomposition",
      highlights: [
        "Compound & isolation strength movements",
        "Structured overload progression",
        "Suitable for beginner to seasoned lifters"
      ],
      waMsg: "Hi Akhada, I would like to know more about Weight Training."
    },
    cardio: {
      badge: "ZONE 02 · ENDURANCE",
      title: "CARDIO ZONE",
      desc: "High-energy conditioning focused on heart health, stamina, calorie burn, and faster recovery between heavy training days.",
      ideal: "Fat loss, cardiovascular fitness & daily energy",
      highlights: [
        "Low- and high-intensity conditioning options",
        "Ideal warm-up & post-lift finisher zone",
        "Easy to pace for all fitness levels"
      ],
      waMsg: "Hi Akhada, I would like to know more about your Cardio zone."
    },
    crossfit: {
      badge: "ZONE 03 · FUNCTIONAL",
      title: "CROSS-FIT",
      desc: "Dynamic functional sessions combining agility, explosive power, core stability, and mental grit so you move better in real life.",
      ideal: "Athletic conditioning, stamina & full-body challenge",
      highlights: [
        "Kettlebell, rope & bodyweight drills",
        "Improves coordination, mobility & output",
        "Confirm batch / floor availability at desk"
      ],
      waMsg: "Hi Akhada, I would like to enquire about Cross-Fit sessions."
    },
    guidance: {
      badge: "ZONE 04 · SUPPORT",
      title: "DIET & GUIDANCE",
      desc: "Train alongside 3 cooperative trainers ready to guide your form, routine, and practical nutrition — plus optional 1-on-1 Personal Training.",
      ideal: "Beginners, busy schedules & goal-specific plans",
      highlights: [
        "3 cooperative trainers on the floor",
        "Optional Personal Training (₹6,000/-)",
        "Practical everyday nutrition guidance"
      ],
      waMsg: "Hi Akhada, I would like to know about Trainer Guidance, Diet & Personal Training (₹6,000)."
    }
  };

  const zoneTabs = qsa("[data-zone-select]");
  const zoneCards = qsa("[data-zone-card]");
  const zoneBadge = qs("#zone-badge");
  const zoneTitle = qs("#zone-title");
  const zoneDesc = qs("#zone-desc");
  const zoneIdeal = qs("#zone-ideal");
  const zoneHighlights = qs("#zone-highlights");
  const zoneCta = qs("#zone-cta");

  function selectZone(key) {
    const data = ZONES[key];
    if (!data) return;

    zoneTabs.forEach((btn) => {
      const isMatch = btn.dataset.zoneSelect === key;
      btn.classList.toggle("active", isMatch);
      btn.setAttribute("aria-selected", String(isMatch));
    });

    zoneCards.forEach((card) => {
      card.classList.toggle("is-active", card.dataset.zoneCard === key);
    });

    if (zoneBadge) zoneBadge.textContent = data.badge;
    if (zoneTitle) zoneTitle.textContent = data.title;
    if (zoneDesc) zoneDesc.textContent = data.desc;
    if (zoneIdeal) zoneIdeal.textContent = data.ideal;
    if (zoneHighlights) {
      zoneHighlights.innerHTML = data.highlights.map((h) => `<li>${h}</li>`).join("");
    }
    if (zoneCta) zoneCta.href = buildWhatsAppUrl(data.waMsg);
  }

  zoneTabs.forEach((btn) => {
    btn.addEventListener("click", () => selectZone(btn.dataset.zoneSelect));
  });

  zoneCards.forEach((card) => {
    card.addEventListener("click", () => {
      selectZone(card.dataset.zoneCard);
      const inspector = qs("#zone-inspector");
      if (inspector && window.innerWidth <= 880) {
        inspector.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "nearest" });
      }
    });
  });

  /* ------------------------------------------------------------------------
     Blueprint Tabs (Split Finder & BMI Guide)
     ------------------------------------------------------------------------ */
  const modeTabs = qsa(".mode-tab");
  const panels = {
    split: qs("#panel-split"),
    bmi: qs("#panel-bmi")
  };

  modeTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const target = tab.dataset.mode;
      modeTabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle("active", active);
        t.setAttribute("aria-selected", String(active));
      });
      Object.entries(panels).forEach(([key, panel]) => {
        if (!panel) return;
        const active = key === target;
        panel.hidden = !active;
        panel.classList.toggle("active", active);
      });
    });
  });

  /* Split Finder Logic */
  const bpState = {
    goal: "Build Muscle",
    level: "Beginner",
    days: "3-4"
  };

  const BLUEPRINTS = {
    "Build Muscle": {
      "3-4": {
        Beginner: {
          title: "FOUNDATION FULL-BODY STRENGTH",
          summary: "Build clean lifting technique, compound strength, and steady muscle without overtraining in your first months.",
          schedule: [
            ["D1", "Full Body Strength A"],
            ["D2", "Light Cardio + Mobility"],
            ["D3", "Full Body Strength B"],
            ["D4", "Upper / Core Focus"]
          ],
          zones: "Weight Training · Diet & Guidance",
          plan: "GYM — 6 Months (₹6,000)"
        },
        Intermediate: {
          title: "UPPER / LOWER HYPERTROPHY SPLIT",
          summary: "Hit every major muscle group twice a week with focused compound work and progressive volume.",
          schedule: [
            ["D1", "Upper Body Power"],
            ["D2", "Lower Body Strength"],
            ["D3", "Upper Volume + Arms"],
            ["D4", "Lower + Posterior Chain"]
          ],
          zones: "Weight Training · Diet & Guidance",
          plan: "GYM — 6 Months (₹6,000)"
        }
      },
      "5-6": {
        Beginner: {
          title: "GUIDED PUSH / PULL / LEGS",
          summary: "Ease into higher frequency with manageable sets, strict form, and dedicated recovery cardio days.",
          schedule: [
            ["D1", "Push (Chest/Shoulders)"],
            ["D2", "Pull (Back/Biceps)"],
            ["D3", "Legs + Core"],
            ["D4", "Active Cardio / Stretch"],
            ["D5", "Upper Balanced"],
            ["D6", "Lower + Mobility"]
          ],
          zones: "Weight Training · Cardio",
          plan: "GYM — 6 Months (₹6,000)"
        },
        Intermediate: {
          title: "HIGH-FREQUENCY PPL HYPERTROPHY",
          summary: "Maximize weekly training volume across six targeted sessions built around progressive overload.",
          schedule: [
            ["D1", "Push Strength"],
            ["D2", "Pull Strength"],
            ["D3", "Legs Strength"],
            ["D4", "Push Volume"],
            ["D5", "Pull Volume"],
            ["D6", "Legs + Conditioning"]
          ],
          zones: "Weight Training · Diet & Guidance",
          plan: "GYM — Yearly (₹8,000)"
        }
      }
    },
    "Lose Fat": {
      "3-4": {
        Beginner: {
          title: "LEAN START STRENGTH + CARDIO",
          summary: "Preserve lean muscle with full-body resistance training while raising weekly energy burn safely.",
          schedule: [
            ["D1", "Full Body Circuit"],
            ["D2", "Steady Cardio + Core"],
            ["D3", "Strength + Incline Walk"],
            ["D4", "Cross-Fit Conditioning"]
          ],
          zones: "Cardio · Weight Training · Diet",
          plan: "GYM + CARDIO — 6 Months (₹8,000)"
        },
        Intermediate: {
          title: "METABOLIC RECOMP SPLIT",
          summary: "Combine heavy compound lifting with focused conditioning blocks to lean out while keeping strength.",
          schedule: [
            ["D1", "Upper + Intervals"],
            ["D2", "Lower + Core Burn"],
            ["D3", "Cross-Fit Engine"],
            ["D4", "Full Body + LISS Cardio"]
          ],
          zones: "Weight Training · Cross-Fit · Cardio",
          plan: "GYM + CARDIO — 6 Months (₹8,000)"
        }
      },
      "5-6": {
        Beginner: {
          title: "MOMENTUM FAT-LOSS WEEK",
          summary: "Build a reliable daily sweat habit mixing approachable lifting, incline cardio, and active recovery.",
          schedule: [
            ["D1", "Upper Strength"],
            ["D2", "Cardio Endurance"],
            ["D3", "Lower Strength"],
            ["D4", "Core + Mobility"],
            ["D5", "Full Body Metabolic"],
            ["D6", "Long Walk / Easy Cardio"]
          ],
          zones: "Cardio · Weight Training · Diet",
          plan: "GYM + CARDIO — 6 Months (₹8,000)"
        },
        Intermediate: {
          title: "ATHLETIC SHRED + CONDITIONING",
          summary: "Alternating strength days with Cross-Fit conditioning for high weekly output and crisp definition.",
          schedule: [
            ["D1", "Push + HIIT Finisher"],
            ["D2", "Pull + Core"],
            ["D3", "Legs Strength"],
            ["D4", "Cross-Fit Conditioning"],
            ["D5", "Upper Metabolic"],
            ["D6", "Zone-2 Cardio + Stretch"]
          ],
          zones: "Cross-Fit · Cardio · Weight Training",
          plan: "GYM + CARDIO — 6 Months (₹8,000)"
        }
      }
    },
    "Boost Stamina": {
      "3-4": {
        Beginner: {
          title: "ENGINE BUILDER BASE",
          summary: "Raise heart-lung capacity and muscular endurance with sustainable intervals and functional strength.",
          schedule: [
            ["D1", "Cardio Intervals"],
            ["D2", "Full Body Endurance"],
            ["D3", "Cross-Fit Basics"],
            ["D4", "Steady-State Cardio"]
          ],
          zones: "Cardio · Cross-Fit",
          plan: "GYM + CARDIO — 3 Months (₹5,000)"
        },
        Intermediate: {
          title: "HYBRID ATHLETE CONDITIONING",
          summary: "Pair kettlebell circuits, heavy carries, and aerobic pacing for all-round athletic work capacity.",
          schedule: [
            ["D1", "Threshold Cardio"],
            ["D2", "Functional Strength"],
            ["D3", "Cross-Fit Metcon"],
            ["D4", "Aerobic Base + Core"]
          ],
          zones: "Cross-Fit · Cardio · Weight Training",
          plan: "GYM + CARDIO — 6 Months (₹8,000)"
        }
      },
      "5-6": {
        Beginner: {
          title: "DAILY ENDURANCE RHYTHM",
          summary: "Low-impact cardio mixed with light resistance sessions to steadily double your daily stamina.",
          schedule: [
            ["D1", "Steady Cardio"],
            ["D2", "Full Body Light Lift"],
            ["D3", "Cross-Fit Mobility"],
            ["D4", "Recovery Walk / Core"],
            ["D5", "Cardio Intervals"],
            ["D6", "Functional Circuit"]
          ],
          zones: "Cardio · Cross-Fit",
          plan: "GYM + CARDIO — 6 Months (₹8,000)"
        },
        Intermediate: {
          title: "PEAK WORK-CAPACITY BLOCK",
          summary: "High-output conditioning week blending sprints, turf drills, and strength endurance.",
          schedule: [
            ["D1", "VO2 Max Intervals"],
            ["D2", "Strength Endurance"],
            ["D3", "Cross-Fit Metcon"],
            ["D4", "Easy Recovery Cardio"],
            ["D5", "Full Body Power"],
            ["D6", "Long Endurance Session"]
          ],
          zones: "Cross-Fit · Cardio",
          plan: "GYM + CARDIO — Yearly (₹16,000)"
        }
      }
    },
    "Get Started": {
      "3-4": {
        Beginner: {
          title: "FIRST-30-DAYS CONFIDENCE PLAN",
          summary: "Show up, learn the floor, and build a friction-free routine that feels energising instead of overwhelming.",
          schedule: [
            ["D1", "Guided Full Body"],
            ["D2", "Easy Cardio + Stretch"],
            ["D3", "Upper + Lower Basics"],
            ["D4", "Core + Mobility"]
          ],
          zones: "Weight Training · Cardio · Guidance",
          plan: "GYM + CARDIO — 1M (₹2,000) or 3M (₹5,000)"
        },
        Intermediate: {
          title: "COMEBACK CONSISTENCY SPLIT",
          summary: "Getting back after a break? Re-establish strength, joint comfort, and rhythm over four crisp sessions.",
          schedule: [
            ["D1", "Upper Balanced"],
            ["D2", "Lower Balanced"],
            ["D3", "Cardio + Core"],
            ["D4", "Full Body Refresh"]
          ],
          zones: "Weight Training · Cardio",
          plan: "GYM — 6 Months (₹6,000)"
        }
      },
      "5-6": {
        Beginner: {
          title: "HABIT-FIRST ACTIVE WEEK",
          summary: "Keep individual sessions short and focused so showing up five to six days a week feels natural.",
          schedule: [
            ["D1", "Full Body Intro"],
            ["D2", "Cardio Walk"],
            ["D3", "Core & Posture"],
            ["D4", "Light Strength"],
            ["D5", "Cardio + Mobility"],
            ["D6", "Recovery Stretch"]
          ],
          zones: "Cardio · Weight Training · Guidance",
          plan: "GYM + CARDIO — 6 Months (₹8,000)"
        },
        Intermediate: {
          title: "BACK-IN-SHAPE ALL-ROUNDER",
          summary: "A balanced mix of resistance, cardio, and functional turf work to lock back into peak routine.",
          schedule: [
            ["D1", "Push Basics"],
            ["D2", "Pull Basics"],
            ["D3", "Cardio Intervals"],
            ["D4", "Legs + Core"],
            ["D5", "Cross-Fit Flow"],
            ["D6", "Mobility + Easy Cardio"]
          ],
          zones: "Weight Training · Cardio · Cross-Fit",
          plan: "GYM + CARDIO — 6 Months (₹8,000)"
        }
      }
    }
  };

  const bpTitle = qs("#bp-title");
  const bpSummary = qs("#bp-summary");
  const bpSchedule = qs("#bp-schedule");
  const bpZones = qs("#bp-zones");
  const bpPlan = qs("#bp-plan");
  const bpWhatsapp = qs("#bp-whatsapp");
  const bpCopy = qs("#bp-copy");
  let currentBpText = "";

  function renderBlueprint() {
    const bp = BLUEPRINTS[bpState.goal]?.[bpState.days]?.[bpState.level];
    if (!bp) return;

    if (bpTitle) bpTitle.textContent = bp.title;
    if (bpSummary) bpSummary.textContent = bp.summary;
    if (bpZones) bpZones.textContent = bp.zones;
    if (bpPlan) bpPlan.textContent = bp.plan;

    if (bpSchedule) {
      bpSchedule.innerHTML = bp.schedule
        .map(([day, label]) => `<div><span>${day}</span><strong>${label}</strong></div>`)
        .join("");
    }

    currentBpText = `Hi Akhada, I used the Blueprint tool on your website.\nGoal: ${bpState.goal}\nLevel: ${bpState.level}\nSchedule: ${bpState.days} days/week\nSuggested Split: ${bp.title}\nInterested in: ${bp.plan}\nPlease share membership details and timings!`;

    if (bpWhatsapp) bpWhatsapp.href = buildWhatsAppUrl(currentBpText);
  }

  qsa("[data-chip-group]").forEach((group) => {
    const key = group.dataset.chipGroup;
    qsa(".chip", group).forEach((chip) => {
      chip.addEventListener("click", () => {
        qsa(".chip", group).forEach((c) => c.classList.remove("active"));
        chip.classList.add("active");
        bpState[key] = chip.dataset.value;
        renderBlueprint();
      });
    });
  });

  if (bpCopy) {
    bpCopy.addEventListener("click", () => copyText(currentBpText, "Blueprint summary copied"));
  }
  renderBlueprint();

  /* BMI & Calorie Guide Logic */
  const bmiForm = qs("#bmi-form");
  const bmiValueEl = qs("#bmi-value");
  const bmiCatEl = qs("#bmi-category");
  const bmiMarker = qs("#bmi-marker");
  const bmiTdeeEl = qs("#bmi-tdee");
  const bmiRangeEl = qs("#bmi-range");

  function calculateBmi() {
    const h = parseFloat(qs("#bmi-height")?.value);
    const w = parseFloat(qs("#bmi-weight")?.value);
    const age = parseFloat(qs("#bmi-age")?.value);
    const sex = qs("#bmi-sex")?.value || "male";
    const activity = parseFloat(qs("#bmi-activity")?.value || "1.375");

    if (!h || !w || !age || h < 100 || w < 20) {
      showToast("Please enter valid height, weight, and age");
      return;
    }

    const hm = h / 100;
    const bmi = w / (hm * hm);
    let category = "Healthy Range";
    if (bmi < 18.5) category = "Underweight";
    else if (bmi < 25) category = "Healthy Range";
    else if (bmi < 30) category = "Above Optimal";
    else category = "High Range";

    const bmr = 10 * w + 6.25 * h - 5 * age + (sex === "male" ? 5 : -161);
    const tdee = Math.round((bmr * activity) / 10) * 10;

    const minHealthy = Math.round(18.5 * hm * hm);
    const maxHealthy = Math.round(24.9 * hm * hm);

    // Map BMI 15..35 onto 4%..96%
    const markerPct = Math.max(4, Math.min(96, ((bmi - 15) / 20) * 100));

    if (bmiValueEl) bmiValueEl.textContent = bmi.toFixed(1);
    if (bmiCatEl) bmiCatEl.textContent = category;
    if (bmiMarker) bmiMarker.style.left = `${markerPct}%`;
    if (bmiTdeeEl) bmiTdeeEl.textContent = `~${tdee.toLocaleString("en-IN")} kcal / day`;
    if (bmiRangeEl) bmiRangeEl.textContent = `${minHealthy} – ${maxHealthy} kg`;
  }

  if (bmiForm) {
    bmiForm.addEventListener("submit", (e) => {
      e.preventDefault();
      calculateBmi();
    });
    calculateBmi();
  }

  /* ------------------------------------------------------------------------
     Official Rate Card Toggle (GYM vs GYM + CARDIO)
     ------------------------------------------------------------------------ */
  const RATE_CARD = {
    gym: {
      label: "GYM",
      note: 'Showing official <strong>GYM</strong> membership rates. Tap <strong>GYM + CARDIO</strong> to compare.',
      plans: {
        "1m": { price: 1500, months: 1, label: "1 Month" },
        "3m": { price: 3500, months: 3, label: "3 Months" },
        "6m": { price: 6000, months: 6, label: "6 Months" },
        "12m": { price: 8000, months: 12, label: "Yearly" }
      }
    },
    gym_cardio: {
      label: "GYM + CARDIO",
      note: 'Showing official <strong>GYM + CARDIO</strong> membership rates. Admission fee <strong>₹500 FREE</strong>.',
      plans: {
        "1m": { price: 2000, months: 1, label: "1 Month" },
        "3m": { price: 5000, months: 3, label: "3 Months" },
        "6m": { price: 8000, months: 6, label: "6 Months" },
        "12m": { price: 16000, months: 12, label: "Yearly" }
      }
    }
  };

  const tierButtons = qsa("[data-facility-tier]");
  const tierNote = qs("#tier-note");

  function renderPlanTier(tierKey) {
    const tier = RATE_CARD[tierKey];
    if (!tier) return;

    const monthlyBase = tier.plans["1m"].price;
    tierButtons.forEach((btn) => {
      const active = btn.dataset.facilityTier === tierKey;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-selected", String(active));
    });

    if (tierNote) tierNote.innerHTML = tier.note;

    Object.entries(tier.plans).forEach(([dur, info]) => {
      const card = qs(`[data-plan-duration="${dur}"]`);
      if (!card) return;
      const priceEl = qs("[data-price]", card);
      const monthlyEl = qs("[data-monthly]", card);
      const saveEl = qs("[data-save]", card);
      const btnEl = qs("[data-plan-btn]", card);

      const perMonth = Math.round(info.price / info.months);
      const savings = monthlyBase * info.months - info.price;

      if (priceEl) priceEl.textContent = `₹${info.price.toLocaleString("en-IN")}`;
      if (monthlyEl) {
        monthlyEl.textContent =
          info.months === 1
            ? `₹${perMonth.toLocaleString("en-IN")} / month`
            : `≈ ₹${perMonth.toLocaleString("en-IN")} / month`;
      }
      if (saveEl && savings > 0) {
        saveEl.textContent = `Save ₹${savings.toLocaleString("en-IN")} vs monthly`;
      }
      if (btnEl) {
        btnEl.dataset.plan = `${tier.label} — ${info.label} (₹${info.price.toLocaleString("en-IN")})`;
      }
    });
  }

  tierButtons.forEach((btn) => {
    btn.addEventListener("click", () => renderPlanTier(btn.dataset.facilityTier));
  });
  renderPlanTier("gym");

  /* ------------------------------------------------------------------------
     FAQ Accordion
     ------------------------------------------------------------------------ */
  const faqTriggers = qsa(".faq-trigger");
  faqTriggers.forEach((btn) => {
    btn.addEventListener("click", () => {
      const expanded = btn.getAttribute("aria-expanded") === "true";
      const panel = btn.nextElementSibling;

      // Close sibling items for clean reading
      faqTriggers.forEach((other) => {
        if (other !== btn) {
          other.setAttribute("aria-expanded", "false");
          if (other.nextElementSibling) other.nextElementSibling.hidden = true;
        }
      });

      btn.setAttribute("aria-expanded", String(!expanded));
      if (panel) panel.hidden = expanded;
    });
  });

  /* ------------------------------------------------------------------------
     Inline Quick Enquiry Builder (WhatsApp)
     ------------------------------------------------------------------------ */
  const eqForm = qs("#inline-enquiry-form");
  const eqName = qs("#eq-name");
  const eqSlot = qs("#eq-slot");
  const eqGoal = qs("#eq-goal");
  const eqPlan = qs("#eq-plan");
  const eqPreview = qs("#eq-preview");
  const eqCopyBtn = qs("#eq-copy-btn");

  function buildInlineMessage() {
    const name = eqName?.value.trim();
    const slot = eqSlot?.value || "Evening";
    const goal = eqGoal?.value || "General Fitness";
    const plan = eqPlan?.value || "GYM — 6 Months (₹6,000)";
    const intro = name ? `Hi Akhada, I'm ${name}.` : "Hi Akhada,";
    return `${intro} I'm interested in the ${plan} (Admission fee ₹500 FREE). My goal is ${goal} and my preferred workout time is ${slot}. Please share availability!`;
  }

  function updatePreview() {
    if (eqPreview) eqPreview.textContent = buildInlineMessage();
  }

  [eqName, eqSlot, eqGoal, eqPlan].forEach((el) => {
    if (!el) return;
    el.addEventListener("input", updatePreview);
    el.addEventListener("change", updatePreview);
  });
  updatePreview();

  if (eqForm) {
    eqForm.addEventListener("submit", (e) => {
      e.preventDefault();
      window.open(buildWhatsAppUrl(buildInlineMessage()), "_blank", "noopener");
    });
  }

  if (eqCopyBtn) {
    eqCopyBtn.addEventListener("click", () => {
      copyText(buildInlineMessage(), "WhatsApp message copied");
    });
  }

  /* Generic Copy Buttons (e.g., phone number) */
  qsa("[data-copy-text]").forEach((btn) => {
    btn.addEventListener("click", () => {
      copyText(btn.dataset.copyText, btn.dataset.copyLabel || "Copied");
    });
  });

  /* ------------------------------------------------------------------------
     Quick Enquiry Modal
     ------------------------------------------------------------------------ */
  const enquiryModal = qs("#enquiry-modal");
  const modalPlanSelect = qs("#m-plan");
  const modalForm = qs("#modal-enquiry-form");
  const modalName = qs("#m-name");
  const modalSlot = qs("#m-slot");
  const modalGoal = qs("#m-goal");

  function openEnquiryModal(planName) {
    if (!enquiryModal) return;
    if (planName && modalPlanSelect) {
      const match = Array.from(modalPlanSelect.options).find(
        (opt) => opt.value.toLowerCase().includes(planName.toLowerCase()) || planName.toLowerCase().includes(opt.value.toLowerCase())
      );
      if (match) modalPlanSelect.value = match.value;
    }
    enquiryModal.hidden = false;
    document.body.classList.add("modal-open");
    setTimeout(() => modalName?.focus(), 40);
  }

  function closeEnquiryModal() {
    if (!enquiryModal) return;
    enquiryModal.hidden = true;
    document.body.classList.remove("modal-open");
  }

  qsa("[data-open-enquiry]").forEach((btn) => {
    btn.addEventListener("click", () => openEnquiryModal(btn.dataset.plan || ""));
  });

  qsa("[data-close-modal]", enquiryModal || document).forEach((btn) => {
    btn.addEventListener("click", closeEnquiryModal);
  });

  if (modalForm) {
    modalForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = modalName?.value.trim();
      const plan = modalPlanSelect?.value || "General Membership";
      const slot = modalSlot?.value || "Evening";
      const goal = modalGoal?.value.trim();
      const parts = [
        name ? `Hi Akhada, I'm ${name}.` : "Hi Akhada,",
        `I would like to enquire about: ${plan}.`,
        `Preferred slot: ${slot}.`
      ];
      if (goal) parts.push(`Goal: ${goal}.`);
      parts.push("Please share current availability, timings, and final pricing.");
      window.open(buildWhatsAppUrl(parts.join(" ")), "_blank", "noopener");
      closeEnquiryModal();
    });
  }

  /* ------------------------------------------------------------------------
     Gallery Lightbox
     ------------------------------------------------------------------------ */
  const galleryItems = qsa("[data-lightbox-src]");
  const lightbox = qs("#lightbox");
  const lightboxImg = qs("#lightbox-img");
  const lightboxCaption = qs("#lightbox-caption");
  const lightboxPrev = qs("#lightbox-prev");
  const lightboxNext = qs("#lightbox-next");
  let lightboxIndex = 0;

  function showLightboxImage(idx) {
    if (!galleryItems.length) return;
    lightboxIndex = (idx + galleryItems.length) % galleryItems.length;
    const item = galleryItems[lightboxIndex];
    const img = qs("img", item);
    if (lightboxImg) {
      lightboxImg.src = item.dataset.lightboxSrc;
      lightboxImg.alt = img?.alt || "";
    }
    if (lightboxCaption) {
      lightboxCaption.textContent = `${lightboxIndex + 1} / ${galleryItems.length} — ${item.dataset.lightboxCaption || ""}`;
    }
  }

  function openLightbox(idx) {
    if (!lightbox) return;
    showLightboxImage(idx);
    lightbox.hidden = false;
    document.body.classList.add("modal-open");
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.hidden = true;
    document.body.classList.remove("modal-open");
  }

  galleryItems.forEach((item, idx) => {
    item.addEventListener("click", () => openLightbox(idx));
  });

  if (lightboxPrev) lightboxPrev.addEventListener("click", () => showLightboxImage(lightboxIndex - 1));
  if (lightboxNext) lightboxNext.addEventListener("click", () => showLightboxImage(lightboxIndex + 1));

  qsa("[data-close-lightbox]", lightbox || document).forEach((el) => {
    el.addEventListener("click", closeLightbox);
  });

  /* Keyboard shortcuts for modals & lightbox */
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      setMenuOpen(false);
      if (enquiryModal && !enquiryModal.hidden) closeEnquiryModal();
      if (lightbox && !lightbox.hidden) closeLightbox();
    }
    if (lightbox && !lightbox.hidden) {
      if (e.key === "ArrowLeft") showLightboxImage(lightboxIndex - 1);
      if (e.key === "ArrowRight") showLightboxImage(lightboxIndex + 1);
    }
  });
})();
