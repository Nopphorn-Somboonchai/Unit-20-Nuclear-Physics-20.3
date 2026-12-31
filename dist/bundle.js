(() => {
  // src/shared/config.js
  var STORAGE_NAMESPACE = "u20_3_";
  var APP_CONFIG = {
    appName: "Physics Unit 20.3\u201320.4: Nuclear Reactions and Radiation Protection",
    projectName: "Unit-20-Nuclear-Physics-20.3",
    version: "0.1.0",
    standardVersion: "v1.13.0",
    courseCode: "\u0E2733206",
    courseName: "\u0E1F\u0E34\u0E2A\u0E34\u0E01\u0E2A\u0E4C 6 (\u0E21.6)",
    chapterNumber: 20,
    sectionNumber: "20.3\u201320.4",
    chapterTitleTh: "\u0E1F\u0E34\u0E2A\u0E34\u0E01\u0E2A\u0E4C\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E23\u0E4C (20.3\u201320.4 \u0E1B\u0E0F\u0E34\u0E01\u0E34\u0E23\u0E34\u0E22\u0E32\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E23\u0E4C\u0E41\u0E25\u0E30\u0E01\u0E32\u0E23\u0E1B\u0E49\u0E2D\u0E07\u0E01\u0E31\u0E19\u0E23\u0E31\u0E07\u0E2A\u0E35)",
    chapterTitleEn: "Nuclear Physics: 20.3\u201320.4 Nuclear Reactions and Radiation Protection",
    schoolName: "\u0E42\u0E23\u0E07\u0E40\u0E23\u0E35\u0E22\u0E19\u0E2B\u0E49\u0E2D\u0E07\u0E2A\u0E2D\u0E19\u0E28\u0E36\u0E01\u0E29\u0E32 \u0E43\u0E19\u0E1E\u0E23\u0E30\u0E2D\u0E38\u0E1B\u0E16\u0E31\u0E21\u0E20\u0E4C\u0E2F",
    author: "Nopphorn Somboonchai",
    /**
     * Feature availability. P01 delivers the learning content, P02 adds the simulations (SIM01,
     * SIM02, SIM03 and the INFO01 infographic) and P03 adds PRA01 (20-question practice)
     * and EXAM01 (5-question timed practice exam).
     */
    features: Object.freeze({
      learning: Object.freeze({ available: true, phase: "P01" }),
      simulations: Object.freeze({ available: true, phase: "P02" }),
      practice: Object.freeze({ available: true, phase: "P03" }),
      exam: Object.freeze({ available: true, phase: "P03" })
    }),
    // --- P03 baseline values (Practice / Timed Exam), Owner-approved in P01 and used since P03. ---
    minRollNumber: 1,
    maxRollNumber: 40,
    numericAnswerTolerance: 0.03,
    // ±3% by default; a question may set its own (0 = every digit, decision R2-D03)
    massTolerance: 0.01,
    // ±1% for energies calculated from atomic masses (decision O-06)
    exam: {
      durationMinutes: 15,
      totalQuestions: 5,
      maxScore: 10,
      scorePerQuestion: 2,
      passingScore: 6,
      // 60%
      tolerancePercent: 3
      // ±3% for general numeric answers; ±1% from atomic masses; A and Z are exact
    },
    storageKeys: {
      examResult: `${STORAGE_NAMESPACE}exam_latest_result`,
      examSession: `${STORAGE_NAMESPACE}exam_active_session`,
      userPreferences: `${STORAGE_NAMESPACE}user_prefs`
    }
  };
  var ASSESSMENT_SETTINGS = Object.freeze({
    practiceQuestionCount: 20,
    practiceCategories: 3,
    examConceptQuestions: 3,
    examCalculationQuestions: 2,
    studentNumberRange: Object.freeze({
      min: APP_CONFIG.minRollNumber,
      max: APP_CONFIG.maxRollNumber
    }),
    maxGenerationRetries: 3,
    maxAnswerLength: 40,
    fullNameLength: Object.freeze({ min: 2, max: 60 }),
    classroomLength: Object.freeze({ min: 1, max: 20 })
  });

  // src/shared/constants.js
  var MEV_PER_U = 931.494;
  var KG_PER_U = 1660539e-33;
  var SPEED_OF_LIGHT = 2998e5;
  var ELEMENTARY_CHARGE_C = 1602e-22;
  var AVOGADRO = 602214e18;
  var NEUTRON_MASS_U = 1.008665;
  var ELECTRON_MASS_U = 549e-6;
  var LN2 = 0.693;
  var C14_HALF_LIFE_YEARS = 5730;
  var SECONDS_PER_DAY = 86400;

  // src/adapters/formula/katex-adapter.js
  var KaTeXAdapter = class {
    /**
     * Render LaTeX string into a target DOM element
     * @param {string} latex
     * @param {HTMLElement|string} elementOrId
     * @param {boolean} [displayMode=false]
     * @returns {boolean}
     */
    static render(latex, elementOrId, displayMode = false) {
      if (typeof document === "undefined") return false;
      const el3 = typeof elementOrId === "string" ? document.getElementById(elementOrId) : elementOrId;
      if (!el3) {
        console.warn(`[KaTeXAdapter] Target element "${elementOrId}" not found in DOM`);
        return false;
      }
      if (typeof window.katex === "undefined") {
        el3.textContent = latex;
        return false;
      }
      try {
        window.katex.render(latex, el3, {
          displayMode,
          throwOnError: false,
          strict: false,
          output: "htmlAndMathml"
        });
        return true;
      } catch (err) {
        console.error("[KaTeXAdapter] KaTeX render error:", err);
        el3.textContent = latex;
        return false;
      }
    }
    /**
     * Render LaTeX string to HTML string
     * @param {string} latex
     * @param {boolean} [displayMode=false]
     * @returns {string}
     */
    static renderToString(latex, displayMode = false) {
      if (typeof window === "undefined" || typeof window.katex === "undefined") {
        return latex;
      }
      try {
        return window.katex.renderToString(latex, {
          displayMode,
          throwOnError: false,
          strict: false,
          output: "htmlAndMathml"
        });
      } catch {
        return latex;
      }
    }
    /**
     * Safely scan and render all mathematical formulas in a container element
     * @param {HTMLElement|string} [container=document.body]
     */
    static renderAllMath(container = document.body) {
      if (typeof document === "undefined") return;
      const targetEl = typeof container === "string" ? document.getElementById(container) : container;
      if (!targetEl) return;
      if (typeof window !== "undefined" && typeof window.renderMathInElement === "function") {
        try {
          window.renderMathInElement(targetEl, {
            delimiters: [
              { left: "$$", right: "$$", display: true },
              { left: "\\[", right: "\\]", display: true },
              { left: "\\(", right: "\\)", display: false },
              { left: "$", right: "$", display: false }
            ],
            ignoredTags: ["script", "noscript", "style", "textarea", "pre", "code", "input", "select", "option"],
            throwOnError: false,
            strict: false,
            errorColor: "#ef4444"
          });
        } catch (err) {
          console.warn("[KaTeXAdapter] renderMathInElement failed:", err);
        }
      }
    }
  };

  // src/adapters/ui/tab-navigator.js
  var SECTION_IDS = Object.freeze(["home", "learn", "simulations", "practice", "exam"]);
  var LEARN_TAB_IDS = Object.freeze(["part-a", "part-b", "part-c", "part-d", "part-e"]);
  var TAB_ACTIVE_CLASS = "flex-1 min-w-[160px] text-center py-2.5 text-xs md:text-sm font-bold rounded-lg transition-all duration-200 bg-white text-blue-600 shadow-sm cursor-pointer";
  var TAB_INACTIVE_CLASS = "flex-1 min-w-[160px] text-center py-2.5 text-xs md:text-sm font-bold rounded-lg transition-all duration-200 text-slate-500 hover:text-slate-800 hover:bg-slate-200/50 cursor-pointer";
  var TabNavigatorAdapter = class {
    static currentSection = "home";
    static currentLearnTab = "part-a";
    /**
     * Switch between primary sections.
     * @param {'home'|'learn'|'simulations'|'practice'|'exam'} targetSection
     * @param {{ focus?: boolean }} [options] - Move focus to the section heading (default true).
     * @throws {RangeError} For an unknown section id.
     */
    static showSection(targetSection, { focus = true } = {}) {
      if (!SECTION_IDS.includes(targetSection)) {
        throw new RangeError(`Unknown section: "${targetSection}"`);
      }
      this.currentSection = targetSection;
      if (typeof document === "undefined") return;
      SECTION_IDS.forEach((sec) => {
        const el3 = document.getElementById(`sec-${sec}`);
        if (el3) el3.classList.toggle("hidden", sec !== targetSection);
      });
      document.querySelectorAll("[data-nav-target]").forEach((btn) => {
        if (btn.dataset.navTarget === targetSection) {
          btn.setAttribute("aria-current", "page");
        } else {
          btn.removeAttribute("aria-current");
        }
      });
      this.setMobileMenuOpen(false);
      if (targetSection === "learn") {
        this.switchLearnTab(this.currentLearnTab);
      }
      if (typeof requestAnimationFrame === "function") {
        requestAnimationFrame(() => {
          const activeContainer = document.getElementById(`sec-${targetSection}`);
          if (activeContainer) KaTeXAdapter.renderAllMath(activeContainer);
        });
      }
      if (focus) {
        window.scrollTo({ top: 0, behavior: "auto" });
        const heading = document.querySelector(`#sec-${targetSection} h2`);
        if (heading) heading.focus({ preventScroll: true });
      }
    }
    /**
     * Switch between the 5 Learn sub-tabs (PART A–E).
     * @param {'part-a'|'part-b'|'part-c'|'part-d'|'part-e'} tabId
     * @throws {RangeError} For an unknown tab id.
     */
    static switchLearnTab(tabId) {
      if (!LEARN_TAB_IDS.includes(tabId)) {
        throw new RangeError(`Unknown learn tab: "${tabId}"`);
      }
      this.currentLearnTab = tabId;
      if (typeof document === "undefined") return;
      LEARN_TAB_IDS.forEach((key) => {
        const btn = document.getElementById(`btn-tab-${key}`);
        const content = document.getElementById(`learn-tab-${key}`);
        const isActive = key === tabId;
        if (btn) {
          btn.className = isActive ? TAB_ACTIVE_CLASS : TAB_INACTIVE_CLASS;
          btn.setAttribute("aria-selected", String(isActive));
        }
        if (content) content.classList.toggle("hidden", !isActive);
      });
      if (typeof requestAnimationFrame === "function") {
        requestAnimationFrame(() => {
          const content = document.getElementById(`learn-tab-${tabId}`);
          if (content) KaTeXAdapter.renderAllMath(content);
        });
      }
    }
    /** Open a specific PART of the Learn section from anywhere (e.g. a Home card). */
    static openLearnPart(tabId) {
      this.switchLearnTab(tabId);
      this.showSection("learn");
    }
    /**
     * Open the Simulations section at one card (e.g. from a link in the lesson).
     * @param {string} cardId - The id of the card; its heading is `<cardId>-title`.
     * @throws {RangeError} For an unknown card.
     */
    static openSimulation(cardId) {
      const heading = document.getElementById(`${cardId}-title`);
      if (!heading) throw new RangeError(`Unknown simulation: "${cardId}"`);
      this.showSection("simulations", { focus: false });
      document.getElementById(cardId).scrollIntoView({ block: "start" });
      heading.focus({ preventScroll: true });
    }
    static setMobileMenuOpen(isOpen) {
      if (typeof document === "undefined") return;
      const mobileMenu = document.getElementById("mobile-menu");
      if (mobileMenu) mobileMenu.classList.toggle("hidden", !isOpen);
      const toggle = document.getElementById("btn-mobile-menu");
      if (toggle) toggle.setAttribute("aria-expanded", String(Boolean(isOpen)));
    }
    static toggleMobileMenu() {
      if (typeof document === "undefined") return;
      const mobileMenu = document.getElementById("mobile-menu");
      if (mobileMenu) this.setMobileMenuOpen(mobileMenu.classList.contains("hidden"));
    }
    static init() {
      if (typeof window !== "undefined") {
        window.showSection = (sectionId) => this.showSection(sectionId);
        window.switchLearnTab = (tabId) => this.switchLearnTab(tabId);
        window.openLearnPart = (tabId) => this.openLearnPart(tabId);
        window.openSimulation = (cardId) => this.openSimulation(cardId);
        window.toggleMobileMenu = () => this.toggleMobileMenu();
      }
      this.showSection("home", { focus: false });
    }
  };

  // src/physics/units.js
  function requireFiniteNumber(value, name) {
    if (typeof value !== "number" || !Number.isFinite(value)) {
      throw new TypeError(`${name} must be a finite number (received: ${String(value)})`);
    }
    return value;
  }
  function requirePositive(value, name) {
    requireFiniteNumber(value, name);
    if (value <= 0) {
      throw new RangeError(`${name} must be greater than zero (received: ${value})`);
    }
    return value;
  }
  function requireNonNegative(value, name) {
    requireFiniteNumber(value, name);
    if (value < 0) {
      throw new RangeError(`${name} must not be negative (received: ${value})`);
    }
    return value;
  }
  function requireInteger(value, name) {
    requireFiniteNumber(value, name);
    if (!Number.isInteger(value)) {
      throw new TypeError(`${name} must be an integer (received: ${value})`);
    }
    return value;
  }

  // src/physics/dating.js
  var lambdaFromHalfLife = (halfLife) => LN2 / requirePositive(halfLife, "halfLife");
  function remainingRatio(time, halfLife) {
    requireNonNegative(time, "time");
    requirePositive(halfLife, "halfLife");
    const halvings = time / halfLife;
    return Number.isInteger(halvings) ? 1 / 2 ** halvings : Math.exp(-lambdaFromHalfLife(halfLife) * time);
  }
  function ageFromRatio(ratio, halfLife) {
    requirePositive(ratio, "ratio");
    if (ratio > 1) throw new RangeError(`ratio must not be more than 1 (received: ${ratio})`);
    const halvings = -Math.log2(ratio);
    if (Math.abs(halvings - Math.round(halvings)) < 1e-9) return Math.round(halvings) * requirePositive(halfLife, "halfLife") + 0;
    return Math.log(1 / ratio) / lambdaFromHalfLife(halfLife);
  }

  // src/physics/reaction-data.js
  var nuclide = (id, A, Z, mass2) => Object.freeze({ id, A, Z, mass: mass2 });
  var PARTICLES = Object.freeze(Object.fromEntries([
    nuclide("n", 1, 0, NEUTRON_MASS_U),
    nuclide("e+", 0, 1, ELECTRON_MASS_U),
    nuclide("nu", 0, 0, 0),
    nuclide("H-1", 1, 1, 1.007825),
    nuclide("H-2", 2, 1, 2.014102),
    nuclide("H-3", 3, 1, 3.016049),
    nuclide("He-3", 3, 2, 3.016029),
    nuclide("He-4", 4, 2, 4.002603),
    nuclide("Be-9", 9, 4, 9.012183),
    nuclide("Be-10", 10, 4, 10.013535),
    nuclide("N-14", 14, 7, 14.003074),
    nuclide("N-15", 15, 7, 15.000109),
    nuclide("O-17", 17, 8, 16.999132),
    nuclide("Ne-20", 20, 10, 19.99244),
    nuclide("Ca-40", 40, 20, 39.962591),
    nuclide("Kr-92", 92, 36, 91.926173),
    nuclide("Ba-141", 141, 56, 140.914403),
    nuclide("U-235", 235, 92, 235.04393),
    nuclide("Pu-239", 239, 94, 239.052164)
  ].map((item) => [item.id, item])));
  var reaction = (id, type, nameTh, sourceTh, reactants, products, extraElectrons = 0) => Object.freeze({ id, type, nameTh, sourceTh, reactants: Object.freeze(reactants), products: Object.freeze(products), extraElectrons });
  var REACTIONS = Object.freeze([
    reaction(
      "u235-ba-kr",
      "fission",
      "\u0E1F\u0E34\u0E0A\u0E0A\u0E31\u0E19\u0E02\u0E2D\u0E07\u0E22\u0E39\u0E40\u0E23\u0E40\u0E19\u0E35\u0E22\u0E21-235",
      "\u0E15\u0E31\u0E27\u0E2D\u0E22\u0E48\u0E32\u0E07 20.10 \u0E2B\u0E19\u0E49\u0E32 166",
      [["n", 1], ["U-235", 1]],
      [["Ba-141", 1], ["Kr-92", 1], ["n", 3]]
    ),
    reaction(
      "d-t",
      "fusion",
      "\u0E1F\u0E34\u0E27\u0E0A\u0E31\u0E19\u0E14\u0E34\u0E27\u0E40\u0E17\u0E2D\u0E40\u0E23\u0E35\u0E22\u0E21\u2013\u0E17\u0E23\u0E34\u0E40\u0E17\u0E35\u0E22\u0E21",
      "\u0E15\u0E31\u0E27\u0E2D\u0E22\u0E48\u0E32\u0E07 20.11 \u0E2B\u0E19\u0E49\u0E32 173",
      [["H-2", 1], ["H-3", 1]],
      [["He-4", 1], ["n", 1]]
    ),
    reaction(
      "d-d-he3",
      "fusion",
      "\u0E1F\u0E34\u0E27\u0E0A\u0E31\u0E19\u0E14\u0E34\u0E27\u0E40\u0E17\u0E2D\u0E40\u0E23\u0E35\u0E22\u0E21\u0E44\u0E14\u0E49\u0E2E\u0E35\u0E40\u0E25\u0E35\u0E22\u0E21-3",
      "\u0E01\u0E32\u0E23\u0E17\u0E14\u0E25\u0E2D\u0E07\u0E02\u0E2D\u0E07\u0E42\u0E2D\u0E25\u0E34\u0E41\u0E1F\u0E19 \u0E2B\u0E19\u0E49\u0E32 171",
      [["H-2", 2]],
      [["He-3", 1], ["n", 1]]
    ),
    reaction(
      "d-d-t",
      "fusion",
      "\u0E1F\u0E34\u0E27\u0E0A\u0E31\u0E19\u0E14\u0E34\u0E27\u0E40\u0E17\u0E2D\u0E40\u0E23\u0E35\u0E22\u0E21\u0E44\u0E14\u0E49\u0E17\u0E23\u0E34\u0E40\u0E17\u0E35\u0E22\u0E21",
      "\u0E01\u0E32\u0E23\u0E17\u0E14\u0E25\u0E2D\u0E07\u0E02\u0E2D\u0E07\u0E42\u0E2D\u0E25\u0E34\u0E41\u0E1F\u0E19 \u0E2B\u0E19\u0E49\u0E32 171",
      [["H-2", 2]],
      [["H-3", 1], ["H-1", 1]]
    ),
    reaction(
      "ne-ne",
      "fusion",
      "\u0E1F\u0E34\u0E27\u0E0A\u0E31\u0E19\u0E19\u0E35\u0E2D\u0E2D\u0E19-20",
      "\u0E41\u0E1A\u0E1A\u0E1D\u0E36\u0E01\u0E2B\u0E31\u0E14 20.3 \u0E02\u0E49\u0E2D 3",
      [["Ne-20", 2]],
      [["Ca-40", 1]]
    ),
    reaction(
      "h-he",
      "fusion",
      "\u0E44\u0E2E\u0E42\u0E14\u0E23\u0E40\u0E08\u0E19 4 \u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E2A\u0E23\u0E27\u0E21\u0E40\u0E1B\u0E47\u0E19\u0E2E\u0E35\u0E40\u0E25\u0E35\u0E22\u0E21 (\u0E14\u0E27\u0E07\u0E2D\u0E32\u0E17\u0E34\u0E15\u0E22\u0E4C)",
      "\u0E41\u0E1A\u0E1A\u0E1D\u0E36\u0E01\u0E2B\u0E31\u0E14 20.3 \u0E02\u0E49\u0E2D 4",
      [["H-1", 4]],
      [["He-4", 1], ["e+", 2], ["nu", 2]],
      2
    ),
    reaction(
      "alpha-n14",
      "transmutation",
      "\u0E2D\u0E19\u0E38\u0E20\u0E32\u0E04\u0E41\u0E2D\u0E25\u0E1F\u0E32\u0E0A\u0E19\u0E44\u0E19\u0E42\u0E15\u0E23\u0E40\u0E08\u0E19-14",
      "\u0E01\u0E32\u0E23\u0E17\u0E14\u0E25\u0E2D\u0E07\u0E02\u0E2D\u0E07\u0E23\u0E31\u0E17\u0E40\u0E17\u0E2D\u0E23\u0E4C\u0E1F\u0E2D\u0E23\u0E4C\u0E14\u0E41\u0E25\u0E30\u0E41\u0E1A\u0E25\u0E47\u0E01\u0E40\u0E01\u0E15 \u0E2B\u0E19\u0E49\u0E32 161",
      [["N-14", 1], ["He-4", 1]],
      [["O-17", 1], ["H-1", 1]]
    )
  ]);
  var EXTRA_REACTIONS = Object.freeze([
    reaction(
      "n14-d",
      "transmutation",
      "\u0E14\u0E34\u0E27\u0E40\u0E17\u0E2D\u0E23\u0E2D\u0E19\u0E0A\u0E19\u0E44\u0E19\u0E42\u0E15\u0E23\u0E40\u0E08\u0E19-14",
      "\u0E41\u0E1A\u0E1A\u0E1D\u0E36\u0E01\u0E2B\u0E31\u0E14 20.3 \u0E02\u0E49\u0E2D 1",
      [["N-14", 1], ["H-2", 1]],
      [["N-15", 1], ["H-1", 1]]
    ),
    reaction(
      "be9-d",
      "transmutation",
      "\u0E14\u0E34\u0E27\u0E40\u0E17\u0E2D\u0E23\u0E2D\u0E19\u0E0A\u0E19\u0E40\u0E1A\u0E23\u0E34\u0E25\u0E40\u0E25\u0E35\u0E22\u0E21-9",
      "\u0E1B\u0E31\u0E0D\u0E2B\u0E32\u0E17\u0E49\u0E32\u0E22\u0E1A\u0E17\u0E17\u0E35\u0E48 20 \u0E02\u0E49\u0E2D 31",
      [["Be-9", 1], ["H-2", 1]],
      [["Be-10", 1], ["H-1", 1]]
    ),
    reaction(
      "pp-1",
      "fusion",
      "\u0E42\u0E1B\u0E23\u0E15\u0E2D\u0E19\u2013\u0E42\u0E1B\u0E23\u0E15\u0E2D\u0E19 \u0E02\u0E31\u0E49\u0E19\u0E17\u0E35\u0E48 1",
      "\u0E1B\u0E31\u0E0D\u0E2B\u0E32\u0E17\u0E49\u0E32\u0E22\u0E1A\u0E17\u0E17\u0E35\u0E48 20 \u0E02\u0E49\u0E2D 33",
      [["H-1", 2]],
      [["H-2", 1], ["e+", 1], ["nu", 1]],
      1
    ),
    reaction(
      "pp-2",
      "fusion",
      "\u0E42\u0E1B\u0E23\u0E15\u0E2D\u0E19\u2013\u0E42\u0E1B\u0E23\u0E15\u0E2D\u0E19 \u0E02\u0E31\u0E49\u0E19\u0E17\u0E35\u0E48 2",
      "\u0E1B\u0E31\u0E0D\u0E2B\u0E32\u0E17\u0E49\u0E32\u0E22\u0E1A\u0E17\u0E17\u0E35\u0E48 20 \u0E02\u0E49\u0E2D 33",
      [["H-2", 1], ["H-1", 1]],
      [["He-3", 1]]
    ),
    reaction(
      "pp-3",
      "fusion",
      "\u0E42\u0E1B\u0E23\u0E15\u0E2D\u0E19\u2013\u0E42\u0E1B\u0E23\u0E15\u0E2D\u0E19 \u0E02\u0E31\u0E49\u0E19\u0E17\u0E35\u0E48 3",
      "\u0E1B\u0E31\u0E0D\u0E2B\u0E32\u0E17\u0E49\u0E32\u0E22\u0E1A\u0E17\u0E17\u0E35\u0E48 20 \u0E02\u0E49\u0E2D 33",
      [["He-3", 2]],
      [["He-4", 1], ["H-1", 2]]
    )
  ]);

  // src/physics/reactions.js
  var BY_ID = new Map([...REACTIONS, ...EXTRA_REACTIONS].map((item) => [item.id, item]));
  function getReaction(id) {
    const found = BY_ID.get(id);
    if (!found) throw new RangeError(`Unknown reaction: "${String(id)}"`);
    return found;
  }
  function particleOf(id) {
    if (!Object.hasOwn(PARTICLES, id)) throw new RangeError(`Unknown particle: "${String(id)}"`);
    return PARTICLES[id];
  }
  function sumOver(list, key) {
    return list.reduce((total, [id, count]) => total + particleOf(id)[key] * count, 0);
  }
  var energyMeVFromMass = (massDefectU) => requireFiniteNumber(massDefectU, "massDefectU") * MEV_PER_U;
  var joulesFromMeV = (mev) => requireFiniteNumber(mev, "mev") * 1e6 * ELEMENTARY_CHARGE_C;
  var energyFromMassKg = (massKg) => requireNonNegative(massKg, "massKg") * SPEED_OF_LIGHT ** 2;
  var massKgFromEnergy = (joules) => requireNonNegative(joules, "joules") / SPEED_OF_LIGHT ** 2;
  function analyseReaction(id) {
    const item = getReaction(id);
    const massBefore = sumOver(item.reactants, "mass");
    const massAfter = sumOver(item.products, "mass") + item.extraElectrons * ELECTRON_MASS_U;
    const massDefect = massBefore - massAfter;
    const energyMeV = energyMeVFromMass(massDefect);
    return Object.freeze({
      aBefore: sumOver(item.reactants, "A"),
      aAfter: sumOver(item.products, "A"),
      zBefore: sumOver(item.reactants, "Z"),
      zAfter: sumOver(item.products, "Z"),
      massBefore,
      massAfter,
      massDefect,
      energyMeV,
      perU: energyMeV / massBefore
    });
  }
  function thresholdKineticEnergyMeV(id) {
    const { reactants } = getReaction(id);
    const { energyMeV } = analyseReaction(id);
    if (energyMeV >= 0) return 0;
    if (reactants.length !== 2 || reactants.some(([, count]) => count !== 1)) {
      throw new RangeError(`Reaction "${id}" does not have one target and one projectile`);
    }
    const [target, projectile] = reactants.map(([particle]) => particleOf(particle).mass);
    return -energyMeV * (1 + projectile / target);
  }
  function solveUnknownProduct(before, after) {
    const total = (list, key) => list.reduce((sum, item) => sum + requireNonNegative(item[key], key), 0);
    const A = total(before, "A") - total(after, "A");
    const Z = total(before, "Z") - total(after, "Z");
    if (A < 1 || Z < 0 || Z > A) throw new RangeError(`No nucleus balances the equation (A = ${A}, Z = ${Z})`);
    return Object.freeze({ A, Z });
  }
  function nucleiInMass(grams, molarMassGrams) {
    return requireNonNegative(grams, "grams") / requirePositive(molarMassGrams, "molarMassGrams") * AVOGADRO;
  }
  function massOfNuclei(count, molarMassGrams) {
    return requireNonNegative(count, "count") / AVOGADRO * requirePositive(molarMassGrams, "molarMassGrams");
  }
  function reactionRate(powerW, energyPerReactionJ, efficiency = 1) {
    requirePositive(efficiency, "efficiency");
    if (efficiency > 1) throw new RangeError(`efficiency must not be more than 1 (received: ${efficiency})`);
    return requirePositive(powerW, "powerW") / (efficiency * requirePositive(energyPerReactionJ, "energyPerReactionJ"));
  }

  // src/physics/element-symbols.js
  var element = (Z, symbol, nameTh) => Object.freeze({ Z, symbol, nameTh });
  var ELEMENTS = Object.freeze([
    element(1, "H", "\u0E44\u0E2E\u0E42\u0E14\u0E23\u0E40\u0E08\u0E19"),
    element(2, "He", "\u0E2E\u0E35\u0E40\u0E25\u0E35\u0E22\u0E21"),
    element(3, "Li", "\u0E25\u0E34\u0E40\u0E17\u0E35\u0E22\u0E21"),
    element(4, "Be", "\u0E40\u0E1A\u0E23\u0E34\u0E25\u0E40\u0E25\u0E35\u0E22\u0E21"),
    element(5, "B", "\u0E42\u0E1A\u0E23\u0E2D\u0E19"),
    element(6, "C", "\u0E04\u0E32\u0E23\u0E4C\u0E1A\u0E2D\u0E19"),
    element(7, "N", "\u0E44\u0E19\u0E42\u0E15\u0E23\u0E40\u0E08\u0E19"),
    element(8, "O", "\u0E2D\u0E2D\u0E01\u0E0B\u0E34\u0E40\u0E08\u0E19"),
    element(10, "Ne", "\u0E19\u0E35\u0E2D\u0E2D\u0E19"),
    element(11, "Na", "\u0E42\u0E0B\u0E40\u0E14\u0E35\u0E22\u0E21"),
    element(12, "Mg", "\u0E41\u0E21\u0E01\u0E19\u0E35\u0E40\u0E0B\u0E35\u0E22\u0E21"),
    element(13, "Al", "\u0E2D\u0E30\u0E25\u0E39\u0E21\u0E34\u0E40\u0E19\u0E35\u0E22\u0E21"),
    element(15, "P", "\u0E1F\u0E2D\u0E2A\u0E1F\u0E2D\u0E23\u0E31\u0E2A"),
    element(16, "S", "\u0E01\u0E33\u0E21\u0E30\u0E16\u0E31\u0E19"),
    element(17, "Cl", null),
    element(19, "K", "\u0E42\u0E1E\u0E41\u0E17\u0E2A\u0E40\u0E0B\u0E35\u0E22\u0E21"),
    element(20, "Ca", "\u0E41\u0E04\u0E25\u0E40\u0E0B\u0E35\u0E22\u0E21"),
    element(21, "Sc", "\u0E2A\u0E41\u0E01\u0E19\u0E40\u0E14\u0E35\u0E22\u0E21"),
    element(26, "Fe", "\u0E40\u0E2B\u0E25\u0E47\u0E01"),
    element(27, "Co", "\u0E42\u0E04\u0E1A\u0E2D\u0E25\u0E15\u0E4C"),
    element(28, "Ni", "\u0E19\u0E34\u0E01\u0E40\u0E01\u0E34\u0E25"),
    element(36, "Kr", "\u0E04\u0E23\u0E34\u0E1B\u0E15\u0E2D\u0E19"),
    element(38, "Sr", null),
    element(48, "Cd", "\u0E41\u0E04\u0E14\u0E40\u0E21\u0E35\u0E22\u0E21"),
    element(53, "I", "\u0E44\u0E2D\u0E42\u0E2D\u0E14\u0E35\u0E19"),
    element(54, "Xe", "\u0E0B\u0E35\u0E19\u0E2D\u0E19"),
    element(55, "Cs", "\u0E0B\u0E35\u0E40\u0E0B\u0E35\u0E22\u0E21"),
    element(56, "Ba", "\u0E41\u0E1A\u0E40\u0E23\u0E35\u0E22\u0E21"),
    element(78, "Pt", "\u0E41\u0E1E\u0E25\u0E17\u0E34\u0E19\u0E31\u0E21"),
    element(79, "Au", "\u0E17\u0E2D\u0E07\u0E04\u0E33"),
    element(80, "Hg", "\u0E1B\u0E23\u0E2D\u0E17"),
    element(82, "Pb", "\u0E15\u0E30\u0E01\u0E31\u0E48\u0E27"),
    element(83, "Bi", "\u0E1A\u0E34\u0E2A\u0E21\u0E31\u0E17"),
    element(84, "Po", "\u0E1E\u0E2D\u0E42\u0E25\u0E40\u0E19\u0E35\u0E22\u0E21"),
    element(86, "Rn", "\u0E40\u0E23\u0E14\u0E2D\u0E19"),
    element(88, "Ra", "\u0E40\u0E23\u0E40\u0E14\u0E35\u0E22\u0E21"),
    element(89, "Ac", null),
    element(90, "Th", "\u0E17\u0E2D\u0E40\u0E23\u0E35\u0E22\u0E21"),
    element(91, "Pa", "\u0E42\u0E1E\u0E23\u0E41\u0E17\u0E01\u0E17\u0E34\u0E40\u0E19\u0E35\u0E22\u0E21"),
    element(92, "U", "\u0E22\u0E39\u0E40\u0E23\u0E40\u0E19\u0E35\u0E22\u0E21"),
    element(94, "Pu", "\u0E1E\u0E25\u0E39\u0E42\u0E17\u0E40\u0E19\u0E35\u0E22\u0E21"),
    element(95, "Am", "\u0E2D\u0E40\u0E21\u0E23\u0E34\u0E40\u0E0B\u0E35\u0E22\u0E21")
  ]);
  var BY_NUMBER = new Map(ELEMENTS.map((item) => [item.Z, item]));
  function elementOf(Z) {
    const found = BY_NUMBER.get(Z);
    if (!found) throw new RangeError(`Element with Z = ${String(Z)} is not in the textbook's section`);
    return found;
  }

  // src/utils/format.js
  function toSuperscriptExponent(exp) {
    const map = {
      "-": "\u207B",
      "0": "\u2070",
      "1": "\xB9",
      "2": "\xB2",
      "3": "\xB3",
      "4": "\u2074",
      "5": "\u2075",
      "6": "\u2076",
      "7": "\u2077",
      "8": "\u2078",
      "9": "\u2079"
    };
    return String(exp).split("").map((ch) => map[ch] || ch).join("");
  }
  function splitScientific(val, decimals) {
    const [mantissa, exponent] = val.toExponential(decimals).split("e");
    return { mantissa, exponent: Number(exponent) };
  }
  function requireNumber(num) {
    const val = Number(num);
    if (typeof num === "boolean" || num === null || num === void 0 || Number.isNaN(val)) {
      throw new TypeError(`Cannot format a non-numeric value: ${String(num)}`);
    }
    return val;
  }
  function formatSignificantWith(num, sigFigs, scientific, infinityText) {
    const val = requireNumber(num);
    if (!Number.isInteger(sigFigs) || sigFigs < 1 || sigFigs > 15) {
      throw new RangeError(`sigFigs must be an integer from 1 to 15 (received: ${sigFigs})`);
    }
    if (val === 0) return "0";
    if (!Number.isFinite(val)) return val > 0 ? infinityText : `-${infinityText}`;
    const absVal = Math.abs(val);
    if (absVal >= 0.01 && absVal < 1e4) {
      const fixed = val.toPrecision(sigFigs);
      return fixed.includes("e") ? String(Math.round(Number(fixed))) : fixed;
    }
    const { mantissa, exponent } = splitScientific(val, sigFigs - 1);
    return scientific(mantissa, exponent);
  }
  function formatLatexSignificant(num, sigFigs = 3) {
    return formatSignificantWith(
      num,
      sigFigs,
      (m, e) => `${m} \\times 10^{${e}}`,
      "\\infty"
    );
  }
  function formatSignificant(num, sigFigs = 3) {
    return formatSignificantWith(
      num,
      sigFigs,
      (m, e) => `${m} \xD7 10${toSuperscriptExponent(e)}`,
      "\u221E"
    );
  }

  // src/application/nuclide-format.js
  var nuclearSymbolLatex = ({ symbol, Z, A, excited = false }) => `{}^{${A}}_{${Z}}\\text{${symbol}}${excited ? "^{*}" : ""}`;
  var nucleusLatex = ({ A, Z }, { excited = false } = {}) => nuclearSymbolLatex({ symbol: elementOf(Z).symbol, Z, A, excited });
  function particleLatex(id) {
    if (id === "n") return "{}^{1}_{0}\\text{n}";
    if (id === "e+") return "{}^{0}_{+1}\\text{e}";
    if (id === "nu") return "\\nu_e";
    const { A, Z } = particleOf(id);
    return nucleusLatex({ A, Z });
  }
  var sideLatex = (list) => list.map(([id, count]) => `${count > 1 ? count : ""}${particleLatex(id)}`).join(" + ");
  var reactionLatex = ({ reactants, products }) => `${sideLatex(reactants)} \\rightarrow ${sideLatex(products)}`;
  var quantityLatex = (value, figures, unitLatex = "") => `${formatLatexSignificant(value, figures)}${unitLatex ? `\\ ${unitLatex}` : ""}`;

  // src/application/worked-examples.js
  var mass = (value) => `${value.toFixed(6)}\\ \\text{u}`;
  var massSum = (list) => list.map(([id, count]) => `${count > 1 ? `${count}\\times ` : ""}${particleOf(id).mass.toFixed(6)}`).join(" + ");
  function energySteps(id) {
    const reaction2 = getReaction(id);
    const result = analyseReaction(id);
    return {
      result,
      given: [...new Set([...reaction2.reactants, ...reaction2.products].map(([particle]) => particle))].map((particle) => `m(${particleLatex(particle)}) = ${mass(particleOf(particle).mass)}`),
      steps: [
        { labelTh: "\u0E21\u0E27\u0E25\u0E23\u0E27\u0E21\u0E01\u0E48\u0E2D\u0E19\u0E40\u0E01\u0E34\u0E14\u0E1B\u0E0F\u0E34\u0E01\u0E34\u0E23\u0E34\u0E22\u0E32", latex: `${massSum(reaction2.reactants)} = ${mass(result.massBefore)}` },
        { labelTh: "\u0E21\u0E27\u0E25\u0E23\u0E27\u0E21\u0E2B\u0E25\u0E31\u0E07\u0E40\u0E01\u0E34\u0E14\u0E1B\u0E0F\u0E34\u0E01\u0E34\u0E23\u0E34\u0E22\u0E32", latex: `${massSum(reaction2.products)} = ${mass(sumOver(reaction2.products, "mass"))}` },
        { labelTh: "\u0E21\u0E27\u0E25\u0E17\u0E35\u0E48\u0E25\u0E14\u0E25\u0E07", latex: `\\Delta m = ${result.massBefore.toFixed(6)} - ${result.massAfter.toFixed(6)} = ${mass(result.massDefect)}` },
        {
          labelTh: "\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E08\u0E32\u0E01\u0E21\u0E27\u0E25\u0E17\u0E35\u0E48\u0E25\u0E14\u0E25\u0E07 \u0E15\u0E32\u0E21\u0E2A\u0E21\u0E01\u0E32\u0E23 (20.11)",
          latex: `E = (\\Delta m)c^2 = (${mass(result.massDefect)})(${MEV_PER_U}\\ \\text{MeV/u}) = ${result.energyMeV.toFixed(2)}\\ \\text{MeV}`
        }
      ],
      answer: { ...result, latex: `E \\approx ${result.energyMeV.toFixed(2)}\\ \\text{MeV}` }
    };
  }
  function buildFission() {
    const data = energySteps("u235-ba-kr");
    return {
      titleTh: "\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E08\u0E32\u0E01\u0E1F\u0E34\u0E0A\u0E0A\u0E31\u0E19\u0E02\u0E2D\u0E07\u0E22\u0E39\u0E40\u0E23\u0E40\u0E19\u0E35\u0E22\u0E21-235",
      problemTh: "\u0E08\u0E07\u0E2B\u0E32\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E23\u0E4C\u0E17\u0E35\u0E48\u0E1B\u0E25\u0E14\u0E1B\u0E25\u0E48\u0E2D\u0E22\u0E2D\u0E2D\u0E01\u0E21\u0E32\u0E08\u0E32\u0E01\u0E1F\u0E34\u0E0A\u0E0A\u0E31\u0E19\u0E02\u0E2D\u0E07\u0E22\u0E39\u0E40\u0E23\u0E40\u0E19\u0E35\u0E22\u0E21-235 \u0E15\u0E32\u0E21\u0E1B\u0E0F\u0E34\u0E01\u0E34\u0E23\u0E34\u0E22\u0E32\u0E19\u0E35\u0E49",
      given: [reactionLatex(getReaction("u235-ba-kr")), ...data.given],
      steps: data.steps,
      answer: data.answer,
      notes: [
        {
          kind: "warning",
          textTh: "\u0E2B\u0E19\u0E31\u0E07\u0E2A\u0E37\u0E2D\u0E40\u0E23\u0E35\u0E22\u0E19\u0E15\u0E2D\u0E1A 173.20 MeV (\u0E43\u0E0A\u0E49\u0E21\u0E27\u0E25\u0E41\u0E1A\u0E40\u0E23\u0E35\u0E22\u0E21-141 \u0E40\u0E17\u0E48\u0E32\u0E01\u0E31\u0E1A 140.914494 u) \u0E40\u0E27\u0E47\u0E1A\u0E19\u0E35\u0E49\u0E43\u0E0A\u0E49\u0E21\u0E27\u0E25\u0E08\u0E32\u0E01\u0E15\u0E32\u0E23\u0E32\u0E07\u0E02\u0E2D\u0E07 NIST \u0E04\u0E37\u0E2D 140.914403 u \u0E41\u0E25\u0E30 1 u \u0E40\u0E17\u0E35\u0E22\u0E1A\u0E40\u0E17\u0E48\u0E32 931.494 MeV \u0E44\u0E14\u0E49 173.28 MeV \u0E15\u0E48\u0E32\u0E07\u0E01\u0E31\u0E19\u0E23\u0E49\u0E2D\u0E22\u0E25\u0E30 0.05"
        }
      ]
    };
  }
  function buildFusion() {
    const data = energySteps("d-t");
    return {
      titleTh: "\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E08\u0E32\u0E01\u0E1F\u0E34\u0E27\u0E0A\u0E31\u0E19\u0E02\u0E2D\u0E07\u0E14\u0E34\u0E27\u0E40\u0E17\u0E2D\u0E40\u0E23\u0E35\u0E22\u0E21\u0E01\u0E31\u0E1A\u0E17\u0E23\u0E34\u0E40\u0E17\u0E35\u0E22\u0E21",
      problemTh: "\u0E08\u0E07\u0E2B\u0E32\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E23\u0E4C\u0E17\u0E35\u0E48\u0E1B\u0E25\u0E14\u0E1B\u0E25\u0E48\u0E2D\u0E22\u0E2D\u0E2D\u0E01\u0E21\u0E32\u0E08\u0E32\u0E01\u0E1F\u0E34\u0E27\u0E0A\u0E31\u0E19\u0E15\u0E32\u0E21\u0E1B\u0E0F\u0E34\u0E01\u0E34\u0E23\u0E34\u0E22\u0E32\u0E19\u0E35\u0E49",
      given: [reactionLatex(getReaction("d-t")), ...data.given],
      steps: data.steps,
      answer: data.answer,
      notes: [{ kind: "info", textTh: "\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E15\u0E48\u0E2D\u0E21\u0E27\u0E25\u0E15\u0E31\u0E49\u0E07\u0E15\u0E49\u0E19\u0E1B\u0E23\u0E30\u0E21\u0E32\u0E13 3.50 MeV \u0E15\u0E48\u0E2D u \u0E21\u0E32\u0E01\u0E01\u0E27\u0E48\u0E32\u0E1F\u0E34\u0E0A\u0E0A\u0E31\u0E19\u0E43\u0E19\u0E15\u0E31\u0E27\u0E2D\u0E22\u0E48\u0E32\u0E07 20.10 (\u0E1B\u0E23\u0E30\u0E21\u0E32\u0E13 0.73 MeV \u0E15\u0E48\u0E2D u) \u0E23\u0E32\u0E27 4.8 \u0E40\u0E17\u0E48\u0E32" }]
    };
  }
  function buildBone() {
    const grams = 100;
    const molarMass = 12.011;
    const ratioAtDeath = 13e-13;
    const measured = 15;
    const carbon = nucleiInMass(grams, molarMass);
    const nuclei0 = carbon * ratioAtDeath;
    const lambdaPerSecond = lambdaFromHalfLife(C14_HALF_LIFE_YEARS * 3156e4);
    const activity0 = lambdaPerSecond * nuclei0;
    const age = ageFromRatio(measured / activity0, C14_HALF_LIFE_YEARS);
    return {
      titleTh: "\u0E2D\u0E32\u0E22\u0E38\u0E02\u0E2D\u0E07\u0E40\u0E28\u0E29\u0E01\u0E23\u0E30\u0E14\u0E39\u0E01\u0E2A\u0E31\u0E15\u0E27\u0E4C",
      problemTh: "\u0E40\u0E28\u0E29\u0E01\u0E23\u0E30\u0E14\u0E39\u0E01\u0E21\u0E35\u0E04\u0E32\u0E23\u0E4C\u0E1A\u0E2D\u0E19 100 \u0E01\u0E23\u0E31\u0E21 \u0E27\u0E31\u0E14\u0E01\u0E31\u0E21\u0E21\u0E31\u0E19\u0E15\u0E20\u0E32\u0E1E\u0E02\u0E2D\u0E07\u0E04\u0E32\u0E23\u0E4C\u0E1A\u0E2D\u0E19-14 \u0E44\u0E14\u0E49 15 \u0E40\u0E1A\u0E47\u0E01\u0E40\u0E04\u0E2D\u0E40\u0E23\u0E25 \u0E01\u0E23\u0E30\u0E14\u0E39\u0E01\u0E0A\u0E34\u0E49\u0E19\u0E19\u0E35\u0E49\u0E21\u0E35\u0E2D\u0E32\u0E22\u0E38\u0E40\u0E17\u0E48\u0E32\u0E43\u0E14 \u0E01\u0E33\u0E2B\u0E19\u0E14\u0E43\u0E2B\u0E49\u0E02\u0E13\u0E30\u0E2A\u0E31\u0E15\u0E27\u0E4C\u0E21\u0E35\u0E0A\u0E35\u0E27\u0E34\u0E15 \u0E2D\u0E31\u0E15\u0E23\u0E32\u0E2A\u0E48\u0E27\u0E19\u0E04\u0E32\u0E23\u0E4C\u0E1A\u0E2D\u0E19-14 \u0E15\u0E48\u0E2D\u0E04\u0E32\u0E23\u0E4C\u0E1A\u0E2D\u0E19-12 \u0E40\u0E17\u0E48\u0E32\u0E01\u0E31\u0E1A 1.3 \xD7 10\u207B\xB9\xB2 \u0E41\u0E25\u0E30 1 \u0E1B\u0E35 \u0E40\u0E17\u0E48\u0E32\u0E01\u0E31\u0E1A 3.156 \xD7 10\u2077 \u0E27\u0E34\u0E19\u0E32\u0E17\u0E35",
      given: [`A = ${measured}\\ \\text{Bq}`, `\\dfrac{N(\\text{C-14})}{N(\\text{C-12})} = ${quantityLatex(ratioAtDeath, 2)}`, `T_{\\frac{1}{2}} = ${C14_HALF_LIFE_YEARS}\\ \\text{year}`],
      steps: [
        { labelTh: "\u0E08\u0E33\u0E19\u0E27\u0E19\u0E2D\u0E30\u0E15\u0E2D\u0E21\u0E04\u0E32\u0E23\u0E4C\u0E1A\u0E2D\u0E19\u0E43\u0E19 100 \u0E01\u0E23\u0E31\u0E21 (\u0E21\u0E27\u0E25\u0E15\u0E48\u0E2D\u0E42\u0E21\u0E25\u0E02\u0E2D\u0E07\u0E04\u0E32\u0E23\u0E4C\u0E1A\u0E2D\u0E19\u0E18\u0E23\u0E23\u0E21\u0E0A\u0E32\u0E15\u0E34 12.011 \u0E01\u0E23\u0E31\u0E21)", latex: `N_{\\text{C}} = \\dfrac{(${grams})(${quantityLatex(AVOGADRO, 4)})}{${molarMass}} = ${quantityLatex(carbon, 4)}` },
        { labelTh: "\u0E08\u0E33\u0E19\u0E27\u0E19\u0E04\u0E32\u0E23\u0E4C\u0E1A\u0E2D\u0E19-14 \u0E02\u0E13\u0E30\u0E2A\u0E31\u0E15\u0E27\u0E4C\u0E21\u0E35\u0E0A\u0E35\u0E27\u0E34\u0E15", latex: `N_0 = (${quantityLatex(ratioAtDeath, 2)})N_{\\text{C}} = ${quantityLatex(nuclei0, 3)}` },
        { labelTh: "\u0E04\u0E48\u0E32\u0E04\u0E07\u0E15\u0E31\u0E27\u0E01\u0E32\u0E23\u0E2A\u0E25\u0E32\u0E22", latex: `\\lambda = \\dfrac{${LN2}}{(${C14_HALF_LIFE_YEARS})(3.156 \\times 10^{7}\\ \\text{s})} = ${quantityLatex(lambdaPerSecond, 3, "\\text{s}^{-1}")}` },
        { labelTh: "\u0E01\u0E31\u0E21\u0E21\u0E31\u0E19\u0E15\u0E20\u0E32\u0E1E\u0E02\u0E13\u0E30\u0E21\u0E35\u0E0A\u0E35\u0E27\u0E34\u0E15", latex: `A_0 = \\lambda N_0 = ${activity0.toFixed(1)}\\ \\text{Bq}` },
        { labelTh: "\u0E2D\u0E32\u0E22\u0E38 \u0E08\u0E32\u0E01 A = A\u2080e^(\u2212\u03BBt)", latex: `t = \\dfrac{1}{\\lambda}\\ln\\dfrac{A_0}{A} = \\dfrac{T_{\\frac{1}{2}}}{${LN2}}\\ln\\dfrac{${activity0.toFixed(1)}}{${measured}} \\approx ${Math.round(age / 100) * 100}\\ \\text{year}` }
      ],
      answer: { age, activity0, latex: `t \\approx ${quantityLatex(age, 2, "\\text{year}")}` },
      notes: [{ kind: "warning", textTh: "\u0E04\u0E39\u0E48\u0E21\u0E37\u0E2D\u0E04\u0E23\u0E39\u0E15\u0E2D\u0E1A 2962 \u0E1B\u0E35 \u0E40\u0E1E\u0E23\u0E32\u0E30\u0E43\u0E0A\u0E49\u0E21\u0E27\u0E25\u0E15\u0E48\u0E2D\u0E42\u0E21\u0E25 14 \u0E01\u0E23\u0E31\u0E21\u0E01\u0E31\u0E1A\u0E04\u0E32\u0E23\u0E4C\u0E1A\u0E2D\u0E19\u0E17\u0E31\u0E49\u0E07\u0E01\u0E49\u0E2D\u0E19 \u0E04\u0E32\u0E23\u0E4C\u0E1A\u0E2D\u0E19\u0E40\u0E01\u0E37\u0E2D\u0E1A\u0E17\u0E31\u0E49\u0E07\u0E2B\u0E21\u0E14\u0E40\u0E1B\u0E47\u0E19\u0E04\u0E32\u0E23\u0E4C\u0E1A\u0E2D\u0E19-12 \u0E08\u0E36\u0E07\u0E15\u0E49\u0E2D\u0E07\u0E43\u0E0A\u0E49 12.011 \u0E01\u0E23\u0E31\u0E21" }]
    };
  }
  function buildShip() {
    const now = 16;
    const measured = 13;
    const age = ageFromRatio(measured / now, C14_HALF_LIFE_YEARS);
    return {
      titleTh: "\u0E2D\u0E32\u0E22\u0E38\u0E02\u0E2D\u0E07\u0E44\u0E21\u0E49\u0E08\u0E32\u0E01\u0E0B\u0E32\u0E01\u0E40\u0E23\u0E37\u0E2D\u0E42\u0E1A\u0E23\u0E32\u0E13",
      problemTh: "\u0E44\u0E21\u0E49\u0E08\u0E32\u0E01\u0E40\u0E23\u0E37\u0E2D\u0E42\u0E1A\u0E23\u0E32\u0E13\u0E21\u0E35\u0E01\u0E31\u0E21\u0E21\u0E31\u0E19\u0E15\u0E20\u0E32\u0E1E\u0E02\u0E2D\u0E07\u0E04\u0E32\u0E23\u0E4C\u0E1A\u0E2D\u0E19-14 \u0E40\u0E17\u0E48\u0E32\u0E01\u0E31\u0E1A 13 \u0E40\u0E1A\u0E47\u0E01\u0E40\u0E04\u0E2D\u0E40\u0E23\u0E25 \u0E44\u0E21\u0E49\u0E0A\u0E19\u0E34\u0E14\u0E40\u0E14\u0E35\u0E22\u0E27\u0E01\u0E31\u0E19\u0E02\u0E13\u0E30\u0E21\u0E35\u0E0A\u0E35\u0E27\u0E34\u0E15\u0E27\u0E31\u0E14\u0E44\u0E14\u0E49 16 \u0E40\u0E1A\u0E47\u0E01\u0E40\u0E04\u0E2D\u0E40\u0E23\u0E25 \u0E2D\u0E32\u0E22\u0E38\u0E02\u0E2D\u0E07\u0E44\u0E21\u0E49\u0E40\u0E17\u0E48\u0E32\u0E43\u0E14",
      given: [`A = ${measured}\\ \\text{Bq}`, `A_0 = ${now}\\ \\text{Bq}`, `T_{\\frac{1}{2}} = ${C14_HALF_LIFE_YEARS}\\ \\text{year}`],
      steps: [
        { labelTh: "\u0E08\u0E31\u0E14\u0E23\u0E39\u0E1B\u0E2A\u0E21\u0E01\u0E32\u0E23 A = A\u2080e^(\u2212\u03BBt)", latex: "t = \\dfrac{1}{\\lambda}\\ln\\dfrac{A_0}{A} = \\dfrac{T_{\\frac{1}{2}}}{0.693}\\ln\\dfrac{A_0}{A}" },
        { labelTh: "\u0E41\u0E17\u0E19\u0E04\u0E48\u0E32", latex: `t = \\dfrac{${C14_HALF_LIFE_YEARS}\\ \\text{year}}{${LN2}}\\ln\\dfrac{${now}}{${measured}} = ${Math.round(age)}\\ \\text{year}` }
      ],
      answer: { age, latex: `t \\approx ${Math.round(age)}\\ \\text{year}` },
      notes: []
    };
  }
  function buildWood() {
    const ratio = 0.125;
    const age = ageFromRatio(ratio, C14_HALF_LIFE_YEARS);
    return {
      titleTh: "\u0E2D\u0E32\u0E22\u0E38\u0E02\u0E2D\u0E07\u0E40\u0E04\u0E23\u0E37\u0E48\u0E2D\u0E07\u0E43\u0E0A\u0E49\u0E44\u0E21\u0E49\u0E40\u0E01\u0E48\u0E32",
      problemTh: "\u0E2D\u0E31\u0E15\u0E23\u0E32\u0E2A\u0E48\u0E27\u0E19\u0E04\u0E32\u0E23\u0E4C\u0E1A\u0E2D\u0E19-14 \u0E15\u0E48\u0E2D\u0E04\u0E32\u0E23\u0E4C\u0E1A\u0E2D\u0E19-12 \u0E43\u0E19\u0E40\u0E04\u0E23\u0E37\u0E48\u0E2D\u0E07\u0E43\u0E0A\u0E49\u0E44\u0E21\u0E49\u0E40\u0E01\u0E48\u0E32\u0E40\u0E2B\u0E25\u0E37\u0E2D\u0E23\u0E49\u0E2D\u0E22\u0E25\u0E30 12.5 \u0E02\u0E2D\u0E07\u0E44\u0E21\u0E49\u0E17\u0E35\u0E48\u0E22\u0E31\u0E07\u0E21\u0E35\u0E0A\u0E35\u0E27\u0E34\u0E15 \u0E40\u0E04\u0E23\u0E37\u0E48\u0E2D\u0E07\u0E43\u0E0A\u0E49\u0E19\u0E35\u0E49\u0E21\u0E35\u0E2D\u0E32\u0E22\u0E38\u0E40\u0E17\u0E48\u0E32\u0E43\u0E14",
      given: ["\\dfrac{N}{N_0} = 12.5\\%", `T_{\\frac{1}{2}} = ${C14_HALF_LIFE_YEARS}\\ \\text{year}`],
      steps: [
        { labelTh: "\u0E40\u0E02\u0E35\u0E22\u0E19\u0E1B\u0E23\u0E34\u0E21\u0E32\u0E13\u0E17\u0E35\u0E48\u0E40\u0E2B\u0E25\u0E37\u0E2D\u0E43\u0E19\u0E23\u0E39\u0E1B 1/2\u207F", latex: "\\dfrac{N}{N_0} = \\dfrac{12.5}{100} = \\dfrac{1}{8} = \\dfrac{1}{2^3} \\quad\\Rightarrow\\quad n = 3" },
        { labelTh: "\u0E2D\u0E32\u0E22\u0E38\u0E40\u0E17\u0E48\u0E32\u0E01\u0E31\u0E1A n \u0E40\u0E17\u0E48\u0E32\u0E02\u0E2D\u0E07\u0E04\u0E23\u0E36\u0E48\u0E07\u0E0A\u0E35\u0E27\u0E34\u0E15", latex: `t = nT_{\\frac{1}{2}} = 3(${C14_HALF_LIFE_YEARS}\\ \\text{year}) = ${age}\\ \\text{year}` }
      ],
      answer: { age, latex: `t = ${age}\\ \\text{year}` },
      notes: []
    };
  }
  var BUILDERS = Object.freeze({
    "fission-u235": buildFission,
    "fusion-dt": buildFusion,
    "c14-bone": buildBone,
    "c14-ship": buildShip,
    "c14-wood": buildWood
  });
  var WORKED_EXAMPLE_IDS = Object.freeze(Object.keys(BUILDERS));
  function buildWorkedExample(id) {
    if (!Object.hasOwn(BUILDERS, id)) throw new RangeError(`Unknown worked example: "${String(id)}"`);
    return BUILDERS[id]();
  }

  // src/adapters/ui/worked-examples-ui.js
  var NOTE_STYLES = Object.freeze({
    info: {
      box: "bg-sky-50 border-sky-200 text-sky-900",
      icon: "fa-solid fa-circle-info text-sky-600"
    },
    warning: {
      box: "bg-amber-50 border-amber-300 text-amber-900",
      icon: "fa-solid fa-triangle-exclamation text-amber-600"
    }
  });
  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== void 0) node.textContent = text;
    return node;
  }
  var WorkedExamplesUIAdapter = class {
    /** Render every worked example placeholder found under `root`. */
    static renderAll(root = document) {
      root.querySelectorAll("[data-worked-example]").forEach((host) => this.renderExample(host));
    }
    /** @param {HTMLElement} host */
    static renderExample(host) {
      const id = host.dataset.workedExample;
      const label = host.dataset.exampleLabel || "\u0E15\u0E31\u0E27\u0E2D\u0E22\u0E48\u0E32\u0E07";
      let example;
      try {
        example = buildWorkedExample(id);
      } catch (err) {
        console.error("[WorkedExamplesUIAdapter]", err);
        host.replaceChildren(el("p", "text-sm text-red-700", `\u0E44\u0E21\u0E48\u0E2A\u0E32\u0E21\u0E32\u0E23\u0E16\u0E41\u0E2A\u0E14\u0E07\u0E15\u0E31\u0E27\u0E2D\u0E22\u0E48\u0E32\u0E07 "${id}" \u0E44\u0E14\u0E49`));
        return;
      }
      const title = el("h4", "text-base font-bold text-slate-900", `${label}: ${example.titleTh}`);
      const problem = el("p", "text-sm text-slate-700 leading-relaxed", example.problemTh);
      const givenList = el("ul", "flex flex-wrap gap-x-5 gap-y-1 text-sm text-slate-800");
      example.given.forEach((latex) => givenList.append(el("li", "", `\\(${latex}\\)`)));
      const givenBlock = el("div", "space-y-1");
      givenBlock.append(el("div", "text-xs font-bold text-slate-500 uppercase tracking-wide", "\u0E01\u0E33\u0E2B\u0E19\u0E14\u0E43\u0E2B\u0E49"), givenList);
      const stepList = el("ol", "space-y-2");
      example.steps.forEach((step, index) => {
        const item = el("li", "rounded-xl bg-slate-50 border border-slate-200 px-3 py-2");
        item.append(
          el("div", "text-xs font-bold text-slate-600", `${index + 1}. ${step.labelTh}`),
          el("div", "text-sm text-slate-900 overflow-x-auto", `\\[${step.latex}\\]`)
        );
        stepList.append(item);
      });
      const answer = el("div", "rounded-xl bg-emerald-50 border border-emerald-300 px-4 py-2");
      answer.append(
        el("div", "text-xs font-bold text-emerald-800", "\u0E04\u0E33\u0E15\u0E2D\u0E1A"),
        el("div", "text-sm text-emerald-950 overflow-x-auto", `\\[${example.answer.latex}\\]`)
      );
      const noteNodes = example.notes.map((note) => {
        const style = NOTE_STYLES[note.kind] ?? NOTE_STYLES.info;
        const box = el("div", `flex items-start gap-2 rounded-xl border px-3 py-2 text-xs leading-relaxed ${style.box}`);
        const icon2 = el("i", `${style.icon} mt-0.5`);
        icon2.setAttribute("aria-hidden", "true");
        box.append(icon2, el("span", "", note.textTh));
        return box;
      });
      host.replaceChildren(title, problem, givenBlock, stepList, answer, ...noteNodes);
    }
  };

  // src/adapters/ui/scroll-regions.js
  var CANDIDATE_SELECTOR = ".overflow-x-auto, .katex-display";
  var FOCUSABLE_SELECTOR = [
    "a[href]",
    "button:not([disabled])",
    "input:not([disabled])",
    "select:not([disabled])",
    "textarea:not([disabled])",
    "summary",
    '[tabindex]:not([tabindex="-1"])'
  ].join(",");
  var MANAGED_ATTRIBUTE = "data-scroll-region";
  var OVERFLOW_TOLERANCE_PX = 1;
  var EQUATION_REGION_LABEL = "\u0E2A\u0E21\u0E01\u0E32\u0E23 \u0E40\u0E25\u0E37\u0E48\u0E2D\u0E19\u0E14\u0E39\u0E14\u0E49\u0E32\u0E19\u0E02\u0E49\u0E32\u0E07\u0E44\u0E14\u0E49";
  var GENERIC_REGION_LABEL = "\u0E40\u0E19\u0E37\u0E49\u0E2D\u0E2B\u0E32 \u0E40\u0E25\u0E37\u0E48\u0E2D\u0E19\u0E14\u0E39\u0E14\u0E49\u0E32\u0E19\u0E02\u0E49\u0E32\u0E07\u0E44\u0E14\u0E49";
  var initialised = false;
  var refreshScheduled = false;
  function isOverflowing(element2) {
    return element2.scrollWidth - element2.clientWidth > OVERFLOW_TOLERANCE_PX;
  }
  function hasKeyboardAccess(element2) {
    return element2.matches(FOCUSABLE_SELECTOR) || element2.querySelector(FOCUSABLE_SELECTOR) !== null;
  }
  function describeRegion(element2) {
    const caption = element2.querySelector("table > caption");
    const captionText = caption ? caption.textContent.trim() : "";
    if (captionText) return { role: "region", label: captionText };
    if (element2.classList.contains("katex-display")) return { role: "group", label: EQUATION_REGION_LABEL };
    return { role: "group", label: GENERIC_REGION_LABEL };
  }
  function enable(element2) {
    const { role, label } = describeRegion(element2);
    element2.setAttribute("tabindex", "0");
    element2.setAttribute("role", role);
    element2.setAttribute("aria-label", label);
    element2.setAttribute(MANAGED_ATTRIBUTE, "");
  }
  function disable(element2) {
    element2.removeAttribute("tabindex");
    element2.removeAttribute("role");
    element2.removeAttribute("aria-label");
    element2.removeAttribute(MANAGED_ATTRIBUTE);
  }
  function update(element2) {
    const managed = element2.hasAttribute(MANAGED_ATTRIBUTE);
    if (isOverflowing(element2)) {
      if (!managed && !hasKeyboardAccess(element2) && !element2.hasAttribute("role")) enable(element2);
    } else if (managed && document.activeElement !== element2) {
      disable(element2);
    }
  }
  var ScrollRegionsAdapter = class {
    /**
     * Evaluate every scroll container under `root` and add or remove its keyboard access.
     * @param {ParentNode} [root=document]
     */
    static refresh(root = document) {
      if (typeof document === "undefined") return;
      root.querySelectorAll(CANDIDATE_SELECTOR).forEach(update);
    }
    /** Coalesce bursts of layout changes into one refresh per animation frame. */
    static scheduleRefresh() {
      if (refreshScheduled || typeof requestAnimationFrame !== "function") return;
      refreshScheduled = true;
      requestAnimationFrame(() => {
        refreshScheduled = false;
        this.refresh();
      });
    }
    /** Start keeping scroll containers keyboard-accessible. Safe to call more than once. */
    static init() {
      if (typeof document === "undefined" || initialised) return;
      initialised = true;
      window.addEventListener("resize", () => this.scheduleRefresh());
      window.addEventListener("load", () => this.scheduleRefresh());
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(() => this.scheduleRefresh());
        document.fonts.addEventListener?.("loadingdone", () => this.scheduleRefresh());
      }
      if (typeof MutationObserver === "function") {
        new MutationObserver(() => this.scheduleRefresh()).observe(document.body, {
          childList: true,
          subtree: true,
          attributes: true,
          attributeFilter: ["class", "hidden"]
        });
      }
      this.scheduleRefresh();
    }
  };

  // src/adapters/canvas/canvas-renderer.js
  var CanvasRenderer = class {
    /**
     * @param {HTMLCanvasElement} canvas
     */
    constructor(canvas) {
      if (!canvas || !(canvas instanceof HTMLCanvasElement)) {
        throw new Error("[CanvasRenderer] Valid HTMLCanvasElement is required");
      }
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.dpr = typeof window !== "undefined" && window.devicePixelRatio || 1;
      this.onResize = null;
      this.resize();
      this._handleResize = () => {
        this.resize();
        if (typeof this.onResize === "function") {
          this.onResize();
        }
      };
      if (typeof window !== "undefined") {
        window.addEventListener("resize", this._handleResize);
      }
      if (typeof ResizeObserver !== "undefined") {
        this._resizeObserver = new ResizeObserver((entries) => {
          for (const entry of entries) {
            const { width, height } = entry.contentRect;
            if (width > 0 && height > 0) {
              if (Math.abs(width - this.width) > 1 || Math.abs(height - this.height) > 1) {
                this.resize();
                if (typeof this.onResize === "function") {
                  this.onResize();
                }
              }
            }
          }
        });
        this._resizeObserver.observe(this.canvas);
      }
    }
    resize() {
      const rect = this.canvas.getBoundingClientRect();
      const width = Math.round(rect.width) || this.canvas.clientWidth || 800;
      const height = Math.round(rect.height) || this.canvas.clientHeight || 380;
      this.width = width;
      this.height = height;
      const targetWidth = Math.floor(width * this.dpr);
      const targetHeight = Math.floor(height * this.dpr);
      if (this.canvas.width !== targetWidth || this.canvas.height !== targetHeight) {
        this.canvas.width = targetWidth;
        this.canvas.height = targetHeight;
      }
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }
    clear(bgColor = "#090D16") {
      this.ctx.fillStyle = bgColor;
      this.ctx.fillRect(0, 0, this.width, this.height);
    }
    drawLine(x1, y1, x2, y2, color = "#FFFFFF", lineWidth = 1, dash = []) {
      this.ctx.save();
      this.ctx.beginPath();
      this.ctx.strokeStyle = color;
      this.ctx.lineWidth = lineWidth;
      if (dash.length > 0) this.ctx.setLineDash(dash);
      this.ctx.moveTo(x1, y1);
      this.ctx.lineTo(x2, y2);
      this.ctx.stroke();
      this.ctx.restore();
    }
    drawArrow(x1, y1, x2, y2, color = "#3B82F6", lineWidth = 2, headSize = 7) {
      const angle = Math.atan2(y2 - y1, x2 - x1);
      this.ctx.save();
      this.ctx.beginPath();
      this.ctx.strokeStyle = color;
      this.ctx.fillStyle = color;
      this.ctx.lineWidth = lineWidth;
      this.ctx.moveTo(x1, y1);
      this.ctx.lineTo(x2, y2);
      this.ctx.stroke();
      this.ctx.beginPath();
      this.ctx.moveTo(x2, y2);
      this.ctx.lineTo(
        x2 - headSize * Math.cos(angle - Math.PI / 6),
        y2 - headSize * Math.sin(angle - Math.PI / 6)
      );
      this.ctx.lineTo(
        x2 - headSize * Math.cos(angle + Math.PI / 6),
        y2 - headSize * Math.sin(angle + Math.PI / 6)
      );
      this.ctx.closePath();
      this.ctx.fill();
      this.ctx.restore();
    }
    drawRoundedRect(x, y, w, h, r = 8, { fill = null, stroke = null, lineWidth = 1 } = {}) {
      const radius = Math.min(r, w / 2, h / 2);
      const ctx = this.ctx;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(x + radius, y);
      ctx.arcTo(x + w, y, x + w, y + h, radius);
      ctx.arcTo(x + w, y + h, x, y + h, radius);
      ctx.arcTo(x, y + h, x, y, radius);
      ctx.arcTo(x, y, x + w, y, radius);
      ctx.closePath();
      if (fill) {
        ctx.fillStyle = fill;
        ctx.fill();
      }
      if (stroke) {
        ctx.strokeStyle = stroke;
        ctx.lineWidth = lineWidth;
        ctx.stroke();
      }
      ctx.restore();
    }
    drawLabel(text, x, y, {
      font = "12px Prompt, Sarabun, sans-serif",
      color = "#F8FAFC",
      align = "center",
      bgColor = null,
      borderColor = null,
      padding = 4
    } = {}) {
      const ctx = this.ctx;
      ctx.save();
      ctx.font = font;
      ctx.textAlign = align;
      ctx.textBaseline = "middle";
      if (bgColor || borderColor) {
        const metrics = ctx.measureText(text);
        const textWidth = metrics.width;
        const textHeight = 14;
        let rectX = x - textWidth / 2 - padding;
        if (align === "left") rectX = x - padding;
        if (align === "right") rectX = x - textWidth - padding;
        this.drawRoundedRect(
          rectX,
          y - textHeight / 2 - padding / 2,
          textWidth + padding * 2,
          textHeight + padding,
          5,
          { fill: bgColor, stroke: borderColor, lineWidth: 1 }
        );
      }
      ctx.fillStyle = color;
      ctx.fillText(text, x, y);
      ctx.restore();
    }
    drawStackedLabel(lines, x, y, {
      font = "11px Prompt, Sarabun, sans-serif",
      color = "#F8FAFC",
      align = "center",
      lineHeight = 15,
      bgColor = null,
      padding = 4
    } = {}) {
      if (!lines || lines.length === 0) return;
      const ctx = this.ctx;
      ctx.save();
      ctx.font = font;
      ctx.textAlign = align;
      ctx.textBaseline = "middle";
      const totalHeight = lines.length * lineHeight;
      const startY = y - totalHeight / 2 + lineHeight / 2;
      if (bgColor) {
        let maxWidth = 0;
        for (const line of lines) {
          const w = ctx.measureText(line).width;
          if (w > maxWidth) maxWidth = w;
        }
        let rectX = x - maxWidth / 2 - padding;
        if (align === "left") rectX = x - padding;
        if (align === "right") rectX = x - maxWidth - padding;
        this.drawRoundedRect(
          rectX,
          y - totalHeight / 2 - padding / 2,
          maxWidth + padding * 2,
          totalHeight + padding,
          6,
          { fill: bgColor }
        );
      }
      ctx.fillStyle = color;
      lines.forEach((line, idx) => {
        ctx.fillText(line, x, startY + idx * lineHeight);
      });
      ctx.restore();
    }
    destroy() {
      if (typeof window !== "undefined") {
        window.removeEventListener("resize", this._handleResize);
      }
      if (this._resizeObserver) {
        this._resizeObserver.disconnect();
      }
    }
  };

  // src/adapters/canvas/chain-plotter.js
  var COLORS = Object.freeze({
    background: "#090D16",
    panel: "#0f172a",
    panelBorder: "#1e293b",
    axis: "#cbd5e1",
    tick: "#94a3b8",
    title: "#67e8f9",
    bar: "#22d3ee",
    current: "#fbbf24",
    start: "#f472b6"
  });
  var FONT_UI = "Prompt, Sarabun, sans-serif";
  var FONT_MONO = "Fira Code, monospace";
  var ChainPlotter = class {
    /** @param {import('./canvas-renderer.js').CanvasRenderer} renderer */
    constructor(renderer) {
      this.r = renderer;
    }
    render(snapshot) {
      const { width, height } = this.r;
      const compact = width < 480;
      const pad = compact ? 8 : 14;
      const left = pad + 12;
      const right = width - pad - 12;
      const top = pad + 58;
      const bottom = height - pad - 44;
      this.r.clear(COLORS.background);
      this.r.drawRoundedRect(pad, pad, width - 2 * pad, height - 2 * pad, 10, { fill: COLORS.panel, stroke: COLORS.panelBorder });
      this.r.drawLabel("\u0E08\u0E33\u0E19\u0E27\u0E19\u0E19\u0E34\u0E27\u0E15\u0E23\u0E2D\u0E19\u0E43\u0E19\u0E41\u0E15\u0E48\u0E25\u0E30\u0E23\u0E38\u0E48\u0E19", pad + 10, pad + 16, { font: `bold ${compact ? 11 : 12}px ${FONT_UI}`, color: COLORS.title, align: "left" });
      this.r.drawLabel(`k = ${snapshot.text.k}`, right, pad + 16, { font: `bold ${compact ? 11 : 12}px ${FONT_MONO}`, color: COLORS.current, align: "right" });
      const slot = (right - left) / (snapshot.maxGenerations + 1);
      const tallest = Math.max(...snapshot.bars.map((bar) => bar.neutrons), snapshot.bars[0].neutrons);
      for (let n = 0; n <= snapshot.maxGenerations; n += 1) {
        const x = left + n * slot + slot / 2;
        this.r.drawLabel(String(n), x, bottom + 14, { font: `${compact ? 9.5 : 11}px ${FONT_MONO}`, color: COLORS.tick });
        const bar = snapshot.bars[n];
        if (!bar) continue;
        const barHeight = Math.max(2, (bottom - top) * bar.neutrons / tallest);
        const fill = n === snapshot.generation ? COLORS.current : n === 0 ? COLORS.start : COLORS.bar;
        this.r.drawRoundedRect(x - slot * 0.35, bottom - barHeight, slot * 0.7, barHeight, 3, { fill });
        if (!compact || n === 0 || n === snapshot.generation) {
          this.r.drawLabel(bar.text, x, bottom - barHeight - 11, { font: `${compact ? 9 : 10}px ${FONT_MONO}`, color: COLORS.axis, align: compact && n === snapshot.maxGenerations ? "right" : "center" });
        }
      }
      this.r.drawLine(left, bottom, right, bottom, COLORS.axis, 1.2);
      this.r.drawLabel("\u0E23\u0E38\u0E48\u0E19\u0E02\u0E2D\u0E07\u0E19\u0E34\u0E27\u0E15\u0E23\u0E2D\u0E19", (left + right) / 2, bottom + 31, { font: `${compact ? 10.5 : 11.5}px ${FONT_UI}`, color: COLORS.tick });
    }
  };

  // src/physics/chain-reaction.js
  var CHAIN_MODEL = Object.freeze({
    neutronsPerFission: 2.5,
    fissionChanceModerated: 0.8,
    fissionChanceUnmoderated: 0.3,
    startNeutrons: 100,
    maxGenerations: 10
  });
  function requireShare(value, name) {
    requireFiniteNumber(value, name);
    if (value < 0 || value > 1) throw new RangeError(`${name} must be from 0 to 1 (received: ${value})`);
    return value;
  }
  function multiplicationFactor({ rodAbsorption, moderator }) {
    requireShare(rodAbsorption, "rodAbsorption");
    const chance = moderator ? CHAIN_MODEL.fissionChanceModerated : CHAIN_MODEL.fissionChanceUnmoderated;
    return (1 - rodAbsorption) * chance * CHAIN_MODEL.neutronsPerFission;
  }
  function chainGenerations({ rodAbsorption, moderator, generations, startNeutrons = CHAIN_MODEL.startNeutrons }) {
    requireInteger(generations, "generations");
    if (generations < 0 || generations > CHAIN_MODEL.maxGenerations) {
      throw new RangeError(`generations must be from 0 to ${CHAIN_MODEL.maxGenerations} (received: ${generations})`);
    }
    requirePositive(startNeutrons, "startNeutrons");
    const k = multiplicationFactor({ rodAbsorption, moderator });
    const perNeutron = k / CHAIN_MODEL.neutronsPerFission;
    return Array.from({ length: generations + 1 }, (_, generation) => {
      const neutrons = startNeutrons * k ** generation;
      return Object.freeze({ generation, neutrons, fissions: neutrons * perNeutron });
    });
  }
  function chainState(k) {
    requireFiniteNumber(k, "k");
    if (Math.abs(k - 1) < 1e-9) return "steady";
    return k > 1 ? "growing" : "dying";
  }

  // src/application/chain-explorer.js
  var ROD = Object.freeze({ min: 0, max: 100, step: 10, initial: 0 });
  var MAX_GENERATIONS = CHAIN_MODEL.maxGenerations;
  var STATE_TH = Object.freeze({
    growing: "\u0E1B\u0E0F\u0E34\u0E01\u0E34\u0E23\u0E34\u0E22\u0E32\u0E25\u0E39\u0E01\u0E42\u0E0B\u0E48\u0E40\u0E1E\u0E34\u0E48\u0E21\u0E02\u0E36\u0E49\u0E19\u0E40\u0E23\u0E37\u0E48\u0E2D\u0E22 \u0E46",
    steady: "\u0E1B\u0E0F\u0E34\u0E01\u0E34\u0E23\u0E34\u0E22\u0E32\u0E25\u0E39\u0E01\u0E42\u0E0B\u0E48\u0E04\u0E07\u0E15\u0E31\u0E27 (\u0E41\u0E1A\u0E1A\u0E17\u0E35\u0E48\u0E40\u0E04\u0E23\u0E37\u0E48\u0E2D\u0E07\u0E1B\u0E0F\u0E34\u0E01\u0E23\u0E13\u0E4C\u0E15\u0E49\u0E2D\u0E07\u0E01\u0E32\u0E23)",
    dying: "\u0E1B\u0E0F\u0E34\u0E01\u0E34\u0E23\u0E34\u0E22\u0E32\u0E25\u0E39\u0E01\u0E42\u0E0B\u0E48\u0E04\u0E48\u0E2D\u0E22 \u0E46 \u0E2B\u0E22\u0E38\u0E14"
  });
  var DEFAULT_STATE = Object.freeze({ rodPercent: ROD.initial, moderator: true, generation: 0 });
  function countText(value) {
    if (value === 0) return "0";
    if (value >= 1e6 || value < 0.01) return formatSignificant(value, 3);
    return value >= 100 ? Math.round(value).toLocaleString("en-US") : String(Number(value.toPrecision(3)));
  }
  function buildSnapshot({ rodPercent, moderator, generation }) {
    const rodAbsorption = rodPercent / 100;
    const k = multiplicationFactor({ rodAbsorption, moderator });
    const course = chainGenerations({ rodAbsorption, moderator, generations: generation });
    const fissions = course.slice(0, generation).reduce((sum, item) => sum + item.fissions, 0);
    const perFissionJ = joulesFromMeV(analyseReaction("u235-ba-kr").energyMeV);
    const state = chainState(k);
    const neutrons = course[generation].neutrons;
    return Object.freeze({
      rodPercent,
      moderator,
      generation,
      maxGenerations: MAX_GENERATIONS,
      k,
      state,
      bars: Object.freeze(course.map((item) => Object.freeze({ generation: item.generation, neutrons: item.neutrons, text: countText(item.neutrons) }))),
      fissions,
      energyJ: fissions * perFissionJ,
      text: Object.freeze({
        k: k.toFixed(2),
        generation: `${generation} \u0E08\u0E32\u0E01 ${MAX_GENERATIONS}`,
        neutrons: `${countText(neutrons)} \u0E15\u0E31\u0E27`,
        fissions: `${countText(fissions)} \u0E04\u0E23\u0E31\u0E49\u0E07`,
        energy: fissions === 0 ? "0 J" : `${formatSignificant(fissions * perFissionJ, 3)} J`,
        state: STATE_TH[state]
      }),
      summaryTh: `${moderator ? "\u0E21\u0E35" : "\u0E44\u0E21\u0E48\u0E21\u0E35"}\u0E15\u0E31\u0E27\u0E2B\u0E19\u0E48\u0E27\u0E07\u0E19\u0E34\u0E27\u0E15\u0E23\u0E2D\u0E19 \u0E41\u0E17\u0E48\u0E07\u0E04\u0E27\u0E1A\u0E04\u0E38\u0E21\u0E08\u0E31\u0E1A\u0E19\u0E34\u0E27\u0E15\u0E23\u0E2D\u0E19\u0E23\u0E49\u0E2D\u0E22\u0E25\u0E30 ${rodPercent} \u0E04\u0E48\u0E32 k = ${k.toFixed(2)} ${STATE_TH[state]} \u0E23\u0E38\u0E48\u0E19\u0E17\u0E35\u0E48 ${generation} \u0E21\u0E35\u0E19\u0E34\u0E27\u0E15\u0E23\u0E2D\u0E19\u0E40\u0E09\u0E25\u0E35\u0E48\u0E22 ${countText(neutrons)} \u0E15\u0E31\u0E27`
    });
  }
  var ChainExplorer = class {
    constructor({ plotter = null, onUpdate = null } = {}) {
      this.plotter = plotter;
      this.onUpdate = onUpdate;
      this._apply(DEFAULT_STATE);
    }
    /** @param {number} percent - 0 to 100 in steps of 10. A new setting restarts the reaction. */
    setRod(percent) {
      if (!Number.isInteger(percent) || percent < ROD.min || percent > ROD.max || percent % ROD.step !== 0) {
        throw new RangeError(`rod must be ${ROD.min}\u2013${ROD.max} in steps of ${ROD.step} (received: ${String(percent)})`);
      }
      this._apply({ ...this.state, rodPercent: percent, generation: 0 });
    }
    toggleModerator() {
      this._apply({ ...this.state, moderator: !this.state.moderator, generation: 0 });
    }
    /** One more generation; does nothing after the last one. */
    step() {
      if (this.state.generation < MAX_GENERATIONS) this._apply({ ...this.state, generation: this.state.generation + 1 });
    }
    runAll() {
      this._apply({ ...this.state, generation: MAX_GENERATIONS });
    }
    reset() {
      this._apply(DEFAULT_STATE);
    }
    getSnapshot() {
      return this.snapshot;
    }
    render() {
      this.plotter?.render?.(this.snapshot);
    }
    /** @private */
    _apply(state) {
      this.snapshot = buildSnapshot(state);
      this.state = state;
      this.render();
      this.onUpdate?.(this.snapshot);
    }
  };

  // src/adapters/ui/chain-explorer-ui.js
  var ChainExplorerUIAdapter = class {
    /** @returns {ChainExplorer | null} The explorer, or null when `#sim01` is absent. */
    static init(root = document) {
      const host = root.getElementById("sim01");
      if (!host) return null;
      const canvas = host.querySelector("#sim01-canvas");
      const moderator = host.querySelector("#sim01-moderator");
      const moderatorLabel = host.querySelector("#sim01-moderator-label");
      const rod = host.querySelector("#sim01-rod");
      const rodLabel = host.querySelector("#sim01-rod-label");
      const stepButton = host.querySelector("#sim01-step");
      const description = host.querySelector("#sim01-description");
      rod.min = String(ROD.min);
      rod.max = String(ROD.max);
      rod.step = String(ROD.step);
      const showSnapshot = (snapshot) => {
        moderator.setAttribute("aria-pressed", String(snapshot.moderator));
        moderatorLabel.textContent = snapshot.moderator ? "\u0E21\u0E35\u0E15\u0E31\u0E27\u0E2B\u0E19\u0E48\u0E27\u0E07\u0E19\u0E34\u0E27\u0E15\u0E23\u0E2D\u0E19" : "\u0E44\u0E21\u0E48\u0E21\u0E35\u0E15\u0E31\u0E27\u0E2B\u0E19\u0E48\u0E27\u0E07\u0E19\u0E34\u0E27\u0E15\u0E23\u0E2D\u0E19";
        rod.value = String(snapshot.rodPercent);
        rod.setAttribute("aria-valuetext", `\u0E23\u0E49\u0E2D\u0E22\u0E25\u0E30 ${snapshot.rodPercent}`);
        rodLabel.textContent = `\u0E23\u0E49\u0E2D\u0E22\u0E25\u0E30 ${snapshot.rodPercent}`;
        stepButton.disabled = snapshot.generation >= snapshot.maxGenerations;
        host.querySelectorAll("[data-sim01-value]").forEach((el3) => {
          el3.textContent = snapshot.text[el3.dataset.sim01Value];
        });
        if (description.textContent !== snapshot.summaryTh) description.textContent = snapshot.summaryTh;
        canvas.setAttribute("aria-label", `\u0E01\u0E23\u0E32\u0E1F\u0E08\u0E33\u0E19\u0E27\u0E19\u0E19\u0E34\u0E27\u0E15\u0E23\u0E2D\u0E19\u0E43\u0E19\u0E41\u0E15\u0E48\u0E25\u0E30\u0E23\u0E38\u0E48\u0E19: ${snapshot.summaryTh}`);
      };
      let renderer = null;
      let plotter = null;
      try {
        renderer = new CanvasRenderer(canvas);
        plotter = new ChainPlotter(renderer);
      } catch (err) {
        console.warn("[ChainReaction] Canvas is not available; showing numbers only.", err);
      }
      const explorer = new ChainExplorer({ plotter, onUpdate: showSnapshot });
      if (renderer) renderer.onResize = () => explorer.render();
      moderator.addEventListener("click", () => explorer.toggleModerator());
      rod.addEventListener("input", () => explorer.setRod(Number(rod.value)));
      stepButton.addEventListener("click", () => explorer.step());
      host.querySelector("#sim01-run").addEventListener("click", () => explorer.runAll());
      host.querySelector("#sim01-reset").addEventListener("click", () => explorer.reset());
      return explorer;
    }
  };

  // src/adapters/canvas/reaction-plotter.js
  var COLORS2 = Object.freeze({
    background: "#090D16",
    panel: "#0f172a",
    panelBorder: "#1e293b",
    axis: "#cbd5e1",
    tick: "#94a3b8",
    title: "#67e8f9",
    fission: "#f472b6",
    fusion: "#22d3ee",
    transmutation: "#a78bfa",
    selected: "#fbbf24"
  });
  var FONT_UI2 = "Prompt, Sarabun, sans-serif";
  var FONT_MONO2 = "Fira Code, monospace";
  var ReactionPlotter = class {
    /** @param {import('./canvas-renderer.js').CanvasRenderer} renderer */
    constructor(renderer) {
      this.r = renderer;
    }
    render(snapshot) {
      const { width, height } = this.r;
      const compact = width < 480;
      const pad = compact ? 8 : 14;
      const labelWidth = compact ? 92 : 130;
      const zero = pad + labelWidth + 24;
      const right = width - pad - (compact ? 40 : 52);
      const top = pad + 36;
      const bottom = height - pad - 20;
      this.r.clear(COLORS2.background);
      this.r.drawRoundedRect(pad, pad, width - 2 * pad, height - 2 * pad, 10, { fill: COLORS2.panel, stroke: COLORS2.panelBorder });
      this.r.drawLabel("\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E15\u0E48\u0E2D\u0E21\u0E27\u0E25\u0E15\u0E31\u0E49\u0E07\u0E15\u0E49\u0E19 (MeV \u0E15\u0E48\u0E2D u)", pad + 10, pad + 16, { font: `bold ${compact ? 11 : 12}px ${FONT_UI2}`, color: COLORS2.title, align: "left" });
      const slot = (bottom - top) / snapshot.bars.length;
      const largest = Math.max(...snapshot.bars.map((bar) => bar.perU));
      snapshot.bars.forEach((bar, i) => {
        const y = top + i * slot + slot / 2;
        const chosen = bar.id === snapshot.reactionId;
        const thickness = Math.min(22, slot * 0.6);
        const length = Math.abs(bar.perU) / largest * (right - zero);
        const x = bar.perU >= 0 ? zero : zero - Math.min(20, Math.max(4, length));
        const barWidth = bar.perU >= 0 ? Math.max(2, length) : zero - x;
        this.r.drawRoundedRect(x, y - thickness / 2, barWidth, thickness, 3, {
          fill: chosen ? COLORS2.selected : COLORS2[bar.type],
          stroke: chosen ? "#FFFFFF" : null,
          lineWidth: 2
        });
        this.r.drawLabel(bar.labelTh, pad + 8, y, { font: `${chosen ? "bold " : ""}${compact ? 10 : 11.5}px ${FONT_UI2}`, color: chosen ? COLORS2.selected : COLORS2.axis, align: "left" });
        this.r.drawLabel(bar.text, zero + Math.max(0, bar.perU >= 0 ? length : 0) + 6, y, { font: `${chosen ? "bold " : ""}${compact ? 10 : 11}px ${FONT_MONO2}`, color: chosen ? COLORS2.selected : COLORS2.tick, align: "left" });
      });
      this.r.drawLine(zero, top, zero, bottom, COLORS2.axis, 1.2);
    }
  };

  // src/application/reaction-explorer.js
  var TYPE_TH = Object.freeze({
    fission: "\u0E1F\u0E34\u0E0A\u0E0A\u0E31\u0E19",
    fusion: "\u0E1F\u0E34\u0E27\u0E0A\u0E31\u0E19",
    transmutation: "\u0E1B\u0E0F\u0E34\u0E01\u0E34\u0E23\u0E34\u0E22\u0E32\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E23\u0E4C\u0E2D\u0E37\u0E48\u0E19"
  });
  var DEFAULT_REACTION_ID = "u235-ba-kr";
  var REACTION_CHOICES = Object.freeze(REACTIONS.map((item) => Object.freeze({ id: item.id, nameTh: item.nameTh, typeTh: TYPE_TH[item.type] })));
  var SHORT = Object.freeze({
    "u235-ba-kr": "\u0E1F\u0E34\u0E0A\u0E0A\u0E31\u0E19 U-235",
    "d-t": "D + T",
    "d-d-he3": "D + D \u2192 He-3",
    "d-d-t": "D + D \u2192 T",
    "ne-ne": "Ne + Ne",
    "h-he": "4H \u2192 He",
    "alpha-n14": "\u03B1 + N-14"
  });
  var BARS = Object.freeze(REACTIONS.map((item) => {
    const { perU } = analyseReaction(item.id);
    return Object.freeze({ id: item.id, type: item.type, labelTh: SHORT[item.id], perU, text: perU.toFixed(2) });
  }));
  function buildSnapshot2({ reactionId }) {
    const item = getReaction(reactionId);
    const result = analyseReaction(reactionId);
    const released = result.energyMeV > 0;
    const fissionPerU = analyseReaction("u235-ba-kr").perU;
    return Object.freeze({
      reactionId,
      type: item.type,
      released,
      bars: BARS,
      equationLatex: reactionLatex(item),
      result,
      text: Object.freeze({
        name: item.nameTh,
        type: TYPE_TH[item.type],
        source: item.sourceTh,
        aSum: `${result.aBefore} \u2192 ${result.aAfter}`,
        zSum: `${result.zBefore} \u2192 ${result.zAfter}`,
        massBefore: `${result.massBefore.toFixed(6)} u`,
        massAfter: `${result.massAfter.toFixed(6)} u`,
        massDefect: `${result.massDefect.toFixed(6)} u`,
        energy: `${result.energyMeV.toFixed(2)} MeV`,
        joules: `${formatSignificant(joulesFromMeV(result.energyMeV), 3)} J`,
        perU: `${result.perU.toFixed(2)} MeV \u0E15\u0E48\u0E2D u`,
        compare: released ? `${formatSignificant(result.perU / fissionPerU, 2)} \u0E40\u0E17\u0E48\u0E32\u0E02\u0E2D\u0E07\u0E1F\u0E34\u0E0A\u0E0A\u0E31\u0E19\u0E43\u0E19\u0E15\u0E31\u0E27\u0E2D\u0E22\u0E48\u0E32\u0E07 20.10` : "\u0E15\u0E49\u0E2D\u0E07\u0E23\u0E31\u0E1A\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E40\u0E02\u0E49\u0E32\u0E44\u0E1B"
      }),
      summaryTh: `${item.nameTh} \u0E1C\u0E25\u0E23\u0E27\u0E21\u0E40\u0E25\u0E02\u0E21\u0E27\u0E25 ${result.aBefore} \u0E41\u0E25\u0E30\u0E40\u0E25\u0E02\u0E2D\u0E30\u0E15\u0E2D\u0E21 ${result.zBefore} \u0E40\u0E17\u0E48\u0E32\u0E01\u0E31\u0E19\u0E17\u0E31\u0E49\u0E07\u0E01\u0E48\u0E2D\u0E19\u0E41\u0E25\u0E30\u0E2B\u0E25\u0E31\u0E07 \u0E21\u0E27\u0E25\u0E40\u0E1B\u0E25\u0E35\u0E48\u0E22\u0E19\u0E44\u0E1B ${result.massDefect.toFixed(6)} u ` + (released ? `\u0E08\u0E36\u0E07\u0E1B\u0E25\u0E14\u0E1B\u0E25\u0E48\u0E2D\u0E22\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19 ${result.energyMeV.toFixed(2)} MeV \u0E04\u0E34\u0E14\u0E40\u0E1B\u0E47\u0E19 ${result.perU.toFixed(2)} MeV \u0E15\u0E48\u0E2D\u0E21\u0E27\u0E25\u0E15\u0E31\u0E49\u0E07\u0E15\u0E49\u0E19 1 u` : `\u0E21\u0E27\u0E25\u0E2B\u0E25\u0E31\u0E07\u0E1B\u0E0F\u0E34\u0E01\u0E34\u0E23\u0E34\u0E22\u0E32\u0E21\u0E32\u0E01\u0E01\u0E27\u0E48\u0E32 \u0E08\u0E36\u0E07\u0E15\u0E49\u0E2D\u0E07\u0E43\u0E0A\u0E49\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19 ${Math.abs(result.energyMeV).toFixed(2)} MeV \u0E16\u0E49\u0E32\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E2A\u0E40\u0E1B\u0E49\u0E32\u0E2D\u0E22\u0E39\u0E48\u0E19\u0E34\u0E48\u0E07 \u0E2D\u0E19\u0E38\u0E20\u0E32\u0E04\u0E17\u0E35\u0E48\u0E22\u0E34\u0E07\u0E15\u0E49\u0E2D\u0E07\u0E21\u0E35\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E08\u0E25\u0E19\u0E4C\u0E2D\u0E22\u0E48\u0E32\u0E07\u0E19\u0E49\u0E2D\u0E22\u0E1B\u0E23\u0E30\u0E21\u0E32\u0E13 ${thresholdKineticEnergyMeV(reactionId).toFixed(2)} MeV \u0E40\u0E1E\u0E23\u0E32\u0E30\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E2A\u0E17\u0E35\u0E48\u0E44\u0E14\u0E49\u0E22\u0E31\u0E07\u0E15\u0E49\u0E2D\u0E07\u0E40\u0E04\u0E25\u0E37\u0E48\u0E2D\u0E19\u0E17\u0E35\u0E48\u0E15\u0E48\u0E2D\u0E15\u0E32\u0E21\u0E01\u0E32\u0E23\u0E2D\u0E19\u0E38\u0E23\u0E31\u0E01\u0E29\u0E4C\u0E42\u0E21\u0E40\u0E21\u0E19\u0E15\u0E31\u0E21`)
    });
  }
  var ReactionExplorer = class {
    constructor({ plotter = null, onUpdate = null } = {}) {
      this.plotter = plotter;
      this.onUpdate = onUpdate;
      this._apply({ reactionId: DEFAULT_REACTION_ID });
    }
    /** @param {string} reactionId - An id of `REACTION_CHOICES`. */
    select(reactionId) {
      if (!REACTION_CHOICES.some((choice) => choice.id === reactionId)) throw new RangeError(`Unknown reaction: "${String(reactionId)}"`);
      this._apply({ reactionId });
    }
    reset() {
      this._apply({ reactionId: DEFAULT_REACTION_ID });
    }
    getSnapshot() {
      return this.snapshot;
    }
    render() {
      this.plotter?.render?.(this.snapshot);
    }
    /** @private */
    _apply(state) {
      this.snapshot = buildSnapshot2(state);
      this.state = state;
      this.render();
      this.onUpdate?.(this.snapshot);
    }
  };

  // src/adapters/ui/nuclide-picker.js
  var CHIP_CLASS = "inline-flex items-center gap-1.5 min-h-[44px] rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-900 cursor-pointer hover:bg-slate-50 has-[:checked]:border-cyan-600 has-[:checked]:bg-cyan-50 has-[:checked]:font-bold";
  function buildNuclidePicker(host, { name, choices, onSelect }) {
    const radios = choices.map((choice) => {
      const label = document.createElement("label");
      label.className = CHIP_CLASS;
      label.title = choice.nameTh;
      const radio = document.createElement("input");
      radio.type = "radio";
      radio.name = name;
      radio.value = choice.id;
      radio.className = "h-4 w-4 shrink-0 accent-cyan-600";
      radio.setAttribute("aria-label", choice.nameTh);
      radio.addEventListener("change", () => {
        if (radio.checked) onSelect(choice.id);
      });
      const symbol = document.createElement("span");
      symbol.className = "font-mono";
      if (choice.A !== null) {
        const massNumber = document.createElement("sup");
        massNumber.textContent = String(choice.A);
        symbol.append(massNumber);
      }
      symbol.append(choice.element);
      label.append(radio, symbol);
      if (choice.captionTh) {
        const caption = document.createElement("span");
        caption.className = "text-[11px] font-mono text-slate-600";
        caption.textContent = choice.captionTh;
        label.append(caption);
      }
      host.append(label);
      return radio;
    });
    return {
      select(id) {
        for (const radio of radios) radio.checked = radio.value === id;
      }
    };
  }

  // src/adapters/ui/reaction-explorer-ui.js
  var ReactionExplorerUIAdapter = class {
    /** @returns {ReactionExplorer | null} The explorer, or null when `#sim02` is absent. */
    static init(root = document) {
      const host = root.getElementById("sim02");
      if (!host) return null;
      const canvas = host.querySelector("#sim02-canvas");
      const equation = host.querySelector("#sim02-equation");
      const description = host.querySelector("#sim02-description");
      const picker = buildNuclidePicker(host.querySelector("#sim02-reactions"), {
        name: "sim02-reaction",
        choices: REACTION_CHOICES.map((choice) => ({ id: choice.id, element: choice.nameTh, A: null, nameTh: choice.nameTh, captionTh: "" })),
        onSelect: (id) => explorer.select(id)
      });
      let shownEquation = "";
      const showSnapshot = (snapshot) => {
        picker.select(snapshot.reactionId);
        if (shownEquation !== snapshot.equationLatex) {
          shownEquation = snapshot.equationLatex;
          KaTeXAdapter.render(shownEquation, equation, true);
        }
        host.querySelectorAll("[data-sim02-value]").forEach((el3) => {
          el3.textContent = snapshot.text[el3.dataset.sim02Value];
        });
        if (description.textContent !== snapshot.summaryTh) description.textContent = snapshot.summaryTh;
        canvas.setAttribute("aria-label", `\u0E01\u0E23\u0E32\u0E1F\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E15\u0E48\u0E2D\u0E21\u0E27\u0E25\u0E02\u0E2D\u0E07\u0E1B\u0E0F\u0E34\u0E01\u0E34\u0E23\u0E34\u0E22\u0E32: ${snapshot.summaryTh}`);
      };
      let renderer = null;
      let plotter = null;
      try {
        renderer = new CanvasRenderer(canvas);
        plotter = new ReactionPlotter(renderer);
      } catch (err) {
        console.warn("[ReactionExplorer] Canvas is not available; showing numbers only.", err);
      }
      const explorer = new ReactionExplorer({ plotter, onUpdate: showSnapshot });
      if (renderer) renderer.onResize = () => explorer.render();
      if (typeof window !== "undefined" && document.readyState !== "complete") {
        window.addEventListener("load", () => KaTeXAdapter.render(shownEquation, equation, true));
      }
      host.querySelector("#sim02-reset").addEventListener("click", () => explorer.reset());
      return explorer;
    }
  };

  // src/adapters/canvas/decay-curve-plotter.js
  var COLORS3 = Object.freeze({
    background: "#090D16",
    panel: "#0f172a",
    panelBorder: "#1e293b",
    axis: "#cbd5e1",
    tick: "#94a3b8",
    grid: "rgba(148, 163, 184, 0.14)",
    title: "#67e8f9",
    curve: "#22d3ee",
    mark: "#f472b6",
    selected: "#fbbf24",
    labelBackground: "rgba(15, 23, 42, 0.92)"
  });
  var FONT_UI3 = "Prompt, Sarabun, sans-serif";
  var FONT_MONO3 = "Fira Code, monospace";
  var LABELLED_MARKS = 3;
  function plotArea(width, height) {
    const pad = width < 420 ? 8 : 14;
    return { left: pad + 46, right: width - pad - 16, top: pad + 44, bottom: height - pad - 62 };
  }
  function pointToCanvas({ halfLives, ratio }, maxHalfLives, { left, right, top, bottom }) {
    return { x: left + halfLives / maxHalfLives * (right - left), y: bottom - ratio * (bottom - top) };
  }
  function halfLivesAt({ width, height }, maxHalfLives, x) {
    const { left, right } = plotArea(width, height);
    return Math.max(0, Math.min(maxHalfLives, (x - left) / (right - left) * maxHalfLives));
  }
  var DecayCurvePlotter = class {
    /**
     * @param {import('./canvas-renderer.js').CanvasRenderer} renderer
     */
    constructor(renderer) {
      this.r = renderer;
      this.ctx = renderer.ctx;
    }
    resize() {
      this.r.resize();
    }
    destroy() {
      this.r.destroy();
    }
    /** @returns {{ width: number, height: number }} Canvas size in CSS px, for `halfLivesAt`. */
    get size() {
      return { width: this.r.width, height: this.r.height };
    }
    /**
     * @param {object} snapshot - From `DatingExplorer.getSnapshot()`.
     */
    render(snapshot) {
      const { width, height } = this.r;
      const compact = width < 420;
      const pad = compact ? 8 : 14;
      const area = plotArea(width, height);
      this.r.clear(COLORS3.background);
      this.r.drawRoundedRect(pad, pad, width - 2 * pad, height - 2 * pad, 10, { fill: COLORS3.panel, stroke: COLORS3.panelBorder });
      this.r.drawLabel(`\u0E01\u0E23\u0E32\u0E1F\u0E01\u0E32\u0E23\u0E2A\u0E25\u0E32\u0E22\u0E02\u0E2D\u0E07${snapshot.isCustom ? "\u0E18\u0E32\u0E15\u0E38 X" : snapshot.text.name}`, pad + 10, pad + 15, {
        font: `bold ${compact ? 11 : 12}px ${FONT_UI3}`,
        color: COLORS3.title,
        align: "left"
      });
      this.#drawAxes(snapshot, area, compact);
      this.#drawMarks(snapshot, area, compact);
      this.#drawCurve(snapshot, area);
      this.#drawSelected(snapshot, area, compact);
    }
    #drawAxes(snapshot, area, compact) {
      const { left, right, top, bottom } = area;
      const max = snapshot.maxHalfLives;
      const tickFont = `${compact ? 9.5 : 10.5}px ${FONT_MONO3}`;
      for (const ratio of [0, 0.25, 0.5, 0.75, 1]) {
        const { y } = pointToCanvas({ halfLives: 0, ratio }, max, area);
        this.r.drawLine(left, y, right, y, COLORS3.grid, 1);
        this.r.drawLine(left - 4, y, left, y, COLORS3.tick, 1);
        this.r.drawLabel(String(ratio), left - 8, y, { font: tickFont, color: COLORS3.tick, align: "right" });
      }
      for (let n = 0; n <= max; n += 1) {
        const { x } = pointToCanvas({ halfLives: n, ratio: 0 }, max, area);
        this.r.drawLine(x, bottom, x, bottom + 4, COLORS3.tick, 1);
        if (!(max > 5 && compact) || n % 2 === 0) this.r.drawLabel(n === 0 ? "0" : `${n === 1 ? "" : n}T\xBD`, x, bottom + 14, { font: `bold ${compact ? 10 : 11}px ${FONT_MONO3}`, color: COLORS3.axis });
        const isLong = snapshot.tickTexts.some((text) => text.length > 6);
        const crowded = max > 5 && compact;
        if (n > 0 && (!compact || !isLong || n % 2 === 0) && (!crowded || n % 2 === 0)) {
          this.r.drawLabel(snapshot.tickTexts[n], x, bottom + 30, { font: `${compact ? 9 : 10}px ${FONT_MONO3}`, color: COLORS3.tick, align: n === max && isLong ? "right" : "center" });
        }
      }
      this.r.drawLine(left, bottom, right, bottom, COLORS3.axis, 1.2);
      this.r.drawLine(left, bottom, left, top, COLORS3.axis, 1.2);
      this.r.drawLabel(`\u0E40\u0E27\u0E25\u0E32 t (${snapshot.unitTh})`, (left + right) / 2, bottom + 48, { font: `${compact ? 10.5 : 11.5}px ${FONT_UI3}`, color: COLORS3.tick });
      this.r.drawLabel(snapshot.quantity.ratio, left, top - 14, { font: `bold ${compact ? 11 : 12}px ${FONT_MONO3}`, color: COLORS3.axis });
    }
    #drawMarks({ marks, maxHalfLives }, area, compact) {
      for (const mark of marks.slice(0, LABELLED_MARKS)) {
        const { x, y } = pointToCanvas({ halfLives: mark.n, ratio: mark.ratio }, maxHalfLives, area);
        this.r.drawLine(area.left, y, x, y, COLORS3.mark, 1.2, [4, 4]);
        this.r.drawLine(x, y, x, area.bottom, COLORS3.mark, 1.2, [4, 4]);
        this.r.drawLabel(`1/${2 ** mark.n}`, x + 8, y - 10, {
          font: `bold ${compact ? 10.5 : 12}px ${FONT_MONO3}`,
          color: COLORS3.mark,
          align: "left"
        });
      }
    }
    #drawCurve({ curve, maxHalfLives }, area) {
      const ctx = this.ctx;
      ctx.save();
      ctx.beginPath();
      curve.forEach((point, i) => {
        const { x, y } = pointToCanvas(point, maxHalfLives, area);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.strokeStyle = COLORS3.curve;
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.restore();
    }
    #drawSelected(snapshot, area, compact) {
      const ctx = this.ctx;
      const { x, y } = pointToCanvas(snapshot, snapshot.maxHalfLives, area);
      this.r.drawLine(x, y, x, area.bottom, COLORS3.selected, 1, [2, 3]);
      this.r.drawLine(area.left, y, x, y, COLORS3.selected, 1, [2, 3]);
      ctx.save();
      ctx.beginPath();
      ctx.arc(x, y, 6, 0, Math.PI * 2);
      ctx.fillStyle = COLORS3.selected;
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x, y, 10, 0, Math.PI * 2);
      ctx.strokeStyle = COLORS3.selected;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
      const label = `t = ${snapshot.text.time}  \u0E40\u0E2B\u0E25\u0E37\u0E2D ${snapshot.text.ratio}`;
      const font = `bold ${compact ? 10.5 : 12}px ${FONT_UI3}`;
      ctx.save();
      ctx.font = font;
      const labelWidth = ctx.measureText(label).width + 8;
      ctx.restore();
      const left = Math.max(area.left + 6, Math.min(x + 14, area.right - labelWidth));
      this.r.drawLabel(label, left, compact ? area.top + 10 : Math.max(area.top + 8, y - 30), {
        font,
        align: "left",
        color: COLORS3.selected,
        bgColor: COLORS3.labelBackground,
        padding: 4
      });
    }
  };

  // src/application/dating-explorer.js
  var HALF_LIFE = C14_HALF_LIFE_YEARS;
  var MAX_HALF_LIVES = 10;
  var STEPS_PER_HALF_LIFE = 10;
  var RELIABLE_YEARS = 5e4;
  var PERCENT = Object.freeze({ min: 100 / 2 ** MAX_HALF_LIVES, max: 100 });
  var DATING_PRESETS = Object.freeze([
    Object.freeze({ id: "ship", nameTh: "\u0E44\u0E21\u0E49\u0E08\u0E32\u0E01\u0E40\u0E23\u0E37\u0E2D\u0E42\u0E1A\u0E23\u0E32\u0E13 (13 \u0E43\u0E19 16 Bq)", ratio: 13 / 16 }),
    Object.freeze({ id: "half", nameTh: "\u0E40\u0E2B\u0E25\u0E37\u0E2D\u0E04\u0E23\u0E36\u0E48\u0E07\u0E2B\u0E19\u0E36\u0E48\u0E07 (50%)", ratio: 0.5 }),
    Object.freeze({ id: "wood", nameTh: "\u0E40\u0E04\u0E23\u0E37\u0E48\u0E2D\u0E07\u0E43\u0E0A\u0E49\u0E44\u0E21\u0E49\u0E40\u0E01\u0E48\u0E32 (12.5%)", ratio: 0.125 })
  ]);
  var DEFAULT_RATIO = 0.5;
  var CURVE = Object.freeze(Array.from({ length: MAX_HALF_LIVES * 20 + 1 }, (_, i) => {
    const halfLives = i / 20;
    return Object.freeze({ halfLives, ratio: remainingRatio(halfLives * HALF_LIFE, HALF_LIFE) });
  }));
  var MARKS = Object.freeze(Array.from({ length: MAX_HALF_LIVES }, (_, i) => Object.freeze({ n: i + 1, ratio: 1 / 2 ** (i + 1) })));
  var TICKS = Object.freeze(Array.from({ length: MAX_HALF_LIVES + 1 }, (_, n) => String(n * HALF_LIFE)));
  var percentText = (ratio) => String(Number((ratio * 100).toPrecision(4)));
  function buildSnapshot3({ ratio }) {
    const age = ageFromRatio(ratio, HALF_LIFE);
    const halfLives = age / HALF_LIFE;
    const years = Math.round(age);
    const reliable = age <= RELIABLE_YEARS;
    const ratioText = formatSignificant(ratio, 3);
    return Object.freeze({
      ratio,
      halfLives,
      age,
      reliable,
      step: Math.round(halfLives * STEPS_PER_HALF_LIFE),
      curve: CURVE,
      marks: MARKS,
      maxHalfLives: MAX_HALF_LIVES,
      unitTh: "\u0E1B\u0E35",
      tickTexts: TICKS,
      isCustom: false,
      quantity: Object.freeze({ ratio: "N/N\u2080" }),
      percent: ratio * 100,
      text: Object.freeze({
        name: "\u0E04\u0E32\u0E23\u0E4C\u0E1A\u0E2D\u0E19-14",
        time: `${years} \u0E1B\u0E35`,
        age: `${years.toLocaleString("en-US")} \u0E1B\u0E35`,
        percent: `${percentText(ratio)}%`,
        ratio: ratioText,
        halfLives: `${Number(halfLives.toFixed(2))} \u0E40\u0E17\u0E48\u0E32`,
        reliability: reliable ? "\u0E2D\u0E22\u0E39\u0E48\u0E43\u0E19\u0E0A\u0E48\u0E27\u0E07\u0E17\u0E35\u0E48\u0E27\u0E34\u0E18\u0E35\u0E04\u0E32\u0E23\u0E4C\u0E1A\u0E2D\u0E19-14 \u0E43\u0E0A\u0E49\u0E44\u0E14\u0E49" : "\u0E40\u0E01\u0E34\u0E19\u0E1B\u0E23\u0E30\u0E21\u0E32\u0E13 50 000 \u0E1B\u0E35 \u0E04\u0E32\u0E23\u0E4C\u0E1A\u0E2D\u0E19-14 \u0E40\u0E2B\u0E25\u0E37\u0E2D\u0E19\u0E49\u0E2D\u0E22\u0E40\u0E01\u0E34\u0E19\u0E01\u0E27\u0E48\u0E32\u0E08\u0E30\u0E27\u0E31\u0E14\u0E44\u0E14\u0E49\u0E40\u0E0A\u0E37\u0E48\u0E2D\u0E16\u0E37\u0E2D\u0E44\u0E14\u0E49"
      }),
      summaryTh: `\u0E40\u0E21\u0E37\u0E48\u0E2D\u0E04\u0E32\u0E23\u0E4C\u0E1A\u0E2D\u0E19-14 \u0E40\u0E2B\u0E25\u0E37\u0E2D\u0E23\u0E49\u0E2D\u0E22\u0E25\u0E30 ${percentText(ratio)} \u0E02\u0E2D\u0E07\u0E02\u0E13\u0E30\u0E21\u0E35\u0E0A\u0E35\u0E27\u0E34\u0E15 \u0E0B\u0E32\u0E01\u0E19\u0E35\u0E49\u0E21\u0E35\u0E2D\u0E32\u0E22\u0E38\u0E1B\u0E23\u0E30\u0E21\u0E32\u0E13 ${years.toLocaleString("en-US")} \u0E1B\u0E35 (${Number(halfLives.toFixed(2))} \u0E40\u0E17\u0E48\u0E32\u0E02\u0E2D\u0E07\u0E04\u0E23\u0E36\u0E48\u0E07\u0E0A\u0E35\u0E27\u0E34\u0E15 ${HALF_LIFE} \u0E1B\u0E35)` + (reliable ? "" : " \u0E0B\u0E36\u0E48\u0E07\u0E40\u0E01\u0E34\u0E19\u0E0A\u0E48\u0E27\u0E07\u0E17\u0E35\u0E48\u0E27\u0E34\u0E18\u0E35\u0E19\u0E35\u0E49\u0E27\u0E31\u0E14\u0E44\u0E14\u0E49\u0E40\u0E0A\u0E37\u0E48\u0E2D\u0E16\u0E37\u0E2D\u0E44\u0E14\u0E49")
    });
  }
  var DatingExplorer = class {
    constructor({ plotter = null, onUpdate = null } = {}) {
      this.plotter = plotter;
      this.onUpdate = onUpdate;
      this._apply({ ratio: DEFAULT_RATIO });
    }
    /** @param {number} percent - Share of C-14 that is left, in percent. @throws {RangeError} */
    setPercent(percent) {
      if (!Number.isFinite(percent) || percent < PERCENT.min || percent > PERCENT.max) {
        throw new RangeError(`percent must be from ${PERCENT.min} to ${PERCENT.max} (received: ${String(percent)})`);
      }
      this._apply({ ratio: percent / 100 });
    }
    /** @param {string} id - An id of `DATING_PRESETS`. */
    selectPreset(id) {
      const preset = DATING_PRESETS.find((item) => item.id === id);
      if (!preset) throw new RangeError(`Unknown example: "${String(id)}"`);
      this._apply({ ratio: preset.ratio });
    }
    /** @param {number} step - Time in tenths of a half-life, as picked on the graph or the slider. */
    setStep(step) {
      if (!Number.isInteger(step) || step < 0 || step > MAX_HALF_LIVES * STEPS_PER_HALF_LIFE) {
        throw new RangeError(`step must be an integer from 0 to ${MAX_HALF_LIVES * STEPS_PER_HALF_LIFE} (received: ${String(step)})`);
      }
      this._apply({ ratio: remainingRatio(step / STEPS_PER_HALF_LIFE * HALF_LIFE, HALF_LIFE) });
    }
    reset() {
      this._apply({ ratio: DEFAULT_RATIO });
    }
    getSnapshot() {
      return this.snapshot;
    }
    render() {
      this.plotter?.render?.(this.snapshot);
    }
    /** @private */
    _apply(state) {
      this.snapshot = buildSnapshot3(state);
      this.state = state;
      this.render();
      this.onUpdate?.(this.snapshot);
    }
  };

  // src/utils/numeric-answer.js
  var THAI_DIGIT_ZERO = 3664;
  var SUPERSCRIPT_MAP = Object.freeze({
    "\u2070": "0",
    "\xB9": "1",
    "\xB2": "2",
    "\xB3": "3",
    "\u2074": "4",
    "\u2075": "5",
    "\u2076": "6",
    "\u2077": "7",
    "\u2078": "8",
    "\u2079": "9",
    "\u207B": "-",
    "\u207A": "+"
  });
  var DECIMAL = "(?:\\d+\\.?\\d*|\\.\\d+)";
  var PLAIN = new RegExp(`^[+-]?${DECIMAL}(?:[eE][+-]?\\d+)?$`);
  var TIMES_TEN = new RegExp(`^([+-]?${DECIMAL})[\xD7xX*\xB7\u22C5]10\\^?\\(?([+-]?\\d+)\\)?$`);
  var POWER_OF_TEN = /^([+-]?)10\^\(?([+-]?\d+)\)?$/;
  var FRACTION = new RegExp(`^([+-]?${DECIMAL})/(${DECIMAL})$`);
  var MAX_EXPONENT = 400;
  function normalise(text) {
    let out = "";
    let inSuperscript = false;
    for (const ch of text) {
      const code = ch.codePointAt(0);
      if (code >= THAI_DIGIT_ZERO && code <= THAI_DIGIT_ZERO + 9) {
        out += String(code - THAI_DIGIT_ZERO);
      } else if (Object.hasOwn(SUPERSCRIPT_MAP, ch)) {
        if (!inSuperscript && !/\^\(?$/.test(out)) out += "^";
        out += SUPERSCRIPT_MAP[ch];
      } else if (ch === "\u2212" || ch === "\u2013" || ch === "\u2014") {
        out += "-";
      } else if (/\s/u.test(ch)) {
      } else {
        out += ch;
      }
      inSuperscript = Object.hasOwn(SUPERSCRIPT_MAP, ch);
    }
    return out;
  }
  function parseNumericAnswer(input) {
    if (typeof input !== "string") return { ok: false, reason: "empty" };
    const text = normalise(input);
    if (text === "") return { ok: false, reason: "empty" };
    let value;
    let match;
    if (PLAIN.test(text)) {
      value = Number(text);
    } else if ((match = TIMES_TEN.exec(text)) !== null) {
      const exponent = Number(match[2]);
      if (Math.abs(exponent) > MAX_EXPONENT) return { ok: false, reason: "range" };
      value = Number(match[1]) * 10 ** exponent;
    } else if ((match = POWER_OF_TEN.exec(text)) !== null) {
      const exponent = Number(match[2]);
      if (Math.abs(exponent) > MAX_EXPONENT) return { ok: false, reason: "range" };
      value = (match[1] === "-" ? -1 : 1) * 10 ** exponent;
    } else if ((match = FRACTION.exec(text)) !== null) {
      const denominator = Number(match[2]);
      if (denominator === 0) return { ok: false, reason: "range" };
      value = Number(match[1]) / denominator;
    } else {
      return { ok: false, reason: "format" };
    }
    if (!Number.isFinite(value)) return { ok: false, reason: "range" };
    return { ok: true, value };
  }
  var BOUNDARY_SLACK = 1e-9;
  function isWithinRelativeTolerance(actual, expected, tolerance) {
    if (!Number.isFinite(expected) || expected === 0) {
      throw new RangeError(`expected must be a non-zero finite number (received: ${String(expected)})`);
    }
    if (!Number.isFinite(tolerance) || tolerance < 0) {
      throw new RangeError(`tolerance must be a non-negative number (received: ${String(tolerance)})`);
    }
    if (!Number.isFinite(actual)) return false;
    return Math.abs(actual - expected) <= Math.abs(expected) * tolerance * (1 + BOUNDARY_SLACK);
  }

  // src/adapters/ui/dating-explorer-ui.js
  var DatingExplorerUIAdapter = class {
    /** @returns {DatingExplorer | null} The explorer, or null when `#sim03` is absent. */
    static init(root = document) {
      const host = root.getElementById("sim03");
      if (!host) return null;
      const canvas = host.querySelector("#sim03-canvas");
      const slider = host.querySelector("#sim03-time");
      const timeLabel = host.querySelector("#sim03-time-label");
      const apply = host.querySelector("#sim03-apply");
      const input = host.querySelector("#sim03-percent");
      const error = host.querySelector("#sim03-error");
      const description = host.querySelector("#sim03-description");
      slider.min = "0";
      slider.max = String(MAX_HALF_LIVES * STEPS_PER_HALF_LIFE);
      slider.step = "1";
      const picker = buildNuclidePicker(host.querySelector("#sim03-presets"), {
        name: "sim03-preset",
        choices: DATING_PRESETS.map((preset) => ({ id: preset.id, element: preset.nameTh, A: null, nameTh: preset.nameTh, captionTh: "" })),
        onSelect: (id) => {
          clearError();
          input.value = "";
          explorer.selectPreset(id);
        }
      });
      const clearError = () => {
        error.textContent = "";
        input.removeAttribute("aria-invalid");
      };
      const showSnapshot = (snapshot) => {
        picker.select(DATING_PRESETS.find((preset) => preset.ratio === snapshot.ratio)?.id ?? "");
        slider.value = String(snapshot.step);
        slider.setAttribute("aria-valuetext", snapshot.text.time);
        timeLabel.textContent = snapshot.text.age;
        host.querySelectorAll("[data-sim03-value]").forEach((el3) => {
          el3.textContent = snapshot.text[el3.dataset.sim03Value];
        });
        if (description.textContent !== snapshot.summaryTh) description.textContent = snapshot.summaryTh;
        canvas.setAttribute("aria-label", `\u0E01\u0E23\u0E32\u0E1F\u0E01\u0E32\u0E23\u0E2A\u0E25\u0E32\u0E22\u0E02\u0E2D\u0E07\u0E04\u0E32\u0E23\u0E4C\u0E1A\u0E2D\u0E19-14: ${snapshot.summaryTh}`);
      };
      let renderer = null;
      let plotter = null;
      try {
        renderer = new CanvasRenderer(canvas);
        plotter = new DecayCurvePlotter(renderer);
      } catch (err) {
        console.warn("[CarbonDating] Canvas is not available; showing numbers only.", err);
      }
      const explorer = new DatingExplorer({ plotter, onUpdate: showSnapshot });
      if (renderer) {
        renderer.onResize = () => explorer.render();
        canvas.addEventListener("click", (event) => {
          clearError();
          const box = canvas.getBoundingClientRect();
          const halfLives = halfLivesAt(plotter.size, MAX_HALF_LIVES, event.clientX - box.left);
          explorer.setStep(Math.round(halfLives * STEPS_PER_HALF_LIFE));
        });
      }
      slider.addEventListener("input", () => {
        clearError();
        explorer.setStep(Number(slider.value));
      });
      const applyPercent = () => {
        const parsed = parseNumericAnswer(input.value);
        if (!parsed.ok || parsed.value < PERCENT.min || parsed.value > PERCENT.max) {
          error.textContent = `\u0E01\u0E23\u0E2D\u0E01\u0E23\u0E49\u0E2D\u0E22\u0E25\u0E30\u0E40\u0E1B\u0E47\u0E19\u0E15\u0E31\u0E27\u0E40\u0E25\u0E02\u0E15\u0E31\u0E49\u0E07\u0E41\u0E15\u0E48 0.1 \u0E16\u0E36\u0E07 100`;
          input.setAttribute("aria-invalid", "true");
          return;
        }
        clearError();
        explorer.setPercent(parsed.value);
      };
      apply.addEventListener("click", applyPercent);
      input.addEventListener("keydown", (event) => {
        if (event.key === "Enter") applyPercent();
      });
      host.querySelector("#sim03-reset").addEventListener("click", () => {
        clearError();
        input.value = "";
        explorer.reset();
      });
      return explorer;
    }
  };

  // src/adapters/canvas/dose-plotter.js
  var COLORS4 = Object.freeze({
    background: "#090D16",
    panel: "#0f172a",
    panelBorder: "#1e293b",
    axis: "#cbd5e1",
    tick: "#94a3b8",
    title: "#67e8f9",
    selected: "#FFFFFF",
    grid: "rgba(148, 163, 184, 0.18)"
  });
  var FONT_UI4 = "Prompt, Sarabun, sans-serif";
  var FONT_MONO4 = "Fira Code, monospace";
  var DECADES = Object.freeze(["0.01", "0.1", "1", "10", "100", "1,000", "10,000"]);
  var DosePlotter = class {
    /** @param {import('./canvas-renderer.js').CanvasRenderer} renderer */
    constructor(renderer) {
      this.r = renderer;
    }
    render(snapshot) {
      const { width, height } = this.r;
      const compact = width < 480;
      const pad = compact ? 8 : 14;
      const left = pad + (compact ? 112 : 160);
      const right = width - pad - (compact ? 40 : 52);
      const top = pad + 36;
      const bottom = height - pad - 26;
      this.r.clear(COLORS4.background);
      this.r.drawRoundedRect(pad, pad, width - 2 * pad, height - 2 * pad, 10, { fill: COLORS4.panel, stroke: COLORS4.panelBorder });
      this.r.drawLabel("\u0E1B\u0E23\u0E34\u0E21\u0E32\u0E13\u0E23\u0E31\u0E07\u0E2A\u0E35 (mSv) \u0E2A\u0E40\u0E01\u0E25\u0E25\u0E2D\u0E01\u0E32\u0E23\u0E34\u0E17\u0E36\u0E21", pad + 10, pad + 16, { font: `bold ${compact ? 11 : 12}px ${FONT_UI4}`, color: COLORS4.title, align: "left" });
      const every = right - left < 150 ? 3 : compact ? 2 : 1;
      DECADES.forEach((label, i) => {
        const x = left + (right - left) * i / (DECADES.length - 1);
        this.r.drawLine(x, top, x, bottom, COLORS4.grid, 1);
        if (i % every === 0) this.r.drawLabel(label, x, bottom + 13, { font: `${compact ? 9 : 10}px ${FONT_MONO4}`, color: COLORS4.tick });
      });
      const slot = (bottom - top) / snapshot.bars.length;
      snapshot.bars.forEach((bar, i) => {
        const y = top + i * slot + slot / 2;
        const chosen = bar.id === snapshot.doseId;
        const thickness = Math.min(16, slot * 0.7);
        const length = Math.max(2, bar.fraction * (right - left));
        this.r.drawRoundedRect(left, y - thickness / 2, length, thickness, 3, { fill: bar.color, stroke: chosen ? COLORS4.selected : null, lineWidth: 2.5 });
        this.r.drawLabel(bar.shortTh, pad + 6, y, { font: `${chosen ? "bold " : ""}${compact ? 9 : 11}px ${FONT_UI4}`, color: chosen ? COLORS4.selected : COLORS4.axis, align: "left" });
        this.r.drawLabel(bar.valueText, left + length + 5, y, { font: `${chosen ? "bold " : ""}${compact ? 9 : 10.5}px ${FONT_MONO4}`, color: chosen ? COLORS4.selected : COLORS4.tick, align: "left" });
      });
      this.r.drawLine(left, top, left, bottom, COLORS4.axis, 1.2);
    }
  };

  // src/physics/dose-data.js
  var dose = (id, group, mSv, labelTh, noteTh, sourceTh, shortTh = labelTh) => Object.freeze({ id, group, mSv, labelTh, noteTh, sourceTh, shortTh });
  var DOSE_GROUPS = Object.freeze({
    activity: Object.freeze({ titleTh: "\u0E01\u0E34\u0E08\u0E01\u0E23\u0E23\u0E21\u0E41\u0E25\u0E30\u0E2A\u0E34\u0E48\u0E07\u0E41\u0E27\u0E14\u0E25\u0E49\u0E2D\u0E21", color: "#22d3ee" }),
    limit: Object.freeze({ titleTh: "\u0E40\u0E01\u0E13\u0E11\u0E4C\u0E02\u0E35\u0E14\u0E08\u0E33\u0E01\u0E31\u0E14 (\u0E15\u0E48\u0E2D\u0E1B\u0E35)", color: "#fbbf24" }),
    effect: Object.freeze({ titleTh: "\u0E1C\u0E25\u0E15\u0E48\u0E2D\u0E23\u0E48\u0E32\u0E07\u0E01\u0E32\u0E22 (\u0E44\u0E14\u0E49\u0E23\u0E31\u0E1A\u0E43\u0E19\u0E04\u0E23\u0E31\u0E49\u0E07\u0E40\u0E14\u0E35\u0E22\u0E27)", color: "#f87171" })
  });
  var DOSES = Object.freeze([
    // The first label is the full one; `shortTh` fits beside a bar on a narrow canvas.
    dose("plant", "activity", 0.05, "\u0E2D\u0E22\u0E39\u0E48\u0E2B\u0E48\u0E32\u0E07\u0E42\u0E23\u0E07\u0E44\u0E1F\u0E1F\u0E49\u0E32\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E23\u0E4C\u0E23\u0E32\u0E27 80 \u0E01\u0E21. 1 \u0E1B\u0E35", "\u0E04\u0E48\u0E32\u0E19\u0E49\u0E2D\u0E22\u0E01\u0E27\u0E48\u0E32\u0E17\u0E35\u0E48\u0E44\u0E14\u0E49\u0E23\u0E31\u0E1A\u0E08\u0E32\u0E01\u0E2A\u0E34\u0E48\u0E07\u0E41\u0E27\u0E14\u0E25\u0E49\u0E2D\u0E21\u0E15\u0E32\u0E21\u0E18\u0E23\u0E23\u0E21\u0E0A\u0E32\u0E15\u0E34\u0E21\u0E32\u0E01", "\u0E04\u0E39\u0E48\u0E21\u0E37\u0E2D \u0E15\u0E32\u0E23\u0E32\u0E07 20.1", "\u0E43\u0E01\u0E25\u0E49\u0E42\u0E23\u0E07\u0E44\u0E1F\u0E1F\u0E49\u0E32\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E23\u0E4C 1 \u0E1B\u0E35"),
    dose("xray", "activity", 0.1, "\u0E40\u0E2D\u0E01\u0E0B\u0E40\u0E23\u0E22\u0E4C\u0E17\u0E23\u0E27\u0E07\u0E2D\u0E01 1 \u0E04\u0E23\u0E31\u0E49\u0E07", "\u0E19\u0E49\u0E2D\u0E22\u0E01\u0E27\u0E48\u0E32\u0E02\u0E35\u0E14\u0E08\u0E33\u0E01\u0E31\u0E14\u0E02\u0E2D\u0E07\u0E1B\u0E23\u0E30\u0E0A\u0E32\u0E0A\u0E19\u0E43\u0E19 1 \u0E1B\u0E35", "\u0E04\u0E39\u0E48\u0E21\u0E37\u0E2D \u0E15\u0E32\u0E23\u0E32\u0E07 20.1", "\u0E40\u0E2D\u0E01\u0E0B\u0E40\u0E23\u0E22\u0E4C\u0E17\u0E23\u0E27\u0E07\u0E2D\u0E01"),
    dose("flight", "activity", 0.19, "\u0E1A\u0E34\u0E19\u0E44\u0E1B\u2013\u0E01\u0E25\u0E31\u0E1A \u0E42\u0E15\u0E40\u0E01\u0E35\u0E22\u0E27\u2013\u0E19\u0E34\u0E27\u0E22\u0E2D\u0E23\u0E4C\u0E01 1 \u0E40\u0E17\u0E35\u0E48\u0E22\u0E27", "\u0E1A\u0E34\u0E19\u0E2A\u0E39\u0E07\u0E44\u0E14\u0E49\u0E23\u0E31\u0E1A\u0E23\u0E31\u0E07\u0E2A\u0E35\u0E04\u0E2D\u0E2A\u0E21\u0E34\u0E01\u0E21\u0E32\u0E01\u0E02\u0E36\u0E49\u0E19", "\u0E04\u0E39\u0E48\u0E21\u0E37\u0E2D \u0E15\u0E32\u0E23\u0E32\u0E07 20.1", "\u0E1A\u0E34\u0E19\u0E44\u0E1B\u2013\u0E01\u0E25\u0E31\u0E1A"),
    dose("natural", "activity", 2.2, "\u0E23\u0E31\u0E07\u0E2A\u0E35\u0E43\u0E19\u0E18\u0E23\u0E23\u0E21\u0E0A\u0E32\u0E15\u0E34 1 \u0E1B\u0E35", "\u0E04\u0E48\u0E32\u0E40\u0E09\u0E25\u0E35\u0E48\u0E22\u0E17\u0E35\u0E48\u0E2B\u0E19\u0E31\u0E07\u0E2A\u0E37\u0E2D\u0E40\u0E23\u0E35\u0E22\u0E19\u0E43\u0E0A\u0E49 \u0E01\u0E32\u0E23\u0E1B\u0E23\u0E30\u0E40\u0E21\u0E34\u0E19\u0E02\u0E2D\u0E07 UNSCEAR \u0E17\u0E35\u0E48\u0E40\u0E1C\u0E22\u0E41\u0E1E\u0E23\u0E48\u0E1B\u0E35 2569 \u0E43\u0E2B\u0E49\u0E04\u0E48\u0E32\u0E1B\u0E23\u0E30\u0E21\u0E32\u0E13 3.0 mSv", "\u0E15\u0E32\u0E23\u0E32\u0E07 20.6", "\u0E18\u0E23\u0E23\u0E21\u0E0A\u0E32\u0E15\u0E34 1 \u0E1B\u0E35"),
    dose("ct", "activity", 6.9, "\u0E15\u0E23\u0E27\u0E08\u0E14\u0E49\u0E27\u0E22 CT scan 1 \u0E04\u0E23\u0E31\u0E49\u0E07", "\u0E41\u0E1E\u0E17\u0E22\u0E4C\u0E43\u0E0A\u0E49\u0E40\u0E21\u0E37\u0E48\u0E2D\u0E1B\u0E23\u0E30\u0E42\u0E22\u0E0A\u0E19\u0E4C\u0E08\u0E32\u0E01\u0E01\u0E32\u0E23\u0E27\u0E34\u0E19\u0E34\u0E08\u0E09\u0E31\u0E22\u0E04\u0E38\u0E49\u0E21\u0E01\u0E31\u0E1A\u0E04\u0E27\u0E32\u0E21\u0E40\u0E2A\u0E35\u0E48\u0E22\u0E07", "\u0E04\u0E39\u0E48\u0E21\u0E37\u0E2D \u0E15\u0E32\u0E23\u0E32\u0E07 20.1", "CT scan"),
    dose("public", "limit", 1, "\u0E02\u0E35\u0E14\u0E08\u0E33\u0E01\u0E31\u0E14\u0E02\u0E2D\u0E07\u0E1B\u0E23\u0E30\u0E0A\u0E32\u0E0A\u0E19\u0E17\u0E31\u0E48\u0E27\u0E44\u0E1B \u0E15\u0E48\u0E2D\u0E1B\u0E35", "\u0E15\u0E32\u0E23\u0E32\u0E07 20.6 \u0E40\u0E02\u0E35\u0E22\u0E19 5 mSv \u0E2A\u0E48\u0E27\u0E19\u0E04\u0E39\u0E48\u0E21\u0E37\u0E2D\u0E04\u0E23\u0E39\u0E2D\u0E49\u0E32\u0E07 ICRP \u0E27\u0E48\u0E32 1 mSv \u0E15\u0E48\u0E2D\u0E1B\u0E35", "\u0E04\u0E39\u0E48\u0E21\u0E37\u0E2D (ICRP)", "\u0E1B\u0E23\u0E30\u0E0A\u0E32\u0E0A\u0E19/\u0E1B\u0E35"),
    dose("worker", "limit", 20, "\u0E02\u0E35\u0E14\u0E08\u0E33\u0E01\u0E31\u0E14\u0E02\u0E2D\u0E07\u0E1C\u0E39\u0E49\u0E1B\u0E0F\u0E34\u0E1A\u0E31\u0E15\u0E34\u0E07\u0E32\u0E19\u0E17\u0E32\u0E07\u0E23\u0E31\u0E07\u0E2A\u0E35 \u0E40\u0E09\u0E25\u0E35\u0E48\u0E22\u0E15\u0E48\u0E2D\u0E1B\u0E35", "\u0E40\u0E09\u0E25\u0E35\u0E48\u0E22\u0E43\u0E19\u0E0A\u0E48\u0E27\u0E07 5 \u0E1B\u0E35\u0E15\u0E34\u0E14\u0E15\u0E48\u0E2D\u0E01\u0E31\u0E19 \u0E42\u0E14\u0E22\u0E44\u0E21\u0E48\u0E40\u0E01\u0E34\u0E19 50 mSv \u0E43\u0E19\u0E1B\u0E35\u0E43\u0E14\u0E1B\u0E35\u0E2B\u0E19\u0E36\u0E48\u0E07", "\u0E04\u0E39\u0E48\u0E21\u0E37\u0E2D (ICRP)", "\u0E1C\u0E39\u0E49\u0E1B\u0E0F\u0E34\u0E1A\u0E31\u0E15\u0E34\u0E07\u0E32\u0E19\u0E40\u0E09\u0E25\u0E35\u0E48\u0E22/\u0E1B\u0E35"),
    dose("worker-max", "limit", 50, "\u0E02\u0E35\u0E14\u0E08\u0E33\u0E01\u0E31\u0E14\u0E02\u0E2D\u0E07\u0E1C\u0E39\u0E49\u0E1B\u0E0F\u0E34\u0E1A\u0E31\u0E15\u0E34\u0E07\u0E32\u0E19\u0E43\u0E19\u0E1B\u0E35\u0E43\u0E14\u0E1B\u0E35\u0E2B\u0E19\u0E36\u0E48\u0E07", "\u0E2B\u0E19\u0E31\u0E07\u0E2A\u0E37\u0E2D\u0E40\u0E23\u0E35\u0E22\u0E19\u0E15\u0E32\u0E23\u0E32\u0E07 20.6 \u0E41\u0E2A\u0E14\u0E07\u0E04\u0E48\u0E32\u0E19\u0E35\u0E49", "\u0E15\u0E32\u0E23\u0E32\u0E07 20.6", "\u0E1C\u0E39\u0E49\u0E1B\u0E0F\u0E34\u0E1A\u0E31\u0E15\u0E34\u0E07\u0E32\u0E19\u0E2A\u0E39\u0E07\u0E2A\u0E38\u0E14/\u0E1B\u0E35"),
    dose("d250", "effect", 250, "250 mSv", "\u0E44\u0E21\u0E48\u0E1B\u0E23\u0E32\u0E01\u0E0F\u0E2D\u0E32\u0E01\u0E32\u0E23\u0E43\u0E19\u0E23\u0E30\u0E22\u0E30\u0E2A\u0E31\u0E49\u0E19 \u0E41\u0E15\u0E48\u0E04\u0E27\u0E32\u0E21\u0E40\u0E2A\u0E35\u0E48\u0E22\u0E07\u0E23\u0E30\u0E22\u0E30\u0E22\u0E32\u0E27 \u0E40\u0E0A\u0E48\u0E19 \u0E21\u0E30\u0E40\u0E23\u0E47\u0E07 \u0E40\u0E1E\u0E34\u0E48\u0E21\u0E02\u0E36\u0E49\u0E19\u0E15\u0E32\u0E21\u0E1B\u0E23\u0E34\u0E21\u0E32\u0E13\u0E23\u0E31\u0E07\u0E2A\u0E35 (\u0E15\u0E32\u0E23\u0E32\u0E07 20.6 \u0E40\u0E02\u0E35\u0E22\u0E19\u0E27\u0E48\u0E32\u0E44\u0E21\u0E48\u0E21\u0E35\u0E2D\u0E32\u0E01\u0E32\u0E23\u0E17\u0E31\u0E49\u0E07\u0E23\u0E30\u0E22\u0E30\u0E2A\u0E31\u0E49\u0E19\u0E41\u0E25\u0E30\u0E23\u0E30\u0E22\u0E30\u0E22\u0E32\u0E27)", "\u0E15\u0E32\u0E23\u0E32\u0E07 20.6 \u0E41\u0E25\u0E30\u0E01\u0E23\u0E30\u0E17\u0E23\u0E27\u0E07\u0E2A\u0E34\u0E48\u0E07\u0E41\u0E27\u0E14\u0E25\u0E49\u0E2D\u0E21\u0E0D\u0E35\u0E48\u0E1B\u0E38\u0E48\u0E19", "\u0E44\u0E21\u0E48\u0E21\u0E35\u0E2D\u0E32\u0E01\u0E32\u0E23\u0E23\u0E30\u0E22\u0E30\u0E2A\u0E31\u0E49\u0E19"),
    dose("d500", "effect", 500, "500 mSv", "\u0E40\u0E21\u0E47\u0E14\u0E40\u0E25\u0E37\u0E2D\u0E14\u0E02\u0E32\u0E27\u0E25\u0E14\u0E25\u0E07\u0E40\u0E25\u0E47\u0E01\u0E19\u0E49\u0E2D\u0E22", "\u0E15\u0E32\u0E23\u0E32\u0E07 20.6", "\u0E40\u0E21\u0E47\u0E14\u0E40\u0E25\u0E37\u0E2D\u0E14\u0E02\u0E32\u0E27\u0E25\u0E14"),
    dose("d1000", "effect", 1e3, "1000 mSv", "\u0E04\u0E25\u0E37\u0E48\u0E19\u0E40\u0E2B\u0E35\u0E22\u0E19 \u0E2D\u0E48\u0E2D\u0E19\u0E40\u0E1E\u0E25\u0E35\u0E22 \u0E40\u0E21\u0E47\u0E14\u0E40\u0E25\u0E37\u0E2D\u0E14\u0E02\u0E32\u0E27\u0E25\u0E14\u0E25\u0E07", "\u0E15\u0E32\u0E23\u0E32\u0E07 20.6", "\u0E04\u0E25\u0E37\u0E48\u0E19\u0E40\u0E2B\u0E35\u0E22\u0E19"),
    dose("d3000", "effect", 3e3, "3000 mSv", "\u0E2D\u0E48\u0E2D\u0E19\u0E40\u0E1E\u0E25\u0E35\u0E22 \u0E2D\u0E32\u0E40\u0E08\u0E35\u0E22\u0E19 \u0E17\u0E49\u0E2D\u0E07\u0E40\u0E2A\u0E35\u0E22 \u0E1C\u0E21\u0E23\u0E48\u0E27\u0E07 \u0E40\u0E1A\u0E37\u0E48\u0E2D\u0E2D\u0E32\u0E2B\u0E32\u0E23 \u0E15\u0E31\u0E27\u0E0B\u0E35\u0E14 \u0E04\u0E2D\u0E41\u0E2B\u0E49\u0E07 \u0E21\u0E35\u0E44\u0E02\u0E49 \u0E2D\u0E32\u0E08\u0E40\u0E2A\u0E35\u0E22\u0E0A\u0E35\u0E27\u0E34\u0E15\u0E20\u0E32\u0E22\u0E43\u0E19 3\u20136 \u0E2A\u0E31\u0E1B\u0E14\u0E32\u0E2B\u0E4C", "\u0E15\u0E32\u0E23\u0E32\u0E07 20.6", "\u0E2D\u0E32\u0E40\u0E08\u0E35\u0E22\u0E19 \u0E1C\u0E21\u0E23\u0E48\u0E27\u0E07"),
    dose("d6000", "effect", 6e3, "6000 mSv", "\u0E2D\u0E32\u0E40\u0E08\u0E35\u0E22\u0E19\u0E41\u0E25\u0E30\u0E17\u0E49\u0E2D\u0E07\u0E23\u0E48\u0E27\u0E07\u0E20\u0E32\u0E22\u0E43\u0E19 1\u20132 \u0E0A\u0E31\u0E48\u0E27\u0E42\u0E21\u0E07 \u0E40\u0E21\u0E47\u0E14\u0E40\u0E25\u0E37\u0E2D\u0E14\u0E25\u0E14\u0E25\u0E07\u0E2D\u0E22\u0E48\u0E32\u0E07\u0E23\u0E27\u0E14\u0E40\u0E23\u0E47\u0E27 \u0E21\u0E35\u0E42\u0E2D\u0E01\u0E32\u0E2A\u0E40\u0E2A\u0E35\u0E22\u0E0A\u0E35\u0E27\u0E34\u0E15\u0E16\u0E36\u0E07\u0E23\u0E49\u0E2D\u0E22\u0E25\u0E30 50 \u0E20\u0E32\u0E22\u0E43\u0E19 2\u20136 \u0E2A\u0E31\u0E1B\u0E14\u0E32\u0E2B\u0E4C", "\u0E15\u0E32\u0E23\u0E32\u0E07 20.6", "\u0E15\u0E32\u0E22\u0E44\u0E14\u0E49 50%"),
    dose("d10000", "effect", 1e4, "10000 mSv", "\u0E2D\u0E32\u0E01\u0E32\u0E23\u0E23\u0E38\u0E19\u0E41\u0E23\u0E07\u0E40\u0E0A\u0E48\u0E19\u0E02\u0E49\u0E32\u0E07\u0E15\u0E49\u0E19 \u0E1C\u0E34\u0E27\u0E2B\u0E19\u0E31\u0E07\u0E1E\u0E2D\u0E07\u0E1A\u0E27\u0E21 \u0E40\u0E2A\u0E35\u0E22\u0E0A\u0E35\u0E27\u0E34\u0E15\u0E20\u0E32\u0E22\u0E43\u0E19 2\u20133 \u0E2A\u0E31\u0E1B\u0E14\u0E32\u0E2B\u0E4C", "\u0E15\u0E32\u0E23\u0E32\u0E07 20.6", "\u0E40\u0E2A\u0E35\u0E22\u0E0A\u0E35\u0E27\u0E34\u0E15")
  ]);
  function getDose(id) {
    const found = DOSES.find((item) => item.id === id);
    if (!found) throw new RangeError(`Unknown dose: "${String(id)}"`);
    return found;
  }

  // src/application/dose-explorer.js
  var AXIS = Object.freeze({ minLog: -2, maxLog: 4 });
  var DEFAULT_DOSE_ID = "natural";
  var DOSE_CHOICES = Object.freeze(DOSES.map((item) => Object.freeze({ id: item.id, group: item.group, shortTh: item.shortTh, mSv: item.mSv })));
  var axisFraction = (mSv) => Math.max(0, Math.min(1, (Math.log10(mSv) - AXIS.minLog) / (AXIS.maxLog - AXIS.minLog)));
  var plain = (value) => value >= 1e3 ? value.toLocaleString("en-US") : String(value);
  var times = (value) => value >= 100 ? Math.round(value).toLocaleString("en-US") : formatSignificant(value, 2);
  var BARS2 = Object.freeze(DOSES.map((item) => Object.freeze({
    id: item.id,
    group: item.group,
    color: DOSE_GROUPS[item.group].color,
    shortTh: item.shortTh,
    fraction: axisFraction(item.mSv),
    valueText: plain(item.mSv)
  })));
  function buildSnapshot4({ doseId }) {
    const item = getDose(doseId);
    const natural = getDose("natural").mSv;
    const limit = getDose("public").mSv;
    return Object.freeze({
      doseId,
      group: item.group,
      bars: BARS2,
      text: Object.freeze({
        label: item.labelTh,
        value: `${plain(item.mSv)} mSv`,
        group: DOSE_GROUPS[item.group].titleTh,
        natural: `${times(item.mSv / natural)} \u0E40\u0E17\u0E48\u0E32`,
        limit: `${times(item.mSv / limit)} \u0E40\u0E17\u0E48\u0E32`,
        note: item.noteTh,
        source: item.sourceTh
      }),
      summaryTh: `${item.labelTh}: ${plain(item.mSv)} \u0E21\u0E34\u0E25\u0E25\u0E34\u0E0B\u0E35\u0E40\u0E27\u0E34\u0E23\u0E4C\u0E15 \u0E04\u0E34\u0E14\u0E40\u0E1B\u0E47\u0E19 ${times(item.mSv / natural)} \u0E40\u0E17\u0E48\u0E32\u0E02\u0E2D\u0E07\u0E23\u0E31\u0E07\u0E2A\u0E35\u0E43\u0E19\u0E18\u0E23\u0E23\u0E21\u0E0A\u0E32\u0E15\u0E34 1 \u0E1B\u0E35 (2.2 mSv) ${item.noteTh}`
    });
  }
  var DoseExplorer = class {
    constructor({ plotter = null, onUpdate = null } = {}) {
      this.plotter = plotter;
      this.onUpdate = onUpdate;
      this._apply({ doseId: DEFAULT_DOSE_ID });
    }
    /** @param {string} doseId */
    select(doseId) {
      this._apply({ doseId });
    }
    reset() {
      this._apply({ doseId: DEFAULT_DOSE_ID });
    }
    getSnapshot() {
      return this.snapshot;
    }
    render() {
      this.plotter?.render?.(this.snapshot);
    }
    /** @private */
    _apply(state) {
      this.snapshot = buildSnapshot4(state);
      this.state = state;
      this.render();
      this.onUpdate?.(this.snapshot);
    }
  };

  // src/adapters/ui/dose-explorer-ui.js
  var DoseExplorerUIAdapter = class {
    /** @returns {DoseExplorer | null} The explorer, or null when `#info01` is absent. */
    static init(root = document) {
      const host = root.getElementById("info01");
      if (!host) return null;
      const canvas = host.querySelector("#info01-canvas");
      const description = host.querySelector("#info01-description");
      const pickers = ["activity", "limit", "effect"].map((group) => buildNuclidePicker(host.querySelector(`#info01-${group}`), {
        name: "info01-dose",
        choices: DOSE_CHOICES.filter((choice) => choice.group === group).map((choice) => ({ id: choice.id, element: choice.shortTh, A: null, nameTh: `${choice.shortTh} ${choice.mSv} mSv`, captionTh: `${choice.mSv}` })),
        onSelect: (id) => explorer.select(id)
      }));
      const showSnapshot = (snapshot) => {
        for (const picker of pickers) picker.select(snapshot.doseId);
        host.querySelectorAll("[data-info01-value]").forEach((el3) => {
          el3.textContent = snapshot.text[el3.dataset.info01Value];
        });
        if (description.textContent !== snapshot.summaryTh) description.textContent = snapshot.summaryTh;
        canvas.setAttribute("aria-label", `\u0E01\u0E23\u0E32\u0E1F\u0E40\u0E1B\u0E23\u0E35\u0E22\u0E1A\u0E40\u0E17\u0E35\u0E22\u0E1A\u0E1B\u0E23\u0E34\u0E21\u0E32\u0E13\u0E23\u0E31\u0E07\u0E2A\u0E35: ${snapshot.summaryTh}`);
      };
      let renderer = null;
      let plotter = null;
      try {
        renderer = new CanvasRenderer(canvas);
        plotter = new DosePlotter(renderer);
      } catch (err) {
        console.warn("[DoseExplorer] Canvas is not available; showing text only.", err);
      }
      const explorer = new DoseExplorer({ plotter, onUpdate: showSnapshot });
      if (renderer) renderer.onResize = () => explorer.render();
      host.querySelector("#info01-reset").addEventListener("click", () => explorer.reset());
      return explorer;
    }
  };

  // src/utils/seeded-random.js
  function hashSeed(...parts) {
    let hash = 2166136261;
    const text = parts.map((part) => String(part)).join("");
    for (let i = 0; i < text.length; i += 1) {
      hash ^= text.charCodeAt(i);
      hash = Math.imul(hash, 16777619) >>> 0;
    }
    return hash >>> 0;
  }
  function createSeededRandom(seed) {
    if (typeof seed !== "number" || !Number.isInteger(seed)) {
      throw new TypeError(`seed must be an integer (received: ${String(seed)})`);
    }
    let state = seed >>> 0;
    return function next() {
      state = state + 1831565813 >>> 0;
      let t = state;
      t = Math.imul(t ^ t >>> 15, t | 1);
      t ^= t + Math.imul(t ^ t >>> 7, t | 61);
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function randomIndex(random, size) {
    if (!Number.isInteger(size) || size < 1) {
      throw new RangeError(`size must be a positive integer (received: ${String(size)})`);
    }
    return Math.min(size - 1, Math.floor(random() * size));
  }
  function seededShuffle(items, random) {
    const copy = [...items];
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = randomIndex(random, i + 1);
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  // src/application/assessment-bank.js
  var QUESTION_CATEGORIES = Object.freeze([
    Object.freeze({ id: "concept", shortTh: "\u0E41\u0E19\u0E27\u0E04\u0E34\u0E14", titleTh: "\u0E2B\u0E21\u0E27\u0E14 1 \xB7 \u0E41\u0E19\u0E27\u0E04\u0E34\u0E14\u0E40\u0E23\u0E37\u0E48\u0E2D\u0E07\u0E1B\u0E0F\u0E34\u0E01\u0E34\u0E23\u0E34\u0E22\u0E32\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E23\u0E4C \u0E1F\u0E34\u0E0A\u0E0A\u0E31\u0E19 \u0E1F\u0E34\u0E27\u0E0A\u0E31\u0E19 \u0E41\u0E25\u0E30\u0E23\u0E31\u0E07\u0E2A\u0E35" }),
    Object.freeze({ id: "calculation", shortTh: "\u0E01\u0E32\u0E23\u0E04\u0E33\u0E19\u0E27\u0E13", titleTh: "\u0E2B\u0E21\u0E27\u0E14 2 \xB7 \u0E01\u0E32\u0E23\u0E04\u0E33\u0E19\u0E27\u0E13\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E23\u0E4C\u0E41\u0E25\u0E30\u0E01\u0E32\u0E23\u0E2B\u0E32\u0E2D\u0E32\u0E22\u0E38" }),
    Object.freeze({ id: "application", shortTh: "\u0E01\u0E32\u0E23\u0E1B\u0E23\u0E30\u0E22\u0E38\u0E01\u0E15\u0E4C", titleTh: "\u0E2B\u0E21\u0E27\u0E14 3 \xB7 \u0E01\u0E32\u0E23\u0E1B\u0E23\u0E30\u0E22\u0E38\u0E01\u0E15\u0E4C\u0E41\u0E25\u0E30\u0E01\u0E32\u0E23\u0E27\u0E34\u0E40\u0E04\u0E23\u0E32\u0E30\u0E2B\u0E4C" })
  ]);
  var PART_LABELS = Object.freeze({ A: "PART A", B: "PART B", C: "PART C", D: "PART D", E: "PART E" });
  var QuestionGenerationError = class extends Error {
    /**
     * @param {string} templateId
     * @param {number} retries - Regenerations that were tried after the first candidate.
     */
    constructor(templateId, retries) {
      super(`Question ${templateId} could not be generated safely after ${retries} retries`);
      this.name = "QuestionGenerationError";
      this.templateId = templateId;
      this.retries = retries;
      this.code = "GENERATION_FAILED";
      this.messageTh = "\u0E44\u0E21\u0E48\u0E2A\u0E32\u0E21\u0E32\u0E23\u0E16\u0E2A\u0E23\u0E49\u0E32\u0E07\u0E42\u0E08\u0E17\u0E22\u0E4C\u0E02\u0E49\u0E2D\u0E19\u0E35\u0E49\u0E44\u0E14\u0E49\u0E2D\u0E22\u0E48\u0E32\u0E07\u0E1B\u0E25\u0E2D\u0E14\u0E20\u0E31\u0E22 \u0E42\u0E1B\u0E23\u0E14\u0E41\u0E08\u0E49\u0E07\u0E04\u0E23\u0E39\u0E1C\u0E39\u0E49\u0E2A\u0E2D\u0E19\u0E2B\u0E23\u0E37\u0E2D\u0E40\u0E23\u0E34\u0E48\u0E21\u0E43\u0E2B\u0E21\u0E48\u0E2D\u0E35\u0E01\u0E04\u0E23\u0E31\u0E49\u0E07";
    }
  };
  var math = (latex) => `\\(${latex}\\)`;
  var ASK = Object.freeze({
    integer: "\u0E15\u0E2D\u0E1A\u0E40\u0E1B\u0E47\u0E19\u0E08\u0E33\u0E19\u0E27\u0E19\u0E40\u0E15\u0E47\u0E21",
    twoFigures: "\u0E15\u0E2D\u0E1A\u0E40\u0E1B\u0E47\u0E19\u0E40\u0E25\u0E02\u0E19\u0E31\u0E22\u0E2A\u0E33\u0E04\u0E31\u0E0D 2 \u0E15\u0E31\u0E27",
    threeFigures: "\u0E15\u0E2D\u0E1A\u0E40\u0E1B\u0E47\u0E19\u0E40\u0E25\u0E02\u0E19\u0E31\u0E22\u0E2A\u0E33\u0E04\u0E31\u0E0D 3 \u0E15\u0E31\u0E27",
    twoDecimals: "\u0E15\u0E2D\u0E1A\u0E40\u0E1B\u0E47\u0E19\u0E17\u0E28\u0E19\u0E34\u0E22\u0E21 2 \u0E15\u0E33\u0E41\u0E2B\u0E19\u0E48\u0E07"
  });
  var u = (value) => `${value.toFixed(6)}\\ \\text{u}`;
  var TEN = (value, figures = 3) => quantityLatex(value, figures);
  var BALANCE = Object.freeze({
    "b10-a": Object.freeze({ before: ["B-10", "He-4"], after: ["H-1"] }),
    "na23-a": Object.freeze({ before: ["Na-23", "He-4"], after: ["H-1"] }),
    "be9-p": Object.freeze({ before: ["Be-9", "H-1"], after: ["H-2"] }),
    "n14-a": Object.freeze({ before: ["N-14", "He-4"], after: ["H-1"] }),
    "pt196-d": Object.freeze({ before: ["Pt-196", "H-2"], after: ["n"] }),
    "hg199-d": Object.freeze({ before: ["Hg-199", "H-2"], after: ["He-4"] }),
    "hg198-n": Object.freeze({ before: ["Hg-198", "n"], after: ["H-2"] }),
    "s33-n": Object.freeze({ before: ["S-33", "n"], after: ["H-1"] })
  });
  var BALANCE_NUCLEI = Object.freeze({
    "B-10": [10, 5],
    "Na-23": [23, 11],
    "Pt-196": [196, 78],
    "Hg-199": [199, 80],
    "Hg-198": [198, 80],
    "S-33": [33, 16]
  });
  function balanceParticle(id) {
    const known = BALANCE_NUCLEI[id];
    if (!known) {
      const { A: A2, Z: Z2 } = particleOf(id);
      return { A: A2, Z: Z2, latex: particleLatex(id) };
    }
    const [A, Z] = known;
    return { A, Z, latex: nucleusLatex({ A, Z }) };
  }
  var massLines = (id) => {
    const reaction2 = getReaction(id);
    return [...new Set([...reaction2.reactants, ...reaction2.products].map(([particle]) => particle))].filter((particle) => particle !== "nu").map((particle) => ({ particle, latex: `m(${particleLatex(particle)}) = ${u(particleOf(particle).mass)}` }));
  };
  function buildReactionEnergy({ reaction: id }) {
    const reaction2 = getReaction(id);
    const result = analyseReaction(id);
    const masses = massLines(id);
    const before = sumOver(reaction2.reactants, "mass");
    const after = result.massAfter;
    return {
      stemTh: `\u0E08\u0E07\u0E2B\u0E32\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E17\u0E35\u0E48\u0E1B\u0E25\u0E14\u0E1B\u0E25\u0E48\u0E2D\u0E22\u0E08\u0E32\u0E01\u0E1B\u0E0F\u0E34\u0E01\u0E34\u0E23\u0E34\u0E22\u0E32 ${math(reactionLatex(reaction2))} \u0E01\u0E33\u0E2B\u0E19\u0E14\u0E21\u0E27\u0E25 ${masses.map((line) => math(line.latex)).join(", ")} \u0E41\u0E25\u0E30 1 u \u0E40\u0E17\u0E35\u0E22\u0E1A\u0E40\u0E17\u0E48\u0E32 ${MEV_PER_U} MeV (${ASK.twoDecimals})`,
      expected: result.energyMeV,
      expectedText: `${result.energyMeV.toFixed(2)} MeV`,
      solution: {
        given: masses.map((line) => line.latex),
        steps: [
          { labelTh: "\u0E21\u0E27\u0E25\u0E23\u0E27\u0E21\u0E01\u0E48\u0E2D\u0E19\u0E40\u0E01\u0E34\u0E14\u0E1B\u0E0F\u0E34\u0E01\u0E34\u0E23\u0E34\u0E22\u0E32", latex: u(before) },
          { labelTh: reaction2.extraElectrons ? "\u0E21\u0E27\u0E25\u0E23\u0E27\u0E21\u0E2B\u0E25\u0E31\u0E07\u0E40\u0E01\u0E34\u0E14\u0E1B\u0E0F\u0E34\u0E01\u0E34\u0E23\u0E34\u0E22\u0E32 (\u0E23\u0E27\u0E21\u0E21\u0E27\u0E25\u0E2D\u0E34\u0E40\u0E25\u0E47\u0E01\u0E15\u0E23\u0E2D\u0E19\u0E17\u0E35\u0E48\u0E15\u0E49\u0E2D\u0E07\u0E2B\u0E31\u0E01\u0E40\u0E21\u0E37\u0E48\u0E2D\u0E1B\u0E25\u0E48\u0E2D\u0E22\u0E42\u0E1E\u0E0B\u0E34\u0E15\u0E23\u0E2D\u0E19)" : "\u0E21\u0E27\u0E25\u0E23\u0E27\u0E21\u0E2B\u0E25\u0E31\u0E07\u0E40\u0E01\u0E34\u0E14\u0E1B\u0E0F\u0E34\u0E01\u0E34\u0E23\u0E34\u0E22\u0E32", latex: u(after) },
          { labelTh: "\u0E21\u0E27\u0E25\u0E17\u0E35\u0E48\u0E25\u0E14\u0E25\u0E07", latex: `\\Delta m = ${u(result.massDefect)}` },
          { labelTh: "\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E08\u0E32\u0E01\u0E21\u0E27\u0E25\u0E17\u0E35\u0E48\u0E25\u0E14\u0E25\u0E07", latex: `E = (${u(result.massDefect)})(${MEV_PER_U}\\ \\text{MeV/u}) = ${result.energyMeV.toFixed(2)}\\ \\text{MeV}` }
        ],
        answerLatex: `E = ${result.energyMeV.toFixed(2)}\\ \\text{MeV}`,
        notes: []
      }
    };
  }
  var FISSION_MEV = 200;
  var U235_MOLAR = particleOf("U-235").mass;
  function choiceTemplate(def) {
    return Object.freeze({ type: "choice", kind: "concept", ...def });
  }
  function numericTemplate(def) {
    return Object.freeze({ type: "numeric", kind: "calculation", check: () => true, ...def });
  }
  var BOOK = "\u0E2B\u0E19\u0E31\u0E07\u0E2A\u0E37\u0E2D\u0E40\u0E23\u0E35\u0E22\u0E19 \u0E2A\u0E2A\u0E27\u0E17. \u0E1F\u0E34\u0E2A\u0E34\u0E01\u0E2A\u0E4C \u0E40\u0E25\u0E48\u0E21 6";
  var MANUAL = "\u0E04\u0E39\u0E48\u0E21\u0E37\u0E2D\u0E04\u0E23\u0E39 \u0E2A\u0E2A\u0E27\u0E17. \u0E1F\u0E34\u0E2A\u0E34\u0E01\u0E2A\u0E4C \u0E40\u0E25\u0E48\u0E21 6";
  var provenance = (sourceTh, changeTh, book = BOOK) => ({ mode }) => mode === "standard" ? `${book} \xB7 ${sourceTh}` : `\u0E14\u0E31\u0E14\u0E41\u0E1B\u0E25\u0E07\u0E08\u0E32\u0E01${book} \xB7 ${sourceTh} \u0E42\u0E14\u0E22${changeTh}`;
  var TEMPLATES = Object.freeze([
    // ============================== Category 1 — concept ==============================
    choiceTemplate({
      id: "C1",
      category: "concept",
      part: "A",
      provenanceTh: `PART A \xB7 ${BOOK} \u0E04\u0E33\u0E16\u0E32\u0E21\u0E15\u0E23\u0E27\u0E08\u0E2A\u0E2D\u0E1A\u0E04\u0E27\u0E32\u0E21\u0E40\u0E02\u0E49\u0E32\u0E43\u0E08 20.3 \u0E02\u0E49\u0E2D 1`,
      stemTh: '\u0E02\u0E49\u0E2D\u0E43\u0E14\u0E04\u0E37\u0E2D\u0E04\u0E27\u0E32\u0E21\u0E2B\u0E21\u0E32\u0E22\u0E02\u0E2D\u0E07 "\u0E1B\u0E0F\u0E34\u0E01\u0E34\u0E23\u0E34\u0E22\u0E32\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E23\u0E4C"',
      options: [
        { id: "a", textTh: "\u0E01\u0E23\u0E30\u0E1A\u0E27\u0E19\u0E01\u0E32\u0E23\u0E17\u0E35\u0E48\u0E2D\u0E34\u0E40\u0E25\u0E47\u0E01\u0E15\u0E23\u0E2D\u0E19\u0E43\u0E19\u0E2D\u0E30\u0E15\u0E2D\u0E21\u0E23\u0E31\u0E1A\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E08\u0E32\u0E01\u0E20\u0E32\u0E22\u0E19\u0E2D\u0E01 \u0E41\u0E25\u0E49\u0E27\u0E40\u0E1B\u0E25\u0E35\u0E48\u0E22\u0E19\u0E23\u0E30\u0E14\u0E31\u0E1A\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E41\u0E25\u0E30\u0E1B\u0E25\u0E48\u0E2D\u0E22\u0E41\u0E2A\u0E07\u0E2D\u0E2D\u0E01\u0E21\u0E32" },
        { id: "b", textTh: "\u0E01\u0E23\u0E30\u0E1A\u0E27\u0E19\u0E01\u0E32\u0E23\u0E17\u0E35\u0E48\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E2A\u0E21\u0E35\u0E01\u0E32\u0E23\u0E40\u0E1B\u0E25\u0E35\u0E48\u0E22\u0E19\u0E41\u0E1B\u0E25\u0E07\u0E2D\u0E07\u0E04\u0E4C\u0E1B\u0E23\u0E30\u0E01\u0E2D\u0E1A\u0E20\u0E32\u0E22\u0E43\u0E19\u0E40\u0E21\u0E37\u0E48\u0E2D\u0E44\u0E14\u0E49\u0E23\u0E31\u0E1A\u0E01\u0E32\u0E23\u0E01\u0E23\u0E30\u0E15\u0E38\u0E49\u0E19" },
        { id: "c", textTh: "\u0E01\u0E23\u0E30\u0E1A\u0E27\u0E19\u0E01\u0E32\u0E23\u0E17\u0E35\u0E48\u0E2D\u0E30\u0E15\u0E2D\u0E21\u0E08\u0E31\u0E14\u0E40\u0E23\u0E35\u0E22\u0E07\u0E1E\u0E31\u0E19\u0E18\u0E30\u0E43\u0E2B\u0E21\u0E48\u0E40\u0E1B\u0E47\u0E19\u0E42\u0E21\u0E40\u0E25\u0E01\u0E38\u0E25\u0E0A\u0E19\u0E34\u0E14\u0E2D\u0E37\u0E48\u0E19 \u0E1E\u0E23\u0E49\u0E2D\u0E21\u0E04\u0E32\u0E22\u0E2B\u0E23\u0E37\u0E2D\u0E14\u0E39\u0E14\u0E04\u0E27\u0E32\u0E21\u0E23\u0E49\u0E2D\u0E19" },
        { id: "d", textTh: "\u0E01\u0E23\u0E30\u0E1A\u0E27\u0E19\u0E01\u0E32\u0E23\u0E17\u0E35\u0E48\u0E2A\u0E32\u0E23\u0E40\u0E1B\u0E25\u0E35\u0E48\u0E22\u0E19\u0E2A\u0E16\u0E32\u0E19\u0E30\u0E40\u0E21\u0E37\u0E48\u0E2D\u0E44\u0E14\u0E49\u0E23\u0E31\u0E1A\u0E04\u0E27\u0E32\u0E21\u0E23\u0E49\u0E2D\u0E19 \u0E42\u0E14\u0E22\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E2A\u0E22\u0E31\u0E07\u0E04\u0E07\u0E40\u0E14\u0E34\u0E21" }
      ],
      correctOptionId: "b",
      explanationTh: "\u0E1B\u0E0F\u0E34\u0E01\u0E34\u0E23\u0E34\u0E22\u0E32\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E23\u0E4C\u0E04\u0E37\u0E2D\u0E01\u0E23\u0E30\u0E1A\u0E27\u0E19\u0E01\u0E32\u0E23\u0E17\u0E35\u0E48\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E2A\u0E21\u0E35\u0E01\u0E32\u0E23\u0E40\u0E1B\u0E25\u0E35\u0E48\u0E22\u0E19\u0E41\u0E1B\u0E25\u0E07\u0E2D\u0E07\u0E04\u0E4C\u0E1B\u0E23\u0E30\u0E01\u0E2D\u0E1A\u0E20\u0E32\u0E22\u0E43\u0E19\u0E40\u0E21\u0E37\u0E48\u0E2D\u0E44\u0E14\u0E49\u0E23\u0E31\u0E1A\u0E01\u0E32\u0E23\u0E01\u0E23\u0E30\u0E15\u0E38\u0E49\u0E19 \u0E40\u0E0A\u0E48\u0E19 \u0E01\u0E32\u0E23\u0E22\u0E34\u0E07\u0E2D\u0E19\u0E38\u0E20\u0E32\u0E04\u0E41\u0E2D\u0E25\u0E1F\u0E32\u0E43\u0E2A\u0E48\u0E44\u0E19\u0E42\u0E15\u0E23\u0E40\u0E08\u0E19-14 \u0E02\u0E2D\u0E07\u0E23\u0E31\u0E17\u0E40\u0E17\u0E2D\u0E23\u0E4C\u0E1F\u0E2D\u0E23\u0E4C\u0E14 \u0E2A\u0E48\u0E27\u0E19\u0E1B\u0E0F\u0E34\u0E01\u0E34\u0E23\u0E34\u0E22\u0E32\u0E40\u0E04\u0E21\u0E35\u0E41\u0E25\u0E30\u0E01\u0E32\u0E23\u0E40\u0E1B\u0E25\u0E35\u0E48\u0E22\u0E19\u0E2A\u0E16\u0E32\u0E19\u0E30\u0E40\u0E01\u0E35\u0E48\u0E22\u0E27\u0E02\u0E49\u0E2D\u0E07\u0E01\u0E31\u0E1A\u0E2D\u0E34\u0E40\u0E25\u0E47\u0E01\u0E15\u0E23\u0E2D\u0E19\u0E41\u0E25\u0E30\u0E42\u0E21\u0E40\u0E25\u0E01\u0E38\u0E25\u0E40\u0E17\u0E48\u0E32\u0E19\u0E31\u0E49\u0E19"
    }),
    choiceTemplate({
      id: "C2",
      category: "concept",
      part: "A",
      provenanceTh: `PART A \xB7 ${BOOK} \u0E04\u0E33\u0E16\u0E32\u0E21\u0E15\u0E23\u0E27\u0E08\u0E2A\u0E2D\u0E1A\u0E04\u0E27\u0E32\u0E21\u0E40\u0E02\u0E49\u0E32\u0E43\u0E08 20.3 \u0E02\u0E49\u0E2D 2`,
      stemTh: "\u0E43\u0E19\u0E01\u0E32\u0E23\u0E40\u0E01\u0E34\u0E14\u0E1F\u0E34\u0E0A\u0E0A\u0E31\u0E19\u0E02\u0E2D\u0E07\u0E22\u0E39\u0E40\u0E23\u0E40\u0E19\u0E35\u0E22\u0E21-235 \u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E2A\u0E21\u0E35\u0E01\u0E32\u0E23\u0E40\u0E1B\u0E25\u0E35\u0E48\u0E22\u0E19\u0E41\u0E1B\u0E25\u0E07\u0E2D\u0E22\u0E48\u0E32\u0E07\u0E44\u0E23",
      options: [
        { id: "a", textTh: "\u0E1B\u0E25\u0E48\u0E2D\u0E22\u0E2D\u0E19\u0E38\u0E20\u0E32\u0E04\u0E41\u0E2D\u0E25\u0E1F\u0E32\u0E2D\u0E2D\u0E01\u0E21\u0E32\u0E40\u0E2D\u0E07\u0E42\u0E14\u0E22\u0E44\u0E21\u0E48\u0E15\u0E49\u0E2D\u0E07\u0E16\u0E39\u0E01\u0E01\u0E23\u0E30\u0E15\u0E38\u0E49\u0E19 \u0E41\u0E25\u0E49\u0E27\u0E01\u0E25\u0E32\u0E22\u0E40\u0E1B\u0E47\u0E19\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E2A\u0E02\u0E2D\u0E07\u0E17\u0E2D\u0E40\u0E23\u0E35\u0E22\u0E21\u0E1E\u0E23\u0E49\u0E2D\u0E21\u0E1B\u0E25\u0E48\u0E2D\u0E22\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19" },
        { id: "b", textTh: "\u0E23\u0E27\u0E21\u0E01\u0E31\u0E1A\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E2A\u0E22\u0E39\u0E40\u0E23\u0E40\u0E19\u0E35\u0E22\u0E21\u0E2D\u0E35\u0E01\u0E2B\u0E19\u0E36\u0E48\u0E07\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E2A\u0E40\u0E1B\u0E47\u0E19\u0E18\u0E32\u0E15\u0E38\u0E17\u0E35\u0E48\u0E2B\u0E19\u0E31\u0E01\u0E01\u0E27\u0E48\u0E32 \u0E1E\u0E23\u0E49\u0E2D\u0E21\u0E1B\u0E25\u0E48\u0E2D\u0E22\u0E19\u0E34\u0E27\u0E15\u0E23\u0E2D\u0E19\u0E41\u0E25\u0E30\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19" },
        { id: "c", textTh: "\u0E08\u0E31\u0E1A\u0E19\u0E34\u0E27\u0E15\u0E23\u0E2D\u0E19\u0E44\u0E27\u0E49\u0E40\u0E1B\u0E47\u0E19\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E2A\u0E43\u0E19\u0E2A\u0E16\u0E32\u0E19\u0E30\u0E01\u0E23\u0E30\u0E15\u0E38\u0E49\u0E19 \u0E41\u0E25\u0E49\u0E27\u0E41\u0E22\u0E01\u0E40\u0E1B\u0E47\u0E19\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E2A\u0E17\u0E35\u0E48\u0E40\u0E25\u0E47\u0E01\u0E01\u0E27\u0E48\u0E32\u0E1E\u0E23\u0E49\u0E2D\u0E21\u0E1B\u0E25\u0E48\u0E2D\u0E22\u0E19\u0E34\u0E27\u0E15\u0E23\u0E2D\u0E19" },
        { id: "d", textTh: "\u0E08\u0E31\u0E1A\u0E2D\u0E34\u0E40\u0E25\u0E47\u0E01\u0E15\u0E23\u0E2D\u0E19\u0E44\u0E27\u0E49\u0E41\u0E25\u0E49\u0E27\u0E40\u0E1B\u0E25\u0E35\u0E48\u0E22\u0E19\u0E42\u0E1B\u0E23\u0E15\u0E2D\u0E19\u0E2B\u0E19\u0E36\u0E48\u0E07\u0E15\u0E31\u0E27\u0E40\u0E1B\u0E47\u0E19\u0E19\u0E34\u0E27\u0E15\u0E23\u0E2D\u0E19 \u0E42\u0E14\u0E22\u0E40\u0E25\u0E02\u0E21\u0E27\u0E25\u0E02\u0E2D\u0E07\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E2A\u0E22\u0E31\u0E07\u0E40\u0E17\u0E48\u0E32\u0E40\u0E14\u0E34\u0E21" }
      ],
      correctOptionId: "c",
      explanationTh: `\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E2A\u0E02\u0E2D\u0E07\u0E22\u0E39\u0E40\u0E23\u0E40\u0E19\u0E35\u0E22\u0E21\u0E08\u0E31\u0E1A\u0E19\u0E34\u0E27\u0E15\u0E23\u0E2D\u0E19\u0E44\u0E27\u0E49\u0E01\u0E25\u0E32\u0E22\u0E40\u0E1B\u0E47\u0E19 ${math("{}^{236}_{92}\\text{U}^{*}")} \u0E0B\u0E36\u0E48\u0E07\u0E44\u0E21\u0E48\u0E40\u0E2A\u0E16\u0E35\u0E22\u0E23 \u0E08\u0E36\u0E07\u0E41\u0E22\u0E01\u0E2D\u0E2D\u0E01\u0E40\u0E1B\u0E47\u0E19\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E2A\u0E43\u0E2B\u0E21\u0E48\u0E2A\u0E2D\u0E07\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E2A\u0E1E\u0E23\u0E49\u0E2D\u0E21\u0E1B\u0E25\u0E14\u0E1B\u0E25\u0E48\u0E2D\u0E22\u0E19\u0E34\u0E27\u0E15\u0E23\u0E2D\u0E19\u0E41\u0E25\u0E30\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19`
    }),
    choiceTemplate({
      id: "C3",
      category: "concept",
      part: "C",
      provenanceTh: `PART C \xB7 ${BOOK} \u0E04\u0E33\u0E16\u0E32\u0E21\u0E15\u0E23\u0E27\u0E08\u0E2A\u0E2D\u0E1A\u0E04\u0E27\u0E32\u0E21\u0E40\u0E02\u0E49\u0E32\u0E43\u0E08 20.3 \u0E02\u0E49\u0E2D 3 \u0E41\u0E25\u0E30 4`,
      stemTh: "\u0E02\u0E49\u0E2D\u0E43\u0E14\u0E2D\u0E18\u0E34\u0E1A\u0E32\u0E22\u0E1F\u0E34\u0E27\u0E0A\u0E31\u0E19\u0E44\u0E14\u0E49\u0E16\u0E39\u0E01\u0E15\u0E49\u0E2D\u0E07",
      options: [
        { id: "a", textTh: "\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E2A\u0E40\u0E1A\u0E32\u0E23\u0E27\u0E21\u0E01\u0E31\u0E19\u0E40\u0E1B\u0E47\u0E19\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E2A\u0E17\u0E35\u0E48\u0E2B\u0E19\u0E31\u0E01\u0E02\u0E36\u0E49\u0E19 \u0E21\u0E27\u0E25\u0E23\u0E27\u0E21\u0E2B\u0E25\u0E31\u0E07\u0E1B\u0E0F\u0E34\u0E01\u0E34\u0E23\u0E34\u0E22\u0E32\u0E19\u0E49\u0E2D\u0E22\u0E01\u0E27\u0E48\u0E32\u0E01\u0E48\u0E2D\u0E19\u0E1B\u0E0F\u0E34\u0E01\u0E34\u0E23\u0E34\u0E22\u0E32" },
        { id: "b", textTh: "\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E2A\u0E2B\u0E19\u0E31\u0E01\u0E41\u0E22\u0E01\u0E2D\u0E2D\u0E01\u0E40\u0E1B\u0E47\u0E19\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E2A\u0E17\u0E35\u0E48\u0E40\u0E1A\u0E32\u0E01\u0E27\u0E48\u0E32 \u0E21\u0E27\u0E25\u0E23\u0E27\u0E21\u0E2B\u0E25\u0E31\u0E07\u0E1B\u0E0F\u0E34\u0E01\u0E34\u0E23\u0E34\u0E22\u0E32\u0E21\u0E32\u0E01\u0E01\u0E27\u0E48\u0E32\u0E01\u0E48\u0E2D\u0E19\u0E1B\u0E0F\u0E34\u0E01\u0E34\u0E23\u0E34\u0E22\u0E32" },
        { id: "c", textTh: "\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E2A\u0E40\u0E1A\u0E32\u0E23\u0E27\u0E21\u0E01\u0E31\u0E19\u0E40\u0E1B\u0E47\u0E19\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E2A\u0E17\u0E35\u0E48\u0E2B\u0E19\u0E31\u0E01\u0E02\u0E36\u0E49\u0E19 \u0E21\u0E27\u0E25\u0E23\u0E27\u0E21\u0E2B\u0E25\u0E31\u0E07\u0E1B\u0E0F\u0E34\u0E01\u0E34\u0E23\u0E34\u0E22\u0E32\u0E21\u0E32\u0E01\u0E01\u0E27\u0E48\u0E32\u0E01\u0E48\u0E2D\u0E19\u0E1B\u0E0F\u0E34\u0E01\u0E34\u0E23\u0E34\u0E22\u0E32" },
        { id: "d", textTh: "\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E2A\u0E17\u0E35\u0E48\u0E44\u0E21\u0E48\u0E40\u0E2A\u0E16\u0E35\u0E22\u0E23\u0E2A\u0E25\u0E32\u0E22\u0E40\u0E2D\u0E07\u0E15\u0E32\u0E21\u0E18\u0E23\u0E23\u0E21\u0E0A\u0E32\u0E15\u0E34 \u0E21\u0E27\u0E25\u0E23\u0E27\u0E21\u0E2B\u0E25\u0E31\u0E07\u0E01\u0E32\u0E23\u0E2A\u0E25\u0E32\u0E22\u0E40\u0E17\u0E48\u0E32\u0E01\u0E31\u0E1A\u0E01\u0E48\u0E2D\u0E19\u0E01\u0E32\u0E23\u0E2A\u0E25\u0E32\u0E22" }
      ],
      correctOptionId: "a",
      explanationTh: `\u0E1F\u0E34\u0E27\u0E0A\u0E31\u0E19\u0E04\u0E37\u0E2D\u0E01\u0E32\u0E23\u0E23\u0E27\u0E21\u0E01\u0E31\u0E19\u0E02\u0E2D\u0E07\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E2A\u0E18\u0E32\u0E15\u0E38\u0E40\u0E1A\u0E32 \u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E17\u0E35\u0E48\u0E44\u0E14\u0E49\u0E21\u0E32\u0E08\u0E32\u0E01\u0E21\u0E27\u0E25\u0E17\u0E35\u0E48\u0E25\u0E14\u0E25\u0E07\u0E15\u0E32\u0E21 ${math("E = (\\Delta m)c^2")} \u0E40\u0E0A\u0E48\u0E19\u0E40\u0E14\u0E35\u0E22\u0E27\u0E01\u0E31\u0E1A\u0E1F\u0E34\u0E0A\u0E0A\u0E31\u0E19`
    }),
    choiceTemplate({
      id: "C4",
      category: "concept",
      part: "B",
      provenanceTh: `PART B \xB7 ${BOOK} \u0E23\u0E39\u0E1B 20.23\u201320.24 \u0E41\u0E25\u0E30\u0E01\u0E23\u0E2D\u0E1A\u0E04\u0E27\u0E32\u0E21\u0E23\u0E39\u0E49\u0E40\u0E1E\u0E34\u0E48\u0E21\u0E40\u0E15\u0E34\u0E21\u0E2B\u0E19\u0E49\u0E32 169 \xB7 \u0E40\u0E0A\u0E37\u0E48\u0E2D\u0E21\u0E01\u0E31\u0E1A SIM01`,
      stemTh: "\u0E43\u0E19\u0E40\u0E04\u0E23\u0E37\u0E48\u0E2D\u0E07\u0E1B\u0E0F\u0E34\u0E01\u0E23\u0E13\u0E4C\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E23\u0E4C \u0E41\u0E17\u0E48\u0E07\u0E04\u0E27\u0E1A\u0E04\u0E38\u0E21\u0E17\u0E35\u0E48\u0E17\u0E33\u0E08\u0E32\u0E01\u0E42\u0E1A\u0E23\u0E2D\u0E19\u0E41\u0E25\u0E30\u0E41\u0E04\u0E14\u0E40\u0E21\u0E35\u0E22\u0E21\u0E17\u0E33\u0E2B\u0E19\u0E49\u0E32\u0E17\u0E35\u0E48\u0E43\u0E14",
      options: [
        { id: "a", textTh: "\u0E2B\u0E19\u0E48\u0E27\u0E07\u0E43\u0E2B\u0E49\u0E19\u0E34\u0E27\u0E15\u0E23\u0E2D\u0E19\u0E0A\u0E49\u0E32\u0E25\u0E07\u0E40\u0E1E\u0E37\u0E48\u0E2D\u0E43\u0E2B\u0E49\u0E40\u0E01\u0E34\u0E14\u0E1F\u0E34\u0E0A\u0E0A\u0E31\u0E19\u0E44\u0E14\u0E49\u0E21\u0E32\u0E01\u0E02\u0E36\u0E49\u0E19" },
        { id: "b", textTh: "\u0E40\u0E1B\u0E47\u0E19\u0E40\u0E0A\u0E37\u0E49\u0E2D\u0E40\u0E1E\u0E25\u0E34\u0E07\u0E2A\u0E33\u0E23\u0E2D\u0E07\u0E40\u0E21\u0E37\u0E48\u0E2D\u0E22\u0E39\u0E40\u0E23\u0E40\u0E19\u0E35\u0E22\u0E21\u0E2B\u0E21\u0E14" },
        { id: "c", textTh: "\u0E08\u0E31\u0E1A\u0E19\u0E34\u0E27\u0E15\u0E23\u0E2D\u0E19\u0E40\u0E1E\u0E37\u0E48\u0E2D\u0E04\u0E27\u0E1A\u0E04\u0E38\u0E21\u0E2D\u0E31\u0E15\u0E23\u0E32\u0E01\u0E32\u0E23\u0E40\u0E01\u0E34\u0E14\u0E1B\u0E0F\u0E34\u0E01\u0E34\u0E23\u0E34\u0E22\u0E32\u0E25\u0E39\u0E01\u0E42\u0E0B\u0E48" },
        { id: "d", textTh: "\u0E16\u0E48\u0E32\u0E22\u0E42\u0E2D\u0E19\u0E04\u0E27\u0E32\u0E21\u0E23\u0E49\u0E2D\u0E19\u0E44\u0E1B\u0E1C\u0E25\u0E34\u0E15\u0E44\u0E2D\u0E19\u0E49\u0E33" }
      ],
      correctOptionId: "c",
      explanationTh: "\u0E42\u0E1A\u0E23\u0E2D\u0E19\u0E41\u0E25\u0E30\u0E41\u0E04\u0E14\u0E40\u0E21\u0E35\u0E22\u0E21\u0E08\u0E31\u0E1A\u0E19\u0E34\u0E27\u0E15\u0E23\u0E2D\u0E19\u0E44\u0E14\u0E49\u0E14\u0E35 \u0E01\u0E32\u0E23\u0E2B\u0E22\u0E48\u0E2D\u0E19\u0E41\u0E17\u0E48\u0E07\u0E04\u0E27\u0E1A\u0E04\u0E38\u0E21\u0E25\u0E07\u0E08\u0E36\u0E07\u0E25\u0E14\u0E08\u0E33\u0E19\u0E27\u0E19\u0E19\u0E34\u0E27\u0E15\u0E23\u0E2D\u0E19\u0E17\u0E35\u0E48\u0E44\u0E1B\u0E17\u0E33\u0E43\u0E2B\u0E49\u0E40\u0E01\u0E34\u0E14\u0E1F\u0E34\u0E0A\u0E0A\u0E31\u0E19\u0E04\u0E23\u0E31\u0E49\u0E07\u0E15\u0E48\u0E2D\u0E44\u0E1B \u0E2A\u0E48\u0E27\u0E19\u0E01\u0E32\u0E23\u0E2B\u0E19\u0E48\u0E27\u0E07\u0E19\u0E34\u0E27\u0E15\u0E23\u0E2D\u0E19\u0E40\u0E1B\u0E47\u0E19\u0E2B\u0E19\u0E49\u0E32\u0E17\u0E35\u0E48\u0E02\u0E2D\u0E07\u0E15\u0E31\u0E27\u0E2B\u0E19\u0E48\u0E27\u0E07 \u0E40\u0E0A\u0E48\u0E19 \u0E19\u0E49\u0E33 \u0E19\u0E49\u0E33\u0E21\u0E27\u0E25\u0E2B\u0E19\u0E31\u0E01 \u0E2B\u0E23\u0E37\u0E2D\u0E41\u0E01\u0E23\u0E44\u0E1F\u0E15\u0E4C"
    }),
    choiceTemplate({
      id: "C5",
      category: "concept",
      part: "C",
      provenanceTh: `PART C \xB7 ${MANUAL} \u0E2B\u0E31\u0E27\u0E02\u0E49\u0E2D 20.3 \u0E04\u0E27\u0E32\u0E21\u0E40\u0E02\u0E49\u0E32\u0E43\u0E08\u0E04\u0E25\u0E32\u0E14\u0E40\u0E04\u0E25\u0E37\u0E48\u0E2D\u0E19 \u0E41\u0E25\u0E30${BOOK} \u0E2B\u0E19\u0E49\u0E32 174`,
      stemTh: "\u0E02\u0E49\u0E2D\u0E43\u0E14\u0E40\u0E1B\u0E23\u0E35\u0E22\u0E1A\u0E40\u0E17\u0E35\u0E22\u0E1A\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E08\u0E32\u0E01\u0E1F\u0E34\u0E0A\u0E0A\u0E31\u0E19\u0E01\u0E31\u0E1A\u0E1F\u0E34\u0E27\u0E0A\u0E31\u0E19\u0E44\u0E14\u0E49\u0E16\u0E39\u0E01\u0E15\u0E49\u0E2D\u0E07",
      options: [
        { id: "a", textTh: "\u0E1F\u0E34\u0E27\u0E0A\u0E31\u0E19\u0E02\u0E2D\u0E07\u0E14\u0E34\u0E27\u0E40\u0E17\u0E2D\u0E40\u0E23\u0E35\u0E22\u0E21\u2013\u0E17\u0E23\u0E34\u0E40\u0E17\u0E35\u0E22\u0E21\u0E43\u0E2B\u0E49\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E15\u0E48\u0E2D\u0E1B\u0E0F\u0E34\u0E01\u0E34\u0E23\u0E34\u0E22\u0E32\u0E21\u0E32\u0E01\u0E01\u0E27\u0E48\u0E32\u0E1F\u0E34\u0E0A\u0E0A\u0E31\u0E19\u0E02\u0E2D\u0E07\u0E22\u0E39\u0E40\u0E23\u0E40\u0E19\u0E35\u0E22\u0E21-235 \u0E41\u0E15\u0E48\u0E43\u0E2B\u0E49\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E15\u0E48\u0E2D\u0E21\u0E27\u0E25\u0E19\u0E49\u0E2D\u0E22\u0E01\u0E27\u0E48\u0E32" },
        { id: "b", textTh: "\u0E1F\u0E34\u0E27\u0E0A\u0E31\u0E19\u0E02\u0E2D\u0E07\u0E14\u0E34\u0E27\u0E40\u0E17\u0E2D\u0E40\u0E23\u0E35\u0E22\u0E21\u2013\u0E17\u0E23\u0E34\u0E40\u0E17\u0E35\u0E22\u0E21\u0E43\u0E2B\u0E49\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E15\u0E48\u0E2D\u0E21\u0E27\u0E25\u0E21\u0E32\u0E01\u0E01\u0E27\u0E48\u0E32\u0E1F\u0E34\u0E0A\u0E0A\u0E31\u0E19\u0E02\u0E2D\u0E07\u0E22\u0E39\u0E40\u0E23\u0E40\u0E19\u0E35\u0E22\u0E21-235 \u0E41\u0E15\u0E48\u0E43\u0E2B\u0E49\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E15\u0E48\u0E2D\u0E1B\u0E0F\u0E34\u0E01\u0E34\u0E23\u0E34\u0E22\u0E32\u0E19\u0E49\u0E2D\u0E22\u0E01\u0E27\u0E48\u0E32" },
        { id: "c", textTh: "\u0E1F\u0E34\u0E0A\u0E0A\u0E31\u0E19\u0E02\u0E2D\u0E07\u0E22\u0E39\u0E40\u0E23\u0E40\u0E19\u0E35\u0E22\u0E21-235 \u0E43\u0E2B\u0E49\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E21\u0E32\u0E01\u0E01\u0E27\u0E48\u0E32\u0E1F\u0E34\u0E27\u0E0A\u0E31\u0E19\u0E02\u0E2D\u0E07\u0E14\u0E34\u0E27\u0E40\u0E17\u0E2D\u0E40\u0E23\u0E35\u0E22\u0E21\u2013\u0E17\u0E23\u0E34\u0E40\u0E17\u0E35\u0E22\u0E21 \u0E17\u0E31\u0E49\u0E07\u0E15\u0E48\u0E2D\u0E21\u0E27\u0E25\u0E41\u0E25\u0E30\u0E15\u0E48\u0E2D\u0E1B\u0E0F\u0E34\u0E01\u0E34\u0E23\u0E34\u0E22\u0E32" },
        { id: "d", textTh: "\u0E1F\u0E34\u0E0A\u0E0A\u0E31\u0E19\u0E02\u0E2D\u0E07\u0E22\u0E39\u0E40\u0E23\u0E40\u0E19\u0E35\u0E22\u0E21-235 \u0E41\u0E25\u0E30\u0E1F\u0E34\u0E27\u0E0A\u0E31\u0E19\u0E02\u0E2D\u0E07\u0E14\u0E34\u0E27\u0E40\u0E17\u0E2D\u0E40\u0E23\u0E35\u0E22\u0E21\u2013\u0E17\u0E23\u0E34\u0E40\u0E17\u0E35\u0E22\u0E21\u0E43\u0E2B\u0E49\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E15\u0E48\u0E2D\u0E21\u0E27\u0E25\u0E40\u0E17\u0E48\u0E32\u0E01\u0E31\u0E19 \u0E40\u0E1E\u0E23\u0E32\u0E30\u0E43\u0E0A\u0E49 E = (\u0394m)c\xB2 \u0E40\u0E2B\u0E21\u0E37\u0E2D\u0E19\u0E01\u0E31\u0E19" }
      ],
      correctOptionId: "b",
      explanationTh: "\u0E1F\u0E34\u0E0A\u0E0A\u0E31\u0E19\u0E02\u0E2D\u0E07\u0E22\u0E39\u0E40\u0E23\u0E40\u0E19\u0E35\u0E22\u0E21-235 \u0E04\u0E23\u0E31\u0E49\u0E07\u0E2B\u0E19\u0E36\u0E48\u0E07\u0E43\u0E2B\u0E49\u0E23\u0E32\u0E27 173 MeV \u0E1F\u0E34\u0E27\u0E0A\u0E31\u0E19\u0E14\u0E34\u0E27\u0E40\u0E17\u0E2D\u0E40\u0E23\u0E35\u0E22\u0E21\u2013\u0E17\u0E23\u0E34\u0E40\u0E17\u0E35\u0E22\u0E21\u0E43\u0E2B\u0E49 17.6 MeV \u0E41\u0E15\u0E48\u0E21\u0E27\u0E25\u0E15\u0E31\u0E49\u0E07\u0E15\u0E49\u0E19\u0E19\u0E49\u0E2D\u0E22\u0E01\u0E27\u0E48\u0E32\u0E21\u0E32\u0E01 \u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E15\u0E48\u0E2D\u0E21\u0E27\u0E25\u0E08\u0E36\u0E07\u0E21\u0E32\u0E01\u0E01\u0E27\u0E48\u0E32\u0E23\u0E32\u0E27 4.8 \u0E40\u0E17\u0E48\u0E32 \u0E1F\u0E34\u0E27\u0E0A\u0E31\u0E19\u0E1A\u0E32\u0E07\u0E1B\u0E0F\u0E34\u0E01\u0E34\u0E23\u0E34\u0E22\u0E32 \u0E40\u0E0A\u0E48\u0E19 \u0E19\u0E35\u0E2D\u0E2D\u0E19-20 \u0E2A\u0E2D\u0E07\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E2A \u0E43\u0E2B\u0E49\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E15\u0E48\u0E2D\u0E21\u0E27\u0E25\u0E19\u0E49\u0E2D\u0E22\u0E01\u0E27\u0E48\u0E32\u0E1F\u0E34\u0E0A\u0E0A\u0E31\u0E19"
    }),
    choiceTemplate({
      id: "C6",
      category: "concept",
      part: "D",
      provenanceTh: `PART D \xB7 ${BOOK} \u0E2B\u0E31\u0E27\u0E02\u0E49\u0E2D 20.4.1 \u0E2B\u0E19\u0E49\u0E32 177\u2013180`,
      stemTh: "\u0E02\u0E49\u0E2D\u0E43\u0E14\u0E08\u0E31\u0E1A\u0E04\u0E39\u0E48\u0E44\u0E2D\u0E42\u0E0B\u0E42\u0E17\u0E1B\u0E01\u0E31\u0E21\u0E21\u0E31\u0E19\u0E15\u0E23\u0E31\u0E07\u0E2A\u0E35\u0E01\u0E31\u0E1A\u0E01\u0E32\u0E23\u0E43\u0E0A\u0E49\u0E1B\u0E23\u0E30\u0E42\u0E22\u0E0A\u0E19\u0E4C\u0E44\u0E14\u0E49\u0E16\u0E39\u0E01\u0E15\u0E49\u0E2D\u0E07",
      options: [
        { id: "a", textTh: "\u0E42\u0E04\u0E1A\u0E2D\u0E25\u0E15\u0E4C-60 \u2013 \u0E2B\u0E32\u0E2D\u0E32\u0E22\u0E38\u0E0B\u0E32\u0E01\u0E14\u0E36\u0E01\u0E14\u0E33\u0E1A\u0E23\u0E23\u0E1E\u0E4C" },
        { id: "b", textTh: "\u0E2D\u0E40\u0E21\u0E23\u0E34\u0E40\u0E0B\u0E35\u0E22\u0E21-241 \u2013 \u0E15\u0E34\u0E14\u0E15\u0E32\u0E21\u0E01\u0E32\u0E23\u0E2B\u0E21\u0E38\u0E19\u0E40\u0E27\u0E35\u0E22\u0E19\u0E02\u0E2D\u0E07\u0E40\u0E25\u0E37\u0E2D\u0E14" },
        { id: "c", textTh: "\u0E1F\u0E2D\u0E2A\u0E1F\u0E2D\u0E23\u0E31\u0E2A-32 \u2013 \u0E28\u0E36\u0E01\u0E29\u0E32\u0E01\u0E32\u0E23\u0E14\u0E39\u0E14\u0E0B\u0E36\u0E21\u0E1B\u0E38\u0E4B\u0E22\u0E02\u0E2D\u0E07\u0E1E\u0E37\u0E0A" },
        { id: "d", textTh: "\u0E04\u0E32\u0E23\u0E4C\u0E1A\u0E2D\u0E19-14 \u2013 \u0E15\u0E23\u0E27\u0E08\u0E08\u0E31\u0E1A\u0E04\u0E27\u0E31\u0E19\u0E44\u0E1F" }
      ],
      correctOptionId: "c",
      explanationTh: "\u0E1F\u0E2D\u0E2A\u0E1F\u0E2D\u0E23\u0E31\u0E2A-32 \u0E43\u0E2A\u0E48\u0E43\u0E19\u0E1B\u0E38\u0E4B\u0E22\u0E41\u0E25\u0E49\u0E27\u0E27\u0E31\u0E14\u0E23\u0E31\u0E07\u0E2A\u0E35\u0E17\u0E35\u0E48\u0E43\u0E1A\u0E40\u0E1E\u0E37\u0E48\u0E2D\u0E2B\u0E32\u0E2D\u0E31\u0E15\u0E23\u0E32\u0E01\u0E32\u0E23\u0E14\u0E39\u0E14\u0E0B\u0E36\u0E21 \u0E2A\u0E48\u0E27\u0E19\u0E42\u0E04\u0E1A\u0E2D\u0E25\u0E15\u0E4C-60 \u0E43\u0E0A\u0E49\u0E23\u0E31\u0E01\u0E29\u0E32\u0E21\u0E30\u0E40\u0E23\u0E47\u0E07 \u0E42\u0E0B\u0E40\u0E14\u0E35\u0E22\u0E21-24 \u0E15\u0E34\u0E14\u0E15\u0E32\u0E21\u0E01\u0E32\u0E23\u0E2B\u0E21\u0E38\u0E19\u0E40\u0E27\u0E35\u0E22\u0E19\u0E02\u0E2D\u0E07\u0E40\u0E25\u0E37\u0E2D\u0E14 \u0E2D\u0E40\u0E21\u0E23\u0E34\u0E40\u0E0B\u0E35\u0E22\u0E21-241 \u0E2D\u0E22\u0E39\u0E48\u0E43\u0E19\u0E40\u0E04\u0E23\u0E37\u0E48\u0E2D\u0E07\u0E15\u0E23\u0E27\u0E08\u0E08\u0E31\u0E1A\u0E04\u0E27\u0E31\u0E19 \u0E41\u0E25\u0E30\u0E04\u0E32\u0E23\u0E4C\u0E1A\u0E2D\u0E19-14 \u0E43\u0E0A\u0E49\u0E2B\u0E32\u0E2D\u0E32\u0E22\u0E38"
    }),
    choiceTemplate({
      id: "C7",
      category: "concept",
      part: "E",
      provenanceTh: `PART E \xB7 ${BOOK} \u0E04\u0E33\u0E16\u0E32\u0E21\u0E15\u0E23\u0E27\u0E08\u0E2A\u0E2D\u0E1A\u0E04\u0E27\u0E32\u0E21\u0E40\u0E02\u0E49\u0E32\u0E43\u0E08 20.4 \u0E02\u0E49\u0E2D 7`,
      stemTh: "\u0E16\u0E49\u0E32\u0E08\u0E33\u0E40\u0E1B\u0E47\u0E19\u0E15\u0E49\u0E2D\u0E07\u0E2D\u0E22\u0E39\u0E48\u0E43\u0E01\u0E25\u0E49\u0E1A\u0E23\u0E34\u0E40\u0E27\u0E13\u0E17\u0E35\u0E48\u0E21\u0E35\u0E41\u0E2B\u0E25\u0E48\u0E07\u0E01\u0E33\u0E40\u0E19\u0E34\u0E14\u0E23\u0E31\u0E07\u0E2A\u0E35 \u0E02\u0E49\u0E2D\u0E43\u0E14\u0E40\u0E1B\u0E47\u0E19\u0E41\u0E19\u0E27\u0E17\u0E32\u0E07\u0E1B\u0E49\u0E2D\u0E07\u0E01\u0E31\u0E19\u0E17\u0E35\u0E48\u0E16\u0E39\u0E01\u0E15\u0E49\u0E2D\u0E07\u0E04\u0E23\u0E1A\u0E17\u0E35\u0E48\u0E2A\u0E38\u0E14",
      options: [
        { id: "a", textTh: "\u0E43\u0E0A\u0E49\u0E40\u0E27\u0E25\u0E32\u0E43\u0E2B\u0E49\u0E2A\u0E31\u0E49\u0E19 \u0E2D\u0E22\u0E39\u0E48\u0E2B\u0E48\u0E32\u0E07\u0E43\u0E2B\u0E49\u0E21\u0E32\u0E01 \u0E41\u0E25\u0E30\u0E43\u0E0A\u0E49\u0E27\u0E31\u0E2A\u0E14\u0E38\u0E01\u0E33\u0E1A\u0E31\u0E07\u0E17\u0E35\u0E48\u0E40\u0E2B\u0E21\u0E32\u0E30\u0E2A\u0E21" },
        { id: "b", textTh: "\u0E2A\u0E27\u0E21\u0E41\u0E27\u0E48\u0E19\u0E15\u0E32\u0E19\u0E34\u0E23\u0E20\u0E31\u0E22\u0E41\u0E25\u0E30\u0E16\u0E38\u0E07\u0E21\u0E37\u0E2D\u0E22\u0E32\u0E07 \u0E41\u0E25\u0E49\u0E27\u0E17\u0E33\u0E07\u0E32\u0E19\u0E43\u0E01\u0E25\u0E49\u0E41\u0E2B\u0E25\u0E48\u0E07\u0E01\u0E33\u0E40\u0E19\u0E34\u0E14\u0E44\u0E14\u0E49\u0E15\u0E32\u0E21\u0E1B\u0E01\u0E15\u0E34" },
        { id: "c", textTh: "\u0E2D\u0E22\u0E39\u0E48\u0E2B\u0E48\u0E32\u0E07\u0E43\u0E2B\u0E49\u0E21\u0E32\u0E01\u0E41\u0E25\u0E30\u0E43\u0E0A\u0E49\u0E40\u0E27\u0E25\u0E32\u0E43\u0E2B\u0E49\u0E2A\u0E31\u0E49\u0E19 \u0E42\u0E14\u0E22\u0E44\u0E21\u0E48\u0E08\u0E33\u0E40\u0E1B\u0E47\u0E19\u0E15\u0E49\u0E2D\u0E07\u0E43\u0E0A\u0E49\u0E27\u0E31\u0E2A\u0E14\u0E38\u0E01\u0E33\u0E1A\u0E31\u0E07" },
        { id: "d", textTh: "\u0E43\u0E0A\u0E49\u0E41\u0E1C\u0E48\u0E19\u0E01\u0E23\u0E30\u0E14\u0E32\u0E29\u0E01\u0E33\u0E1A\u0E31\u0E07\u0E23\u0E31\u0E07\u0E2A\u0E35\u0E41\u0E01\u0E21\u0E21\u0E32 \u0E41\u0E25\u0E49\u0E27\u0E2D\u0E22\u0E39\u0E48\u0E43\u0E01\u0E25\u0E49\u0E44\u0E14\u0E49\u0E19\u0E32\u0E19\u0E40\u0E17\u0E48\u0E32\u0E17\u0E35\u0E48\u0E15\u0E49\u0E2D\u0E07\u0E01\u0E32\u0E23" }
      ],
      correctOptionId: "a",
      explanationTh: "\u0E41\u0E19\u0E27\u0E17\u0E32\u0E07\u0E2B\u0E25\u0E31\u0E01\u0E21\u0E35 3 \u0E02\u0E49\u0E2D \u0E04\u0E37\u0E2D \u0E40\u0E27\u0E25\u0E32 \u0E23\u0E30\u0E22\u0E30\u0E17\u0E32\u0E07 \u0E41\u0E25\u0E30\u0E27\u0E31\u0E2A\u0E14\u0E38\u0E01\u0E33\u0E1A\u0E31\u0E07 \u0E42\u0E14\u0E22\u0E23\u0E31\u0E07\u0E2A\u0E35\u0E41\u0E01\u0E21\u0E21\u0E32\u0E41\u0E25\u0E30\u0E1A\u0E35\u0E15\u0E32\u0E43\u0E0A\u0E49\u0E15\u0E30\u0E01\u0E31\u0E48\u0E27\u0E2B\u0E19\u0E32\u0E40\u0E1E\u0E35\u0E22\u0E07\u0E1E\u0E2D \u0E2A\u0E48\u0E27\u0E19\u0E19\u0E34\u0E27\u0E15\u0E23\u0E2D\u0E19\u0E43\u0E0A\u0E49\u0E19\u0E49\u0E33 \u0E01\u0E23\u0E30\u0E14\u0E32\u0E29\u0E01\u0E31\u0E49\u0E19\u0E44\u0E14\u0E49\u0E40\u0E09\u0E1E\u0E32\u0E30\u0E23\u0E31\u0E07\u0E2A\u0E35\u0E41\u0E2D\u0E25\u0E1F\u0E32"
    }),
    // ============================== Category 2 — calculation ==============================
    numericTemplate({
      id: "N1",
      category: "calculation",
      part: "A",
      tolerance: 0,
      standard: Object.freeze({ equation: "b10-a", ask: "A" }),
      grid: Object.freeze({ equation: ["na23-a", "be9-p", "n14-a", "pt196-d", "hg199-d", "hg198-n", "s33-n"], ask: ["A", "Z"] }),
      provenanceTh: provenance("\u0E04\u0E33\u0E16\u0E32\u0E21\u0E17\u0E49\u0E32\u0E22\u0E1A\u0E17\u0E17\u0E35\u0E48 20 \u0E02\u0E49\u0E2D 17 \u0E01", "\u0E43\u0E0A\u0E49\u0E2A\u0E21\u0E01\u0E32\u0E23\u0E2D\u0E37\u0E48\u0E19\u0E17\u0E35\u0E48\u0E21\u0E35\u0E43\u0E19\u0E1A\u0E17\u0E17\u0E35\u0E48 20"),
      unitLabel: "(\u0E08\u0E33\u0E19\u0E27\u0E19\u0E40\u0E15\u0E47\u0E21)",
      build: ({ equation, ask }) => {
        const { before, after } = BALANCE[equation];
        const left = before.map(balanceParticle);
        const right = after.map(balanceParticle);
        const found = solveUnknownProduct(left, right);
        const unknown = `{}^{A}_{Z}\\text{X}`;
        const latex = `${left.map((item) => item.latex).join(" + ")} \\rightarrow ${unknown} + ${right.map((item) => item.latex).join(" + ")}`;
        const expected = found[ask];
        const name = ask === "A" ? "\u0E40\u0E25\u0E02\u0E21\u0E27\u0E25 A" : "\u0E40\u0E25\u0E02\u0E2D\u0E30\u0E15\u0E2D\u0E21 Z";
        const balance = (key) => `${left.map((item) => item[key]).join(" + ")} = ${key} + ${right.map((item) => item[key]).join(" + ")} \\quad\\Rightarrow\\quad ${key} = ${found[key]}`;
        return {
          stemTh: `\u0E08\u0E32\u0E01\u0E2A\u0E21\u0E01\u0E32\u0E23 ${math(latex)} \u0E08\u0E07\u0E2B\u0E32${name}\u0E02\u0E2D\u0E07 X (${ASK.integer})`,
          expected,
          expectedText: `${ask} = ${expected}`,
          solution: {
            given: [latex],
            steps: [
              { labelTh: "\u0E1C\u0E25\u0E23\u0E27\u0E21\u0E02\u0E2D\u0E07\u0E40\u0E25\u0E02\u0E21\u0E27\u0E25\u0E01\u0E48\u0E2D\u0E19\u0E41\u0E25\u0E30\u0E2B\u0E25\u0E31\u0E07\u0E40\u0E17\u0E48\u0E32\u0E01\u0E31\u0E19", latex: balance("A") },
              { labelTh: "\u0E1C\u0E25\u0E23\u0E27\u0E21\u0E02\u0E2D\u0E07\u0E40\u0E25\u0E02\u0E2D\u0E30\u0E15\u0E2D\u0E21\u0E01\u0E48\u0E2D\u0E19\u0E41\u0E25\u0E30\u0E2B\u0E25\u0E31\u0E07\u0E40\u0E17\u0E48\u0E32\u0E01\u0E31\u0E19", latex: balance("Z") },
              { labelTh: `X \u0E04\u0E37\u0E2D\u0E18\u0E32\u0E15\u0E38\u0E17\u0E35\u0E48\u0E21\u0E35\u0E40\u0E25\u0E02\u0E2D\u0E30\u0E15\u0E2D\u0E21 ${found.Z}`, latex: `\\text{X} = ${nucleusLatex(found)}` }
            ],
            answerLatex: `${ask} = ${expected}`,
            notes: []
          }
        };
      }
    }),
    numericTemplate({
      id: "N2",
      category: "calculation",
      part: "B",
      tolerance: APP_CONFIG.massTolerance,
      standard: Object.freeze({ reaction: "u235-ba-kr" }),
      grid: Object.freeze({ reaction: ["n14-d", "be9-d", "ne-ne"] }),
      provenanceTh: provenance("\u0E15\u0E31\u0E27\u0E2D\u0E22\u0E48\u0E32\u0E07 20.10 \u0E2B\u0E19\u0E49\u0E32 166", "\u0E43\u0E0A\u0E49\u0E1B\u0E0F\u0E34\u0E01\u0E34\u0E23\u0E34\u0E22\u0E32\u0E2D\u0E37\u0E48\u0E19\u0E43\u0E19\u0E1A\u0E17\u0E17\u0E35\u0E48 20"),
      unitLabel: "MeV",
      build: buildReactionEnergy
    }),
    numericTemplate({
      id: "N3",
      category: "calculation",
      part: "C",
      tolerance: APP_CONFIG.massTolerance,
      standard: Object.freeze({ reaction: "d-t" }),
      grid: Object.freeze({ reaction: ["d-d-he3", "d-d-t", "pp-2", "pp-3"] }),
      provenanceTh: provenance("\u0E15\u0E31\u0E27\u0E2D\u0E22\u0E48\u0E32\u0E07 20.11 \u0E2B\u0E19\u0E49\u0E32 173", "\u0E43\u0E0A\u0E49\u0E1F\u0E34\u0E27\u0E0A\u0E31\u0E19\u0E2D\u0E37\u0E48\u0E19\u0E43\u0E19\u0E1A\u0E17\u0E17\u0E35\u0E48 20"),
      unitLabel: "MeV",
      build: buildReactionEnergy
    }),
    numericTemplate({
      id: "N4",
      category: "calculation",
      part: "B",
      standard: Object.freeze({ grams: 1 }),
      grid: Object.freeze({ grams: [0.5, 2, 3, 5, 8, 10] }),
      provenanceTh: provenance("\u0E41\u0E1A\u0E1A\u0E1D\u0E36\u0E01\u0E2B\u0E31\u0E14 20.3 \u0E02\u0E49\u0E2D 2", "\u0E40\u0E1B\u0E25\u0E35\u0E48\u0E22\u0E19\u0E21\u0E27\u0E25\u0E02\u0E2D\u0E07\u0E22\u0E39\u0E40\u0E23\u0E40\u0E19\u0E35\u0E22\u0E21-235"),
      unitLabel: "MeV",
      build: ({ grams }) => {
        const nuclei = nucleiInMass(grams, U235_MOLAR);
        const energy = nuclei * FISSION_MEV;
        return {
          stemTh: `\u0E1F\u0E34\u0E0A\u0E0A\u0E31\u0E19\u0E02\u0E2D\u0E07\u0E22\u0E39\u0E40\u0E23\u0E40\u0E19\u0E35\u0E22\u0E21-235 \u0E2B\u0E19\u0E36\u0E48\u0E07\u0E04\u0E23\u0E31\u0E49\u0E07\u0E1B\u0E25\u0E14\u0E1B\u0E25\u0E48\u0E2D\u0E22\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19 ${FISSION_MEV} MeV \u0E08\u0E07\u0E2B\u0E32\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E17\u0E31\u0E49\u0E07\u0E2B\u0E21\u0E14\u0E40\u0E21\u0E37\u0E48\u0E2D\u0E22\u0E39\u0E40\u0E23\u0E40\u0E19\u0E35\u0E22\u0E21-235 \u0E21\u0E27\u0E25 ${grams} \u0E01\u0E23\u0E31\u0E21 \u0E40\u0E01\u0E34\u0E14\u0E1F\u0E34\u0E0A\u0E0A\u0E31\u0E19\u0E17\u0E31\u0E49\u0E07\u0E2B\u0E21\u0E14 \u0E01\u0E33\u0E2B\u0E19\u0E14\u0E21\u0E27\u0E25\u0E15\u0E48\u0E2D\u0E42\u0E21\u0E25 ${U235_MOLAR.toFixed(2)} \u0E01\u0E23\u0E31\u0E21 \u0E41\u0E25\u0E30 ${math(`N_A = ${TEN(AVOGADRO, 3)}`)} (${ASK.threeFigures})`,
          expected: energy,
          solution: {
            given: [`m = ${grams}\\ \\text{g}`, `E_1 = ${FISSION_MEV}\\ \\text{MeV}`],
            steps: [
              { labelTh: "\u0E08\u0E33\u0E19\u0E27\u0E19\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E2A\u0E22\u0E39\u0E40\u0E23\u0E40\u0E19\u0E35\u0E22\u0E21-235", latex: `N = \\dfrac{(${grams})(${TEN(AVOGADRO)})}{${U235_MOLAR.toFixed(2)}} = ${TEN(nuclei)}` },
              { labelTh: "\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E17\u0E31\u0E49\u0E07\u0E2B\u0E21\u0E14", latex: `E = NE_1 = (${TEN(nuclei)})(${FISSION_MEV}\\ \\text{MeV}) = ${TEN(energy)}\\ \\text{MeV}` }
            ],
            answerLatex: `E = ${TEN(energy)}\\ \\text{MeV}`,
            notes: []
          }
        };
      }
    }),
    numericTemplate({
      id: "N5",
      category: "calculation",
      part: "B",
      standard: Object.freeze({ milligrams: 100, percent: 0.2 }),
      grid: Object.freeze({ milligrams: [50, 150, 200, 250, 400], percent: [0.1, 0.3, 0.4, 0.5] }),
      provenanceTh: provenance("\u0E41\u0E1A\u0E1A\u0E1D\u0E36\u0E01\u0E2B\u0E31\u0E14 20.3 \u0E02\u0E49\u0E2D 5 (\u0E41\u0E01\u0E49\u0E02\u0E49\u0E2D\u0E04\u0E27\u0E32\u0E21: \u0E40\u0E14\u0E34\u0E21\u0E43\u0E2B\u0E49\u0E21\u0E27\u0E25\u0E2B\u0E32\u0E22\u0E44\u0E1B 0.20% \u0E0B\u0E36\u0E48\u0E07\u0E1F\u0E34\u0E0A\u0E0A\u0E31\u0E19\u0E17\u0E33\u0E44\u0E21\u0E48\u0E44\u0E14\u0E49)", "\u0E40\u0E1B\u0E25\u0E35\u0E48\u0E22\u0E19\u0E21\u0E27\u0E25\u0E40\u0E0A\u0E37\u0E49\u0E2D\u0E40\u0E1E\u0E25\u0E34\u0E07\u0E41\u0E25\u0E30\u0E23\u0E49\u0E2D\u0E22\u0E25\u0E30\u0E17\u0E35\u0E48\u0E40\u0E01\u0E34\u0E14\u0E1F\u0E34\u0E0A\u0E0A\u0E31\u0E19"),
      unitLabel: "\u0E08\u0E39\u0E25 (J)",
      build: ({ milligrams, percent }) => {
        const grams = milligrams / 1e3 * (percent / 100);
        const nuclei = nucleiInMass(grams, U235_MOLAR);
        const energy = joulesFromMeV(nuclei * FISSION_MEV);
        return {
          stemTh: `\u0E40\u0E0A\u0E37\u0E49\u0E2D\u0E40\u0E1E\u0E25\u0E34\u0E07\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E23\u0E4C\u0E21\u0E35\u0E22\u0E39\u0E40\u0E23\u0E40\u0E19\u0E35\u0E22\u0E21-235 \u0E21\u0E27\u0E25 ${milligrams} \u0E21\u0E34\u0E25\u0E25\u0E34\u0E01\u0E23\u0E31\u0E21 \u0E16\u0E49\u0E32\u0E22\u0E39\u0E40\u0E23\u0E40\u0E19\u0E35\u0E22\u0E21-235 \u0E40\u0E01\u0E34\u0E14\u0E1F\u0E34\u0E0A\u0E0A\u0E31\u0E19\u0E44\u0E1B\u0E23\u0E49\u0E2D\u0E22\u0E25\u0E30 ${percent} \u0E02\u0E2D\u0E07\u0E21\u0E27\u0E25\u0E19\u0E35\u0E49 \u0E08\u0E30\u0E44\u0E14\u0E49\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E01\u0E35\u0E48\u0E08\u0E39\u0E25 \u0E01\u0E33\u0E2B\u0E19\u0E14\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E15\u0E48\u0E2D\u0E1F\u0E34\u0E0A\u0E0A\u0E31\u0E19\u0E2B\u0E19\u0E36\u0E48\u0E07\u0E04\u0E23\u0E31\u0E49\u0E07 ${FISSION_MEV} MeV \u0E21\u0E27\u0E25\u0E15\u0E48\u0E2D\u0E42\u0E21\u0E25 ${U235_MOLAR.toFixed(2)} \u0E01\u0E23\u0E31\u0E21 ${math(`N_A = ${TEN(AVOGADRO)}`)} \u0E41\u0E25\u0E30 ${math(`1\\ \\text{eV} = ${TEN(ELEMENTARY_CHARGE_C, 4)}\\ \\text{J}`)} (${ASK.threeFigures})`,
          expected: energy,
          solution: {
            given: [`m_{\\text{U}} = ${milligrams}\\ \\text{mg}`, `\\text{fraction} = ${percent}\\%`],
            steps: [
              { labelTh: "\u0E21\u0E27\u0E25\u0E22\u0E39\u0E40\u0E23\u0E40\u0E19\u0E35\u0E22\u0E21-235 \u0E17\u0E35\u0E48\u0E40\u0E01\u0E34\u0E14\u0E1F\u0E34\u0E0A\u0E0A\u0E31\u0E19", latex: `m = (${milligrams}\\ \\text{mg})\\left(\\dfrac{${percent}}{100}\\right) = ${TEN(grams)}\\ \\text{g}` },
              { labelTh: "\u0E08\u0E33\u0E19\u0E27\u0E19\u0E04\u0E23\u0E31\u0E49\u0E07\u0E17\u0E35\u0E48\u0E40\u0E01\u0E34\u0E14\u0E1F\u0E34\u0E0A\u0E0A\u0E31\u0E19", latex: `N = \\dfrac{mN_A}{M} = ${TEN(nuclei)}` },
              { labelTh: "\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E17\u0E31\u0E49\u0E07\u0E2B\u0E21\u0E14", latex: `E = N(${FISSION_MEV} \\times 10^{6})(${TEN(ELEMENTARY_CHARGE_C, 4)}) = ${TEN(energy)}\\ \\text{J}` }
            ],
            answerLatex: `E = ${TEN(energy)}\\ \\text{J}`,
            notes: [{ kind: "info", textTh: `\u0E16\u0E49\u0E32\u0E43\u0E0A\u0E49\u0E04\u0E48\u0E32\u0E17\u0E35\u0E48\u0E2B\u0E19\u0E31\u0E07\u0E2A\u0E37\u0E2D\u0E40\u0E23\u0E35\u0E22\u0E19\u0E01\u0E33\u0E2B\u0E19\u0E14 (\u0E19\u0E49\u0E33\u0E21\u0E31\u0E19\u0E40\u0E15\u0E32 1 \u0E15\u0E31\u0E19\u0E43\u0E2B\u0E49\u0E04\u0E27\u0E32\u0E21\u0E23\u0E49\u0E2D\u0E19 8.4 \xD7 10\u2079 J) \u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E19\u0E35\u0E49\u0E40\u0E17\u0E48\u0E32\u0E01\u0E31\u0E1A\u0E19\u0E49\u0E33\u0E21\u0E31\u0E19\u0E40\u0E15\u0E32\u0E1B\u0E23\u0E30\u0E21\u0E32\u0E13 ${formatSignificant(energy / 84e8 * 1e3, 3)} \u0E01\u0E34\u0E42\u0E25\u0E01\u0E23\u0E31\u0E21 \u0E04\u0E48\u0E32\u0E08\u0E23\u0E34\u0E07\u0E02\u0E2D\u0E07\u0E19\u0E49\u0E33\u0E21\u0E31\u0E19\u0E40\u0E15\u0E32\u0E1B\u0E23\u0E30\u0E21\u0E32\u0E13 4.04 \xD7 10\xB9\u2070 J \u0E15\u0E48\u0E2D\u0E15\u0E31\u0E19 \u0E08\u0E36\u0E07\u0E43\u0E0A\u0E49\u0E40\u0E1E\u0E35\u0E22\u0E07\u0E1B\u0E23\u0E30\u0E21\u0E32\u0E13 ${formatSignificant(energy / 404e8 * 1e3, 3)} \u0E01\u0E34\u0E42\u0E25\u0E01\u0E23\u0E31\u0E21` }]
          }
        };
      }
    }),
    numericTemplate({
      id: "N6",
      category: "calculation",
      part: "C",
      standard: Object.freeze({ energy: 9e12 }),
      grid: Object.freeze({ energy: [18e11, 45e11, 27e12, 63e12, 81e12] }),
      provenanceTh: provenance("\u0E1B\u0E31\u0E0D\u0E2B\u0E32\u0E17\u0E49\u0E32\u0E22\u0E1A\u0E17\u0E17\u0E35\u0E48 20 \u0E02\u0E49\u0E2D 28", "\u0E40\u0E1B\u0E25\u0E35\u0E48\u0E22\u0E19\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19"),
      unitLabel: "\u0E01\u0E23\u0E31\u0E21 (g)",
      build: ({ energy }) => {
        const grams = massKgFromEnergy(energy) * 1e3;
        return {
          stemTh: `\u0E1B\u0E0F\u0E34\u0E01\u0E34\u0E23\u0E34\u0E22\u0E32\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E23\u0E4C\u0E0A\u0E38\u0E14\u0E2B\u0E19\u0E36\u0E48\u0E07\u0E1B\u0E25\u0E14\u0E1B\u0E25\u0E48\u0E2D\u0E22\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E23\u0E27\u0E21 ${math(`${TEN(energy, 2)}\\ \\text{J}`)} \u0E21\u0E27\u0E25\u0E25\u0E14\u0E25\u0E07\u0E01\u0E35\u0E48\u0E01\u0E23\u0E31\u0E21 \u0E01\u0E33\u0E2B\u0E19\u0E14 ${math(`c = ${TEN(SPEED_OF_LIGHT, 4)}\\ \\text{m/s}`)} (${ASK.threeFigures})`,
          expected: grams,
          solution: {
            given: [`E = ${TEN(energy, 2)}\\ \\text{J}`],
            steps: [
              { labelTh: "\u0E08\u0E32\u0E01 E = (\u0394m)c\xB2", latex: `\\Delta m = \\dfrac{E}{c^2} = \\dfrac{${TEN(energy, 2)}}{(${TEN(SPEED_OF_LIGHT, 4)})^2} = ${TEN(grams / 1e3)}\\ \\text{kg}` },
              { labelTh: "\u0E40\u0E1B\u0E25\u0E35\u0E48\u0E22\u0E19\u0E01\u0E34\u0E42\u0E25\u0E01\u0E23\u0E31\u0E21\u0E40\u0E1B\u0E47\u0E19\u0E01\u0E23\u0E31\u0E21", latex: `\\Delta m = (${TEN(grams / 1e3)}\\ \\text{kg})(1000\\ \\text{g/kg}) = ${TEN(grams)}\\ \\text{g}` }
            ],
            answerLatex: `\\Delta m = ${TEN(grams)}\\ \\text{g}`,
            notes: []
          }
        };
      }
    }),
    numericTemplate({
      id: "N7",
      category: "calculation",
      part: "B",
      standard: Object.freeze({ power: 1e3, defect: 0.025 }),
      grid: Object.freeze({ power: [200, 500, 2e3, 4e3, 5e3], defect: [0.02, 0.022, 0.03, 0.18, 0.2] }),
      provenanceTh: provenance("\u0E1B\u0E31\u0E0D\u0E2B\u0E32\u0E17\u0E49\u0E32\u0E22\u0E1A\u0E17\u0E17\u0E35\u0E48 20 \u0E02\u0E49\u0E2D 30", "\u0E40\u0E1B\u0E25\u0E35\u0E48\u0E22\u0E19\u0E01\u0E33\u0E25\u0E31\u0E07\u0E41\u0E25\u0E30\u0E21\u0E27\u0E25\u0E17\u0E35\u0E48\u0E25\u0E14\u0E25\u0E07\u0E15\u0E48\u0E2D\u0E04\u0E23\u0E31\u0E49\u0E07"),
      unitLabel: "\u0E04\u0E23\u0E31\u0E49\u0E07\u0E15\u0E48\u0E2D\u0E27\u0E34\u0E19\u0E32\u0E17\u0E35",
      build: ({ power, defect }) => {
        const perFission = energyFromMassKg(defect * KG_PER_U);
        const rate = reactionRate(power, perFission);
        return {
          stemTh: `\u0E1F\u0E34\u0E0A\u0E0A\u0E31\u0E19\u0E41\u0E15\u0E48\u0E25\u0E30\u0E04\u0E23\u0E31\u0E49\u0E07\u0E02\u0E2D\u0E07\u0E40\u0E0A\u0E37\u0E49\u0E2D\u0E40\u0E1E\u0E25\u0E34\u0E07\u0E0A\u0E19\u0E34\u0E14\u0E2B\u0E19\u0E36\u0E48\u0E07\u0E21\u0E35\u0E21\u0E27\u0E25\u0E25\u0E14\u0E25\u0E07 ${defect} u \u0E08\u0E30\u0E15\u0E49\u0E2D\u0E07\u0E40\u0E01\u0E34\u0E14\u0E1F\u0E34\u0E0A\u0E0A\u0E31\u0E19\u0E01\u0E35\u0E48\u0E04\u0E23\u0E31\u0E49\u0E07\u0E15\u0E48\u0E2D\u0E27\u0E34\u0E19\u0E32\u0E17\u0E35\u0E08\u0E36\u0E07\u0E44\u0E14\u0E49\u0E01\u0E33\u0E25\u0E31\u0E07 ${power} \u0E27\u0E31\u0E15\u0E15\u0E4C \u0E01\u0E33\u0E2B\u0E19\u0E14 ${math(`1\\ \\text{u} = ${TEN(KG_PER_U, 4)}\\ \\text{kg}`)} \u0E41\u0E25\u0E30 ${math(`c = ${TEN(SPEED_OF_LIGHT, 4)}\\ \\text{m/s}`)} (${ASK.threeFigures})`,
          expected: rate,
          solution: {
            given: [`\\Delta m = ${defect}\\ \\text{u}`, `P = ${power}\\ \\text{W}`],
            steps: [
              { labelTh: "\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E15\u0E48\u0E2D\u0E1F\u0E34\u0E0A\u0E0A\u0E31\u0E19\u0E2B\u0E19\u0E36\u0E48\u0E07\u0E04\u0E23\u0E31\u0E49\u0E07", latex: `E_1 = (\\Delta m)c^2 = (${defect})(${TEN(KG_PER_U, 4)})(${TEN(SPEED_OF_LIGHT, 4)})^2 = ${TEN(perFission)}\\ \\text{J}` },
              { labelTh: "\u0E08\u0E33\u0E19\u0E27\u0E19\u0E04\u0E23\u0E31\u0E49\u0E07\u0E15\u0E48\u0E2D\u0E27\u0E34\u0E19\u0E32\u0E17\u0E35", latex: `\\dfrac{n}{t} = \\dfrac{P}{E_1} = \\dfrac{${power}}{${TEN(perFission)}} = ${TEN(rate)}\\ \\text{s}^{-1}` }
            ],
            answerLatex: `\\dfrac{n}{t} = ${TEN(rate)}\\ \\text{s}^{-1}`,
            notes: []
          }
        };
      }
    }),
    numericTemplate({
      id: "N8",
      category: "calculation",
      part: "D",
      standard: Object.freeze({ now: 16, measured: 13 }),
      grid: Object.freeze({ now: [16], measured: [11, 10, 9, 7, 6, 5] }),
      provenanceTh: provenance("\u0E15\u0E31\u0E27\u0E2D\u0E22\u0E48\u0E32\u0E07\u0E01\u0E32\u0E23\u0E2B\u0E32\u0E2D\u0E32\u0E22\u0E38\u0E17\u0E35\u0E48 2 \u0E2B\u0E19\u0E49\u0E32 192", "\u0E40\u0E1B\u0E25\u0E35\u0E48\u0E22\u0E19\u0E01\u0E31\u0E21\u0E21\u0E31\u0E19\u0E15\u0E20\u0E32\u0E1E\u0E17\u0E35\u0E48\u0E27\u0E31\u0E14\u0E44\u0E14\u0E49", MANUAL),
      unitLabel: "\u0E1B\u0E35",
      build: ({ now, measured }) => {
        const log = Number(Math.log(now / measured).toFixed(4));
        const age = C14_HALF_LIFE_YEARS / LN2 * log;
        return {
          stemTh: `\u0E44\u0E21\u0E49\u0E08\u0E32\u0E01\u0E0B\u0E32\u0E01\u0E42\u0E1A\u0E23\u0E32\u0E13\u0E21\u0E35\u0E01\u0E31\u0E21\u0E21\u0E31\u0E19\u0E15\u0E20\u0E32\u0E1E\u0E02\u0E2D\u0E07\u0E04\u0E32\u0E23\u0E4C\u0E1A\u0E2D\u0E19-14 \u0E40\u0E17\u0E48\u0E32\u0E01\u0E31\u0E1A ${measured} \u0E40\u0E1A\u0E47\u0E01\u0E40\u0E04\u0E2D\u0E40\u0E23\u0E25 \u0E44\u0E21\u0E49\u0E0A\u0E19\u0E34\u0E14\u0E40\u0E14\u0E35\u0E22\u0E27\u0E01\u0E31\u0E19\u0E02\u0E13\u0E30\u0E21\u0E35\u0E0A\u0E35\u0E27\u0E34\u0E15\u0E27\u0E31\u0E14\u0E44\u0E14\u0E49 ${now} \u0E40\u0E1A\u0E47\u0E01\u0E40\u0E04\u0E2D\u0E40\u0E23\u0E25 \u0E44\u0E21\u0E49\u0E19\u0E35\u0E49\u0E21\u0E35\u0E2D\u0E32\u0E22\u0E38\u0E1B\u0E23\u0E30\u0E21\u0E32\u0E13\u0E01\u0E35\u0E48\u0E1B\u0E35 \u0E01\u0E33\u0E2B\u0E19\u0E14\u0E04\u0E23\u0E36\u0E48\u0E07\u0E0A\u0E35\u0E27\u0E34\u0E15\u0E02\u0E2D\u0E07\u0E04\u0E32\u0E23\u0E4C\u0E1A\u0E2D\u0E19-14 \u0E40\u0E17\u0E48\u0E32\u0E01\u0E31\u0E1A ${C14_HALF_LIFE_YEARS} \u0E1B\u0E35 ${math(`\\ln 2 = ${LN2}`)} \u0E41\u0E25\u0E30 ${math(`\\ln\\dfrac{${now}}{${measured}} = ${log}`)} (${ASK.threeFigures})`,
          expected: age,
          expectedText: `${Math.round(age)} \u0E1B\u0E35`,
          solution: {
            given: [`A = ${measured}\\ \\text{Bq}`, `A_0 = ${now}\\ \\text{Bq}`, `T_{\\frac{1}{2}} = ${C14_HALF_LIFE_YEARS}\\ \\text{year}`],
            steps: [
              { labelTh: "\u0E08\u0E32\u0E01 A = A\u2080e^(\u2212\u03BBt) \u0E41\u0E25\u0E30 \u03BB = ln 2 / T\xBD", latex: `t = \\dfrac{T_{\\frac{1}{2}}}{${LN2}}\\ln\\dfrac{A_0}{A}` },
              { labelTh: "\u0E41\u0E17\u0E19\u0E04\u0E48\u0E32", latex: `t = \\dfrac{${C14_HALF_LIFE_YEARS}}{${LN2}}(${log}) = ${Math.round(age)}\\ \\text{year}` }
            ],
            answerLatex: `t = ${Math.round(age)}\\ \\text{year}`,
            notes: []
          }
        };
      }
    }),
    // ============================== Category 3 — application ==============================
    choiceTemplate({
      id: "A1",
      category: "application",
      part: "E",
      provenanceTh: `PART E \xB7 ${BOOK} \u0E04\u0E33\u0E16\u0E32\u0E21\u0E17\u0E49\u0E32\u0E22\u0E1A\u0E17\u0E17\u0E35\u0E48 20 \u0E02\u0E49\u0E2D 25 \u0E41\u0E25\u0E30\u0E23\u0E39\u0E1B 20.41`,
      stemTh: "\u0E1E\u0E1A\u0E20\u0E32\u0E0A\u0E19\u0E30\u0E42\u0E25\u0E2B\u0E30\u0E43\u0E19\u0E01\u0E2D\u0E07\u0E40\u0E28\u0E29\u0E40\u0E2B\u0E25\u0E47\u0E01\u0E17\u0E35\u0E48\u0E21\u0E35\u0E1B\u0E49\u0E32\u0E22\u0E40\u0E15\u0E37\u0E2D\u0E19\u0E2D\u0E31\u0E19\u0E15\u0E23\u0E32\u0E22\u0E08\u0E32\u0E01\u0E23\u0E31\u0E07\u0E2A\u0E35\u0E23\u0E30\u0E14\u0E31\u0E1A\u0E2A\u0E39\u0E07 (\u0E2A\u0E31\u0E0D\u0E25\u0E31\u0E01\u0E29\u0E13\u0E4C\u0E43\u0E1A\u0E1E\u0E31\u0E14\u0E23\u0E31\u0E07\u0E2A\u0E35 \u0E04\u0E19\u0E27\u0E34\u0E48\u0E07 \u0E41\u0E25\u0E30\u0E2B\u0E31\u0E27\u0E01\u0E30\u0E42\u0E2B\u0E25\u0E01) \u0E04\u0E27\u0E23\u0E17\u0E33\u0E2D\u0E22\u0E48\u0E32\u0E07\u0E44\u0E23",
      options: [
        { id: "a", textTh: "\u0E40\u0E1B\u0E34\u0E14\u0E14\u0E39\u0E02\u0E49\u0E32\u0E07\u0E43\u0E19\u0E01\u0E48\u0E2D\u0E19\u0E27\u0E48\u0E32\u0E21\u0E35\u0E2D\u0E30\u0E44\u0E23 \u0E16\u0E48\u0E32\u0E22\u0E20\u0E32\u0E1E\u0E44\u0E27\u0E49\u0E40\u0E1B\u0E47\u0E19\u0E2B\u0E25\u0E31\u0E01\u0E10\u0E32\u0E19 \u0E41\u0E25\u0E49\u0E27\u0E08\u0E36\u0E07\u0E41\u0E08\u0E49\u0E07\u0E40\u0E08\u0E49\u0E32\u0E2B\u0E19\u0E49\u0E32\u0E17\u0E35\u0E48\u0E43\u0E2B\u0E49\u0E21\u0E32\u0E23\u0E31\u0E1A" },
        { id: "b", textTh: "\u0E23\u0E35\u0E1A\u0E2D\u0E2D\u0E01\u0E2B\u0E48\u0E32\u0E07 \u0E01\u0E31\u0E19\u0E1C\u0E39\u0E49\u0E2D\u0E37\u0E48\u0E19\u0E44\u0E21\u0E48\u0E43\u0E2B\u0E49\u0E40\u0E02\u0E49\u0E32\u0E43\u0E01\u0E25\u0E49 \u0E41\u0E25\u0E30\u0E41\u0E08\u0E49\u0E07\u0E2A\u0E33\u0E19\u0E31\u0E01\u0E07\u0E32\u0E19\u0E1B\u0E23\u0E21\u0E32\u0E13\u0E39\u0E40\u0E1E\u0E37\u0E48\u0E2D\u0E2A\u0E31\u0E19\u0E15\u0E34" },
        { id: "c", textTh: "\u0E22\u0E49\u0E32\u0E22\u0E44\u0E1B\u0E40\u0E01\u0E47\u0E1A\u0E43\u0E19\u0E2B\u0E49\u0E2D\u0E07\u0E17\u0E35\u0E48\u0E1B\u0E34\u0E14\u0E21\u0E34\u0E14\u0E0A\u0E34\u0E14\u0E40\u0E1E\u0E37\u0E48\u0E2D\u0E44\u0E21\u0E48\u0E43\u0E2B\u0E49\u0E1C\u0E39\u0E49\u0E2D\u0E37\u0E48\u0E19\u0E40\u0E02\u0E49\u0E32\u0E43\u0E01\u0E25\u0E49 \u0E41\u0E25\u0E49\u0E27\u0E08\u0E36\u0E07\u0E41\u0E08\u0E49\u0E07\u0E40\u0E08\u0E49\u0E32\u0E2B\u0E19\u0E49\u0E32\u0E17\u0E35\u0E48" },
        { id: "d", textTh: "\u0E2B\u0E48\u0E2D\u0E14\u0E49\u0E27\u0E22\u0E01\u0E23\u0E30\u0E14\u0E32\u0E29\u0E2B\u0E25\u0E32\u0E22\u0E0A\u0E31\u0E49\u0E19 \u0E41\u0E25\u0E49\u0E27\u0E19\u0E33\u0E44\u0E1B\u0E2A\u0E48\u0E07\u0E17\u0E35\u0E48\u0E42\u0E23\u0E07\u0E1E\u0E22\u0E32\u0E1A\u0E32\u0E25\u0E0B\u0E36\u0E48\u0E07\u0E21\u0E35\u0E41\u0E1C\u0E19\u0E01\u0E23\u0E31\u0E07\u0E2A\u0E35\u0E27\u0E34\u0E17\u0E22\u0E32" }
      ],
      correctOptionId: "b",
      explanationTh: "\u0E2A\u0E31\u0E0D\u0E25\u0E31\u0E01\u0E29\u0E13\u0E4C\u0E40\u0E15\u0E37\u0E2D\u0E19\u0E23\u0E30\u0E14\u0E31\u0E1A\u0E2A\u0E39\u0E07\u0E2B\u0E21\u0E32\u0E22\u0E16\u0E36\u0E07\u0E43\u0E2B\u0E49\u0E23\u0E35\u0E1A\u0E2D\u0E2D\u0E01\u0E2B\u0E48\u0E32\u0E07\u0E17\u0E31\u0E19\u0E17\u0E35 \u0E2B\u0E49\u0E32\u0E21\u0E08\u0E31\u0E1A\u0E2B\u0E23\u0E37\u0E2D\u0E40\u0E1B\u0E34\u0E14 \u0E41\u0E08\u0E49\u0E07\u0E1C\u0E39\u0E49\u0E43\u0E2B\u0E0D\u0E48\u0E2B\u0E23\u0E37\u0E2D\u0E2A\u0E33\u0E19\u0E31\u0E01\u0E07\u0E32\u0E19\u0E1B\u0E23\u0E21\u0E32\u0E13\u0E39\u0E40\u0E1E\u0E37\u0E48\u0E2D\u0E2A\u0E31\u0E19\u0E15\u0E34 (\u0E2A\u0E32\u0E22\u0E14\u0E48\u0E27\u0E19 1296) \u0E01\u0E23\u0E13\u0E35\u0E2A\u0E21\u0E38\u0E17\u0E23\u0E1B\u0E23\u0E32\u0E01\u0E32\u0E23 \u0E1E.\u0E28. 2543 \u0E40\u0E01\u0E34\u0E14\u0E08\u0E32\u0E01\u0E01\u0E32\u0E23\u0E19\u0E33\u0E2A\u0E48\u0E27\u0E19\u0E2B\u0E31\u0E27\u0E40\u0E04\u0E23\u0E37\u0E48\u0E2D\u0E07\u0E09\u0E32\u0E22\u0E42\u0E04\u0E1A\u0E2D\u0E25\u0E15\u0E4C-60 \u0E2D\u0E2D\u0E01\u0E21\u0E32\u0E41\u0E25\u0E30\u0E21\u0E35\u0E1C\u0E39\u0E49\u0E44\u0E14\u0E49\u0E23\u0E31\u0E1A\u0E2D\u0E31\u0E19\u0E15\u0E23\u0E32\u0E22\u0E16\u0E36\u0E07\u0E0A\u0E35\u0E27\u0E34\u0E15"
    }),
    choiceTemplate({
      id: "A2",
      category: "application",
      part: "D",
      provenanceTh: `PART D \xB7 ${BOOK} \u0E04\u0E33\u0E16\u0E32\u0E21\u0E17\u0E49\u0E32\u0E22\u0E1A\u0E17\u0E17\u0E35\u0E48 20 \u0E02\u0E49\u0E2D 23`,
      stemTh: "\u0E44\u0E2D\u0E42\u0E0B\u0E42\u0E17\u0E1B\u0E01\u0E31\u0E21\u0E21\u0E31\u0E19\u0E15\u0E23\u0E31\u0E07\u0E2A\u0E35\u0E17\u0E35\u0E48\u0E09\u0E35\u0E14\u0E40\u0E02\u0E49\u0E32\u0E23\u0E48\u0E32\u0E07\u0E01\u0E32\u0E22\u0E40\u0E1E\u0E37\u0E48\u0E2D\u0E15\u0E23\u0E27\u0E08\u0E27\u0E34\u0E19\u0E34\u0E08\u0E09\u0E31\u0E22\u0E04\u0E27\u0E23\u0E21\u0E35\u0E2A\u0E21\u0E1A\u0E31\u0E15\u0E34\u0E43\u0E14",
      options: [
        { id: "a", textTh: "\u0E04\u0E23\u0E36\u0E48\u0E07\u0E0A\u0E35\u0E27\u0E34\u0E15\u0E22\u0E32\u0E27\u0E2B\u0E25\u0E32\u0E22\u0E1E\u0E31\u0E19\u0E1B\u0E35 \u0E40\u0E1E\u0E37\u0E48\u0E2D\u0E43\u0E2B\u0E49\u0E15\u0E23\u0E27\u0E08\u0E0B\u0E49\u0E33\u0E44\u0E14\u0E49\u0E42\u0E14\u0E22\u0E44\u0E21\u0E48\u0E15\u0E49\u0E2D\u0E07\u0E09\u0E35\u0E14\u0E43\u0E2B\u0E21\u0E48" },
        { id: "b", textTh: "\u0E41\u0E1C\u0E48\u0E23\u0E31\u0E07\u0E2A\u0E35\u0E41\u0E2D\u0E25\u0E1F\u0E32\u0E40\u0E02\u0E49\u0E21\u0E02\u0E49\u0E19\u0E21\u0E32\u0E01 \u0E40\u0E1E\u0E37\u0E48\u0E2D\u0E43\u0E2B\u0E49\u0E40\u0E2B\u0E47\u0E19\u0E0A\u0E31\u0E14" },
        { id: "c", textTh: "\u0E04\u0E23\u0E36\u0E48\u0E07\u0E0A\u0E35\u0E27\u0E34\u0E15\u0E2A\u0E31\u0E49\u0E19\u0E41\u0E25\u0E30\u0E2D\u0E31\u0E15\u0E23\u0E32\u0E01\u0E32\u0E23\u0E41\u0E1C\u0E48\u0E23\u0E31\u0E07\u0E2A\u0E35\u0E43\u0E19\u0E23\u0E30\u0E14\u0E31\u0E1A\u0E17\u0E35\u0E48\u0E44\u0E21\u0E48\u0E40\u0E1B\u0E47\u0E19\u0E2D\u0E31\u0E19\u0E15\u0E23\u0E32\u0E22" },
        { id: "d", textTh: "\u0E40\u0E1B\u0E47\u0E19\u0E18\u0E32\u0E15\u0E38\u0E17\u0E35\u0E48\u0E23\u0E48\u0E32\u0E07\u0E01\u0E32\u0E22\u0E14\u0E39\u0E14\u0E0B\u0E36\u0E21\u0E44\u0E21\u0E48\u0E44\u0E14\u0E49\u0E41\u0E25\u0E30\u0E02\u0E31\u0E1A\u0E2D\u0E2D\u0E01\u0E44\u0E21\u0E48\u0E44\u0E14\u0E49" }
      ],
      correctOptionId: "c",
      explanationTh: "\u0E04\u0E23\u0E36\u0E48\u0E07\u0E0A\u0E35\u0E27\u0E34\u0E15\u0E2A\u0E31\u0E49\u0E19 (\u0E44\u0E21\u0E48\u0E01\u0E35\u0E48\u0E0A\u0E31\u0E48\u0E27\u0E42\u0E21\u0E07\u0E16\u0E36\u0E07 2\u20133 \u0E27\u0E31\u0E19) \u0E17\u0E33\u0E43\u0E2B\u0E49\u0E2A\u0E25\u0E32\u0E22\u0E2B\u0E21\u0E14\u0E40\u0E23\u0E47\u0E27\u0E44\u0E21\u0E48\u0E15\u0E01\u0E04\u0E49\u0E32\u0E07 \u0E41\u0E25\u0E30\u0E1B\u0E23\u0E34\u0E21\u0E32\u0E13\u0E23\u0E31\u0E07\u0E2A\u0E35\u0E15\u0E49\u0E2D\u0E07\u0E19\u0E49\u0E2D\u0E22\u0E1E\u0E2D\u0E44\u0E21\u0E48\u0E40\u0E1B\u0E47\u0E19\u0E2D\u0E31\u0E19\u0E15\u0E23\u0E32\u0E22 \u0E2A\u0E48\u0E27\u0E19\u0E23\u0E31\u0E07\u0E2A\u0E35\u0E41\u0E2D\u0E25\u0E1F\u0E32\u0E17\u0E30\u0E25\u0E38\u0E1C\u0E48\u0E32\u0E19\u0E23\u0E48\u0E32\u0E07\u0E01\u0E32\u0E22\u0E2D\u0E2D\u0E01\u0E21\u0E32\u0E43\u0E2B\u0E49\u0E15\u0E23\u0E27\u0E08\u0E27\u0E31\u0E14\u0E44\u0E21\u0E48\u0E44\u0E14\u0E49"
    }),
    numericTemplate({
      id: "A3",
      category: "application",
      part: "C",
      standard: Object.freeze({ power: 39e25 }),
      grid: Object.freeze({ power: [13e25, 78e25, 12e26, 9e25, 5e28] }),
      provenanceTh: provenance("\u0E1B\u0E31\u0E0D\u0E2B\u0E32\u0E17\u0E49\u0E32\u0E22\u0E1A\u0E17\u0E17\u0E35\u0E48 20 \u0E02\u0E49\u0E2D 37", "\u0E40\u0E1B\u0E25\u0E35\u0E48\u0E22\u0E19\u0E40\u0E1B\u0E47\u0E19\u0E14\u0E32\u0E27\u0E24\u0E01\u0E29\u0E4C\u0E2A\u0E21\u0E21\u0E15\u0E34\u0E17\u0E35\u0E48\u0E41\u0E1C\u0E48\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E2D\u0E31\u0E15\u0E23\u0E32\u0E2D\u0E37\u0E48\u0E19"),
      unitLabel: "\u0E01\u0E34\u0E42\u0E25\u0E01\u0E23\u0E31\u0E21\u0E15\u0E48\u0E2D\u0E27\u0E34\u0E19\u0E32\u0E17\u0E35",
      build: ({ power }) => {
        const rate = massKgFromEnergy(power);
        return {
          stemTh: `\u0E14\u0E32\u0E27\u0E24\u0E01\u0E29\u0E4C\u0E14\u0E27\u0E07\u0E2B\u0E19\u0E36\u0E48\u0E07\u0E41\u0E1C\u0E48\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E08\u0E32\u0E01\u0E1F\u0E34\u0E27\u0E0A\u0E31\u0E19\u0E27\u0E34\u0E19\u0E32\u0E17\u0E35\u0E25\u0E30 ${math(`${TEN(power)}\\ \\text{J}`)} \u0E21\u0E27\u0E25\u0E02\u0E2D\u0E07\u0E14\u0E32\u0E27\u0E25\u0E14\u0E25\u0E07\u0E27\u0E34\u0E19\u0E32\u0E17\u0E35\u0E25\u0E30\u0E01\u0E35\u0E48\u0E01\u0E34\u0E42\u0E25\u0E01\u0E23\u0E31\u0E21 \u0E01\u0E33\u0E2B\u0E19\u0E14 ${math(`c = ${TEN(SPEED_OF_LIGHT, 4)}\\ \\text{m/s}`)} (${ASK.threeFigures})`,
          expected: rate,
          solution: {
            given: [`\\dfrac{E}{t} = ${TEN(power)}\\ \\text{J/s}`],
            steps: [
              { labelTh: "\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E17\u0E35\u0E48\u0E41\u0E1C\u0E48\u0E2D\u0E2D\u0E01\u0E43\u0E19 1 \u0E27\u0E34\u0E19\u0E32\u0E17\u0E35", latex: `E = \\left(${TEN(power)}\\ \\text{J/s}\\right)(1\\ \\text{s}) = ${TEN(power)}\\ \\text{J}` },
              { labelTh: "\u0E08\u0E32\u0E01 E = (\u0394m)c\xB2 \u0E15\u0E48\u0E2D\u0E2B\u0E19\u0E36\u0E48\u0E07\u0E27\u0E34\u0E19\u0E32\u0E17\u0E35", latex: `\\dfrac{\\Delta m}{t} = \\dfrac{E/t}{c^2} = \\dfrac{${TEN(power)}}{(${TEN(SPEED_OF_LIGHT, 4)})^2} = ${TEN(rate)}\\ \\text{kg/s}` }
            ],
            answerLatex: `\\dfrac{\\Delta m}{t} = ${TEN(rate)}\\ \\text{kg/s}`,
            notes: []
          }
        };
      }
    }),
    numericTemplate({
      id: "A4",
      category: "application",
      part: "B",
      standard: Object.freeze({ megawatts: 10, efficiency: 0.2 }),
      grid: Object.freeze({ megawatts: [5, 8, 15, 20, 30], efficiency: [0.25, 0.3, 0.33] }),
      provenanceTh: provenance("\u0E1B\u0E31\u0E0D\u0E2B\u0E32\u0E17\u0E49\u0E32\u0E22\u0E1A\u0E17\u0E17\u0E35\u0E48 20 \u0E02\u0E49\u0E2D 35", "\u0E40\u0E1B\u0E25\u0E35\u0E48\u0E22\u0E19\u0E01\u0E33\u0E25\u0E31\u0E07\u0E44\u0E1F\u0E1F\u0E49\u0E32\u0E41\u0E25\u0E30\u0E1B\u0E23\u0E30\u0E2A\u0E34\u0E17\u0E18\u0E34\u0E20\u0E32\u0E1E"),
      unitLabel: "\u0E01\u0E23\u0E31\u0E21 (g)",
      build: ({ megawatts, efficiency }) => {
        const perFission = 33e-12;
        const perDay = reactionRate(megawatts * 1e6, perFission, efficiency) * SECONDS_PER_DAY;
        const molar = particleOf("Pu-239").mass;
        const grams = massOfNuclei(perDay, molar);
        return {
          stemTh: `\u0E42\u0E23\u0E07\u0E44\u0E1F\u0E1F\u0E49\u0E32\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E23\u0E4C\u0E1C\u0E25\u0E34\u0E15\u0E44\u0E1F\u0E1F\u0E49\u0E32 ${megawatts} \u0E40\u0E21\u0E01\u0E30\u0E27\u0E31\u0E15\u0E15\u0E4C \u0E08\u0E32\u0E01\u0E1F\u0E34\u0E0A\u0E0A\u0E31\u0E19\u0E02\u0E2D\u0E07\u0E1E\u0E25\u0E39\u0E42\u0E17\u0E40\u0E19\u0E35\u0E22\u0E21-239 \u0E0B\u0E36\u0E48\u0E07\u0E43\u0E2B\u0E49\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E04\u0E23\u0E31\u0E49\u0E07\u0E25\u0E30 ${math("3.3 \\times 10^{-11}\\ \\text{J}")} \u0E41\u0E25\u0E30\u0E40\u0E1B\u0E25\u0E35\u0E48\u0E22\u0E19\u0E40\u0E1B\u0E47\u0E19\u0E44\u0E1F\u0E1F\u0E49\u0E32\u0E44\u0E14\u0E49\u0E23\u0E49\u0E2D\u0E22\u0E25\u0E30 ${Math.round(efficiency * 100)} \u0E43\u0E19 1 \u0E27\u0E31\u0E19\u0E43\u0E0A\u0E49\u0E1E\u0E25\u0E39\u0E42\u0E17\u0E40\u0E19\u0E35\u0E22\u0E21-239 \u0E01\u0E35\u0E48\u0E01\u0E23\u0E31\u0E21 \u0E01\u0E33\u0E2B\u0E19\u0E14\u0E21\u0E27\u0E25\u0E15\u0E48\u0E2D\u0E42\u0E21\u0E25 ${molar.toFixed(2)} \u0E01\u0E23\u0E31\u0E21 \u0E41\u0E25\u0E30 ${math(`N_A = ${TEN(AVOGADRO)}`)} (${ASK.threeFigures})`,
          expected: grams,
          solution: {
            given: [`P = ${megawatts}\\ \\text{MW}`, `\\eta = ${efficiency}`, "E_1 = 3.3 \\times 10^{-11}\\ \\text{J}"],
            steps: [
              { labelTh: "\u0E08\u0E33\u0E19\u0E27\u0E19\u0E1F\u0E34\u0E0A\u0E0A\u0E31\u0E19\u0E43\u0E19 1 \u0E27\u0E31\u0E19", latex: `n = \\dfrac{Pt}{\\eta E_1} = \\dfrac{(${megawatts} \\times 10^{6})(${SECONDS_PER_DAY})}{(${efficiency})(3.3 \\times 10^{-11})} = ${TEN(perDay)}` },
              { labelTh: "\u0E21\u0E27\u0E25\u0E1E\u0E25\u0E39\u0E42\u0E17\u0E40\u0E19\u0E35\u0E22\u0E21", latex: `m = \\dfrac{nM}{N_A} = \\dfrac{(${TEN(perDay)})(${molar.toFixed(2)})}{${TEN(AVOGADRO)}} = ${TEN(grams)}\\ \\text{g}` }
            ],
            answerLatex: `m = ${TEN(grams)}\\ \\text{g}`,
            notes: []
          }
        };
      }
    }),
    numericTemplate({
      id: "A5",
      category: "application",
      part: "C",
      standard: Object.freeze({ kilograms: 1 }),
      grid: Object.freeze({ kilograms: [0.5, 2, 3, 4, 5] }),
      provenanceTh: provenance("\u0E1B\u0E31\u0E0D\u0E2B\u0E32\u0E17\u0E49\u0E32\u0E22\u0E1A\u0E17\u0E17\u0E35\u0E48 20 \u0E02\u0E49\u0E2D 32", "\u0E40\u0E1B\u0E25\u0E35\u0E48\u0E22\u0E19\u0E21\u0E27\u0E25\u0E14\u0E34\u0E27\u0E40\u0E17\u0E2D\u0E40\u0E23\u0E35\u0E22\u0E21"),
      unitLabel: "\u0E08\u0E39\u0E25 (J)",
      build: ({ kilograms }) => {
        const d = particleOf("H-2").mass;
        const he = particleOf("He-4").mass;
        const defect = 2 * d - he;
        const reactions = nucleiInMass(kilograms * 1e3, d) / 2;
        const energy = reactions * joulesFromMeV(defect * MEV_PER_U);
        return {
          stemTh: `\u0E14\u0E34\u0E27\u0E40\u0E17\u0E2D\u0E40\u0E23\u0E35\u0E22\u0E21\u0E21\u0E27\u0E25 ${kilograms} \u0E01\u0E34\u0E42\u0E25\u0E01\u0E23\u0E31\u0E21 \u0E40\u0E01\u0E34\u0E14\u0E1B\u0E0F\u0E34\u0E01\u0E34\u0E23\u0E34\u0E22\u0E32 ${math(`${particleLatex("H-2")} + ${particleLatex("H-2")} \\rightarrow ${particleLatex("He-4")}`)} \u0E17\u0E31\u0E49\u0E07\u0E2B\u0E21\u0E14 \u0E08\u0E30\u0E44\u0E14\u0E49\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E01\u0E35\u0E48\u0E08\u0E39\u0E25 \u0E01\u0E33\u0E2B\u0E19\u0E14\u0E21\u0E27\u0E25 \u0E14\u0E34\u0E27\u0E40\u0E17\u0E2D\u0E40\u0E23\u0E35\u0E22\u0E21 ${d} u \u0E2E\u0E35\u0E40\u0E25\u0E35\u0E22\u0E21-4 ${he} u, 1 u \u0E40\u0E17\u0E35\u0E22\u0E1A\u0E40\u0E17\u0E48\u0E32 ${MEV_PER_U} MeV, ${math(`N_A = ${TEN(AVOGADRO)}`)} \u0E41\u0E25\u0E30 ${math(`1\\ \\text{eV} = ${TEN(ELEMENTARY_CHARGE_C, 4)}\\ \\text{J}`)} (${ASK.threeFigures})`,
          expected: energy,
          solution: {
            given: [`m = ${kilograms}\\ \\text{kg}`],
            steps: [
              { labelTh: "\u0E21\u0E27\u0E25\u0E17\u0E35\u0E48\u0E25\u0E14\u0E25\u0E07\u0E15\u0E48\u0E2D\u0E1B\u0E0F\u0E34\u0E01\u0E34\u0E23\u0E34\u0E22\u0E32", latex: `\\Delta m = 2(${d}) - ${he} = ${u(defect)}` },
              { labelTh: "\u0E08\u0E33\u0E19\u0E27\u0E19\u0E1B\u0E0F\u0E34\u0E01\u0E34\u0E23\u0E34\u0E22\u0E32 (\u0E43\u0E0A\u0E49\u0E14\u0E34\u0E27\u0E40\u0E17\u0E2D\u0E40\u0E23\u0E35\u0E22\u0E21\u0E04\u0E23\u0E31\u0E49\u0E07\u0E25\u0E30 2 \u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E2A)", latex: `n = \\dfrac{1}{2}\\cdot\\dfrac{(${kilograms} \\times 10^{3})(${TEN(AVOGADRO)})}{${d}} = ${TEN(reactions)}` },
              { labelTh: "\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E17\u0E31\u0E49\u0E07\u0E2B\u0E21\u0E14", latex: `E = n(\\Delta m)(${MEV_PER_U}\\ \\text{MeV/u}) = ${TEN(energy)}\\ \\text{J}` }
            ],
            answerLatex: `E = ${TEN(energy)}\\ \\text{J}`,
            notes: []
          }
        };
      }
    })
  ]);
  var TEMPLATE_BY_ID = new Map(TEMPLATES.map((template) => [template.id, template]));
  var STUDENT_STRIDES = Object.freeze([1, 2, 3, 5]);
  var PRACTICE_TEMPLATE_IDS = Object.freeze(TEMPLATES.map((template) => template.id));
  var STANDARD_ANSWERS = /* @__PURE__ */ new Map();
  function standardAnswerOf(template) {
    if (!STANDARD_ANSWERS.has(template.id)) {
      STANDARD_ANSWERS.set(template.id, template.build({ ...template.standard }).expected);
    }
    return STANDARD_ANSWERS.get(template.id);
  }
  var toleranceOf = (template) => template.tolerance ?? APP_CONFIG.numericAnswerTolerance;
  function acceptsStandardAnswer(template, params) {
    return isWithinRelativeTolerance(standardAnswerOf(template), template.build(params).expected, toleranceOf(template));
  }
  function generateRandomParams(template, studentNumber, seed) {
    const keys = Object.keys(template.grid);
    const retries = ASSESSMENT_SETTINGS.maxGenerationRetries;
    for (let attempt = 0; attempt <= retries; attempt += 1) {
      const random = createSeededRandom(hashSeed(seed, template.id, attempt));
      const params = {};
      keys.forEach((key, k) => {
        const values = template.grid[key];
        const base = randomIndex(random, values.length);
        params[key] = values[(base + studentNumber * STUDENT_STRIDES[k]) % values.length];
      });
      if (template.check(params) && !acceptsStandardAnswer(template, params)) return params;
    }
    throw new QuestionGenerationError(template.id, retries);
  }
  function formatRangeLimit(value, inwards) {
    const exponent = Math.floor(Math.log10(value));
    const figures = exponent >= 3 && exponent < 4 ? 4 : 3;
    let shown = Number(value.toPrecision(figures));
    if (inwards * (shown - value) < -1e-9 * value) shown += inwards * 10 ** (exponent - figures + 1);
    return formatSignificant(shown, figures);
  }
  function acceptedRangeText(expected, tolerance, unitLabel) {
    if (tolerance === 0) return String(expected);
    const low = formatRangeLimit(expected * (1 - tolerance), 1);
    const high = formatRangeLimit(expected * (1 + tolerance), -1);
    return `${low} \u2013 ${high} ${unitLabel}`;
  }
  function buildQuestion(templateId, { mode, studentNumber, seed } = {}) {
    const template = TEMPLATE_BY_ID.get(templateId);
    if (!template) throw new RangeError(`Unknown question template: "${templateId}"`);
    if (mode !== "standard" && mode !== "random") {
      throw new RangeError(`mode must be "standard" or "random" (received: ${String(mode)})`);
    }
    if (mode === "random") {
      const { min, max } = ASSESSMENT_SETTINGS.studentNumberRange;
      if (!Number.isInteger(studentNumber) || studentNumber < min || studentNumber > max) {
        throw new RangeError(`studentNumber must be an integer from ${min} to ${max} (received: ${String(studentNumber)})`);
      }
      if (!Number.isInteger(seed)) throw new TypeError(`seed must be an integer (received: ${String(seed)})`);
    }
    const base = {
      id: template.id,
      category: template.category,
      kind: template.kind,
      type: template.type,
      part: template.part,
      mode
    };
    if (template.type === "choice") {
      const options = mode === "random" ? seededShuffle(template.options, createSeededRandom(hashSeed(seed, template.id, "options"))) : [...template.options];
      return Object.freeze({
        ...base,
        provenanceTh: template.provenanceTh,
        stemTh: template.stemTh,
        options: Object.freeze(options.map((option) => Object.freeze({ ...option }))),
        correctOptionId: template.correctOptionId,
        explanationTh: template.explanationTh,
        params: Object.freeze({})
      });
    }
    const params = mode === "standard" ? { ...template.standard } : generateRandomParams(template, studentNumber, seed);
    const built = template.build(params);
    const tolerance = toleranceOf(template);
    const decimals = built.decimals;
    return Object.freeze({
      ...base,
      provenanceTh: template.provenanceTh({ mode }),
      stemTh: built.stemTh,
      unitLabel: template.unitLabel,
      expected: built.expected,
      tolerance,
      expectedText: built.expectedText ?? `${formatSignificant(built.expected, decimals)} ${template.unitLabel}`,
      acceptedRangeText: acceptedRangeText(built.expected, tolerance, template.unitLabel),
      solution: Object.freeze(built.solution),
      params: Object.freeze({ ...params })
    });
  }
  function buildPracticePaper(context) {
    return PRACTICE_TEMPLATE_IDS.map((id) => buildQuestion(id, context));
  }
  function buildExamPaper({ studentNumber, seed }) {
    const concept = TEMPLATES.filter((template) => template.kind === "concept").map((template) => template.id);
    const calculation = TEMPLATES.filter((template) => template.kind === "calculation").map((template) => template.id);
    const pick = (pool, label, count) => seededShuffle(pool, createSeededRandom(hashSeed(seed, "exam", label))).slice(0, count);
    const ids = [
      ...pick(concept, "concept", ASSESSMENT_SETTINGS.examConceptQuestions),
      ...pick(calculation, "calculation", ASSESSMENT_SETTINGS.examCalculationQuestions)
    ];
    return ids.map((id) => buildQuestion(id, { mode: "random", studentNumber, seed }));
  }

  // src/application/assessment-rules.js
  var THAI_DIGIT_ZERO2 = 3664;
  function formatAttemptCode(seed) {
    return seed.toString(16).toUpperCase().padStart(8, "0");
  }
  function toAsciiDigits(text) {
    let out = "";
    for (const ch of text) {
      const code = ch.codePointAt(0);
      out += code >= THAI_DIGIT_ZERO2 && code <= THAI_DIGIT_ZERO2 + 9 ? String(code - THAI_DIGIT_ZERO2) : ch;
    }
    return out;
  }
  function validateStudentNumber(raw) {
    const { min, max } = ASSESSMENT_SETTINGS.studentNumberRange;
    const rangeMessage = `\u0E40\u0E25\u0E02\u0E17\u0E35\u0E48\u0E15\u0E49\u0E2D\u0E07\u0E40\u0E1B\u0E47\u0E19\u0E08\u0E33\u0E19\u0E27\u0E19\u0E40\u0E15\u0E47\u0E21\u0E15\u0E31\u0E49\u0E07\u0E41\u0E15\u0E48 ${min} \u0E16\u0E36\u0E07 ${max}`;
    let value;
    if (typeof raw === "number") {
      value = raw;
    } else if (typeof raw === "string") {
      const text = toAsciiDigits(raw.trim());
      if (text === "") return { ok: false, messageTh: `\u0E01\u0E23\u0E38\u0E13\u0E32\u0E23\u0E30\u0E1A\u0E38\u0E40\u0E25\u0E02\u0E17\u0E35\u0E48 (${min}\u2013${max})` };
      if (!/^\d{1,3}$/.test(text)) return { ok: false, messageTh: rangeMessage };
      value = Number(text);
    } else {
      return { ok: false, messageTh: `\u0E01\u0E23\u0E38\u0E13\u0E32\u0E23\u0E30\u0E1A\u0E38\u0E40\u0E25\u0E02\u0E17\u0E35\u0E48 (${min}\u2013${max})` };
    }
    if (!Number.isInteger(value) || value < min || value > max) {
      return { ok: false, messageTh: rangeMessage };
    }
    return { ok: true, value };
  }
  function validateFullName(raw) {
    const { min, max } = ASSESSMENT_SETTINGS.fullNameLength;
    if (typeof raw !== "string" || raw.trim() === "") {
      return { ok: false, messageTh: "\u0E01\u0E23\u0E38\u0E13\u0E32\u0E23\u0E30\u0E1A\u0E38\u0E0A\u0E37\u0E48\u0E2D-\u0E19\u0E32\u0E21\u0E2A\u0E01\u0E38\u0E25" };
    }
    const value = raw.trim().replace(/\s+/gu, " ");
    if (value.length < min || value.length > max) {
      return { ok: false, messageTh: `\u0E0A\u0E37\u0E48\u0E2D-\u0E19\u0E32\u0E21\u0E2A\u0E01\u0E38\u0E25\u0E15\u0E49\u0E2D\u0E07\u0E22\u0E32\u0E27 ${min}\u2013${max} \u0E15\u0E31\u0E27\u0E2D\u0E31\u0E01\u0E29\u0E23` };
    }
    if (!/^[\p{L}\p{M} .'-]+$/u.test(value)) {
      return { ok: false, messageTh: "\u0E0A\u0E37\u0E48\u0E2D-\u0E19\u0E32\u0E21\u0E2A\u0E01\u0E38\u0E25\u0E43\u0E0A\u0E49\u0E44\u0E14\u0E49\u0E40\u0E09\u0E1E\u0E32\u0E30\u0E15\u0E31\u0E27\u0E2D\u0E31\u0E01\u0E29\u0E23 \u0E0A\u0E48\u0E2D\u0E07\u0E27\u0E48\u0E32\u0E07 \u0E08\u0E38\u0E14 \u0E02\u0E35\u0E14\u0E01\u0E25\u0E32\u0E07 \u0E41\u0E25\u0E30\u0E40\u0E04\u0E23\u0E37\u0E48\u0E2D\u0E07\u0E2B\u0E21\u0E32\u0E22\u0E2D\u0E31\u0E0D\u0E1B\u0E23\u0E30\u0E01\u0E32\u0E28\u0E40\u0E14\u0E35\u0E48\u0E22\u0E27" };
    }
    return { ok: true, value };
  }
  function validateClassroom(raw) {
    const { min, max } = ASSESSMENT_SETTINGS.classroomLength;
    if (typeof raw !== "string" || raw.trim() === "") {
      return { ok: false, messageTh: "\u0E01\u0E23\u0E38\u0E13\u0E32\u0E23\u0E30\u0E1A\u0E38\u0E0A\u0E31\u0E49\u0E19/\u0E2B\u0E49\u0E2D\u0E07 \u0E40\u0E0A\u0E48\u0E19 \u0E21.6/1" };
    }
    const value = raw.trim().replace(/\s+/gu, " ");
    if (value.length < min || value.length > max) {
      return { ok: false, messageTh: `\u0E0A\u0E31\u0E49\u0E19/\u0E2B\u0E49\u0E2D\u0E07\u0E15\u0E49\u0E2D\u0E07\u0E22\u0E32\u0E27 ${min}\u2013${max} \u0E15\u0E31\u0E27\u0E2D\u0E31\u0E01\u0E29\u0E23` };
    }
    if (!/^[\p{L}\p{M}\p{N} ./-]+$/u.test(value)) {
      return { ok: false, messageTh: "\u0E0A\u0E31\u0E49\u0E19/\u0E2B\u0E49\u0E2D\u0E07\u0E43\u0E0A\u0E49\u0E44\u0E14\u0E49\u0E40\u0E09\u0E1E\u0E32\u0E30\u0E15\u0E31\u0E27\u0E2D\u0E31\u0E01\u0E29\u0E23 \u0E15\u0E31\u0E27\u0E40\u0E25\u0E02 \u0E0A\u0E48\u0E2D\u0E07\u0E27\u0E48\u0E32\u0E07 \u0E08\u0E38\u0E14 \u0E02\u0E35\u0E14\u0E40\u0E09\u0E35\u0E22\u0E07 \u0E41\u0E25\u0E30\u0E02\u0E35\u0E14\u0E01\u0E25\u0E32\u0E07" };
    }
    return { ok: true, value };
  }
  function validateLearner(input = {}) {
    const name = validateFullName(input.fullName);
    const classroom = validateClassroom(input.classroom);
    const number = validateStudentNumber(input.studentNumber);
    if (name.ok && classroom.ok && number.ok) {
      return { ok: true, value: { fullName: name.value, classroom: classroom.value, studentNumber: number.value } };
    }
    const errors = {};
    if (!name.ok) errors.fullName = name.messageTh;
    if (!classroom.ok) errors.classroom = classroom.messageTh;
    if (!number.ok) errors.studentNumber = number.messageTh;
    return { ok: false, errors };
  }
  var NUMERIC_FORMAT_HELP = "\u0E1B\u0E49\u0E2D\u0E19\u0E40\u0E1B\u0E47\u0E19\u0E15\u0E31\u0E27\u0E40\u0E25\u0E02 \u0E40\u0E0A\u0E48\u0E19 12.5 \u0E2B\u0E23\u0E37\u0E2D 2.5e-6 \u0E2B\u0E23\u0E37\u0E2D 2.5\xD710^-6 (\u0E43\u0E0A\u0E49\u0E08\u0E38\u0E14\u0E40\u0E1B\u0E47\u0E19\u0E08\u0E38\u0E14\u0E17\u0E28\u0E19\u0E34\u0E22\u0E21 \u0E44\u0E21\u0E48\u0E43\u0E2A\u0E48\u0E08\u0E38\u0E25\u0E20\u0E32\u0E04\u0E41\u0E25\u0E30\u0E2B\u0E19\u0E48\u0E27\u0E22)";
  function gradeAnswer(question, rawAnswer) {
    if (typeof rawAnswer !== "string" || rawAnswer.trim() === "") {
      return { status: "blank", isCorrect: false, messageTh: "\u0E22\u0E31\u0E07\u0E44\u0E21\u0E48\u0E44\u0E14\u0E49\u0E15\u0E2D\u0E1A" };
    }
    if (rawAnswer.length > ASSESSMENT_SETTINGS.maxAnswerLength) {
      return { status: "invalid", isCorrect: false, messageTh: "\u0E04\u0E33\u0E15\u0E2D\u0E1A\u0E22\u0E32\u0E27\u0E40\u0E01\u0E34\u0E19\u0E44\u0E1B" };
    }
    if (question.type === "choice") {
      const known = question.options.some((option) => option.id === rawAnswer);
      if (!known) return { status: "invalid", isCorrect: false, messageTh: "\u0E15\u0E31\u0E27\u0E40\u0E25\u0E37\u0E2D\u0E01\u0E17\u0E35\u0E48\u0E40\u0E25\u0E37\u0E2D\u0E01\u0E44\u0E21\u0E48\u0E16\u0E39\u0E01\u0E15\u0E49\u0E2D\u0E07" };
      const isCorrect2 = rawAnswer === question.correctOptionId;
      return { status: isCorrect2 ? "correct" : "incorrect", isCorrect: isCorrect2 };
    }
    const parsed = parseNumericAnswer(rawAnswer);
    if (!parsed.ok) {
      return {
        status: "invalid",
        isCorrect: false,
        messageTh: parsed.reason === "range" ? "\u0E04\u0E48\u0E32\u0E19\u0E35\u0E49\u0E43\u0E2B\u0E0D\u0E48\u0E2B\u0E23\u0E37\u0E2D\u0E40\u0E25\u0E47\u0E01\u0E40\u0E01\u0E34\u0E19\u0E44\u0E1B \u0E2B\u0E23\u0E37\u0E2D\u0E2B\u0E32\u0E23\u0E14\u0E49\u0E27\u0E22\u0E28\u0E39\u0E19\u0E22\u0E4C" : NUMERIC_FORMAT_HELP
      };
    }
    const isCorrect = isWithinRelativeTolerance(parsed.value, question.expected, question.tolerance);
    return { status: isCorrect ? "correct" : "incorrect", isCorrect, value: parsed.value };
  }
  function scorePaper(questions, answers) {
    const perQuestion = APP_CONFIG.exam.scorePerQuestion;
    const items = questions.map((question) => {
      const graded = gradeAnswer(question, answers[question.id]);
      return {
        questionId: question.id,
        status: graded.status,
        isCorrect: graded.isCorrect,
        score: graded.isCorrect ? perQuestion : 0,
        maxScore: perQuestion
      };
    });
    const score = items.reduce((sum, item) => sum + item.score, 0);
    const maxScore = items.length * perQuestion;
    return {
      items,
      score,
      maxScore,
      correctCount: items.filter((item) => item.isCorrect).length,
      percent: maxScore === 0 ? 0 : score / maxScore * 100,
      passed: score >= APP_CONFIG.exam.passingScore
    };
  }

  // src/application/practice-session.js
  var PracticeSession = class {
    /**
     * @param {{ mode?: 'standard'|'random', studentNumber?: unknown, seed?: number }} [options]
     *   Random mode needs a valid student number (1–40) and an integer seed.
     * @throws {RangeError|TypeError} For an unknown mode, a bad student number or a missing seed.
     * @throws {import('./assessment-bank.js').QuestionGenerationError} When a question cannot be generated safely.
     */
    constructor({ mode = "standard", studentNumber, seed } = {}) {
      if (mode !== "standard" && mode !== "random") {
        throw new RangeError(`mode must be "standard" or "random" (received: ${String(mode)})`);
      }
      this.mode = mode;
      this.studentNumber = null;
      this.seed = null;
      if (mode === "random") {
        const checked = validateStudentNumber(studentNumber);
        if (!checked.ok) throw new RangeError(checked.messageTh);
        if (!Number.isInteger(seed)) throw new TypeError("seed must be an integer in random mode");
        this.studentNumber = checked.value;
        this.seed = seed;
      }
      this.questions = Object.freeze(
        buildPracticePaper(mode === "random" ? { mode, studentNumber: this.studentNumber, seed } : { mode })
      );
      this.results = /* @__PURE__ */ new Map();
    }
    /**
     * @param {string} questionId
     * @returns {Readonly<object>}
     * @throws {RangeError} For an unknown id.
     */
    getQuestion(questionId) {
      const question = this.questions.find((item) => item.id === questionId);
      if (!question) throw new RangeError(`Unknown question: "${questionId}"`);
      return question;
    }
    /**
     * Check an answer. A blank or unreadable answer is returned as such and is NOT recorded, so a typo
     * never counts as a wrong attempt.
     * @param {string} questionId
     * @param {string} rawAnswer
     * @returns {ReturnType<typeof gradeAnswer>}
     */
    check(questionId, rawAnswer) {
      const question = this.getQuestion(questionId);
      const graded = gradeAnswer(question, rawAnswer);
      if (graded.status === "correct" || graded.status === "incorrect") {
        this.results.set(questionId, { status: graded.status, answer: rawAnswer });
      }
      return graded;
    }
    /** Forget the result of one question so it can be answered again (the numbers stay the same). */
    retry(questionId) {
      this.getQuestion(questionId);
      this.results.delete(questionId);
    }
    /**
     * @param {string} questionId
     * @returns {{ status: QuestionStatus, answer: string }}
     */
    getState(questionId) {
      this.getQuestion(questionId);
      const result = this.results.get(questionId);
      return result ? { status: result.status, answer: result.answer } : { status: "unanswered", answer: "" };
    }
    /**
     * @returns {{ total: number, answered: number, correct: number,
     *             categories: { id: string, shortTh: string, titleTh: string, total: number, answered: number, correct: number }[] }}
     */
    getProgress() {
      const categories = QUESTION_CATEGORIES.map((category) => {
        const members = this.questions.filter((question) => question.category === category.id);
        const answered = members.filter((question) => this.results.has(question.id)).length;
        const correct = members.filter((question) => this.results.get(question.id)?.status === "correct").length;
        return { ...category, total: members.length, answered, correct };
      });
      return {
        total: this.questions.length,
        answered: categories.reduce((sum, item) => sum + item.answered, 0),
        correct: categories.reduce((sum, item) => sum + item.correct, 0),
        categories
      };
    }
  };

  // src/adapters/ui/assessment-view.js
  var OPTION_LETTERS = Object.freeze(["\u0E01", "\u0E02", "\u0E04", "\u0E07", "\u0E08"]);
  var NOTE_STYLES2 = Object.freeze({
    info: { box: "bg-sky-50 border-sky-200 text-sky-900", icon: "fa-solid fa-circle-info text-sky-600" },
    warning: { box: "bg-amber-50 border-amber-300 text-amber-900", icon: "fa-solid fa-triangle-exclamation text-amber-600" }
  });
  function el2(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== void 0) node.textContent = text;
    return node;
  }
  function icon(classes) {
    const node = el2("i", classes);
    node.setAttribute("aria-hidden", "true");
    return node;
  }
  function createAttemptSeed() {
    const cryptoApi = globalThis.crypto;
    if (cryptoApi && typeof cryptoApi.getRandomValues === "function") {
      return cryptoApi.getRandomValues(new Uint32Array(1))[0];
    }
    return Math.floor(Math.random() * 4294967296) >>> 0;
  }
  function renderMath(container) {
    KaTeXAdapter.renderAllMath(container);
  }
  function categoryLabel(question) {
    const category = QUESTION_CATEGORIES.find((item) => item.id === question.category);
    return category ? category.shortTh : question.category;
  }
  function createQuestionForm(question, { idPrefix, number, value = "", disabled = false, onChange, onEnter }) {
    const root = el2("div", "space-y-3");
    const heading = el2("h4", "text-base md:text-lg font-bold text-slate-900 focus:outline-none", `\u0E02\u0E49\u0E2D ${number}`);
    heading.id = `${idPrefix}-heading`;
    heading.tabIndex = -1;
    const chips = el2("div", "flex flex-wrap items-center gap-1.5");
    chips.append(
      el2("span", "text-[11px] font-bold bg-indigo-100 text-indigo-900 border border-indigo-300 rounded-full px-2 py-0.5", categoryLabel(question)),
      el2("span", "text-[11px] font-bold bg-cyan-100 text-cyan-900 border border-cyan-300 rounded-full px-2 py-0.5", PART_LABELS[question.part]),
      el2(
        "span",
        "text-[11px] font-bold bg-slate-100 text-slate-800 border border-slate-300 rounded-full px-2 py-0.5",
        question.type === "choice" ? "\u0E40\u0E25\u0E37\u0E2D\u0E01\u0E04\u0E33\u0E15\u0E2D\u0E1A" : "\u0E04\u0E33\u0E19\u0E27\u0E13"
      )
    );
    const headRow = el2("div", "flex flex-wrap items-center justify-between gap-2");
    headRow.append(heading, chips);
    const provenance2 = el2("p", "text-[11px] text-slate-600 leading-relaxed", `\u0E17\u0E35\u0E48\u0E21\u0E32: ${question.provenanceTh}`);
    const stem = el2("p", "text-sm md:text-base text-slate-900 leading-relaxed", question.stemTh);
    stem.id = `${idPrefix}-stem`;
    root.append(headRow, provenance2, stem);
    const error = el2("p", "hidden text-xs font-bold text-red-700 flex items-start gap-1");
    error.id = `${idPrefix}-error`;
    error.setAttribute("role", "alert");
    let getValue;
    let setValue;
    let setDisabled;
    let focus;
    if (question.type === "choice") {
      const fieldset = el2("fieldset", "space-y-2");
      fieldset.setAttribute("aria-describedby", stem.id);
      fieldset.append(el2("legend", "sr-only", `\u0E02\u0E49\u0E2D ${number} \u0E40\u0E25\u0E37\u0E2D\u0E01\u0E04\u0E33\u0E15\u0E2D\u0E1A\u0E40\u0E1E\u0E35\u0E22\u0E07\u0E02\u0E49\u0E2D\u0E40\u0E14\u0E35\u0E22\u0E27`));
      const radios = [];
      question.options.forEach((option, index) => {
        const label = el2(
          "label",
          "flex items-start gap-3 rounded-xl border border-slate-300 bg-white px-3 py-2.5 min-h-[44px] cursor-pointer hover:bg-slate-50 has-[:checked]:border-blue-600 has-[:checked]:bg-blue-50 has-[:disabled]:cursor-default"
        );
        const radio = el2("input", "mt-1 h-5 w-5 shrink-0 accent-blue-600");
        radio.type = "radio";
        radio.name = `${idPrefix}-choice`;
        radio.value = option.id;
        radio.id = `${idPrefix}-option-${option.id}`;
        radio.addEventListener("change", () => {
          error.classList.add("hidden");
          if (onChange) onChange(option.id);
        });
        radios.push(radio);
        label.append(
          radio,
          el2("span", "font-bold text-slate-700 shrink-0", `${OPTION_LETTERS[index]}.`),
          el2("span", "text-sm md:text-base text-slate-900 leading-relaxed min-w-0", option.textTh)
        );
        fieldset.append(label);
      });
      root.append(fieldset);
      getValue = () => radios.find((radio) => radio.checked)?.value ?? "";
      setValue = (next) => radios.forEach((radio) => {
        radio.checked = radio.value === next;
      });
      setDisabled = (state) => radios.forEach((radio) => {
        radio.disabled = state;
      });
      focus = () => (radios.find((radio) => radio.checked) ?? radios[0]).focus();
    } else {
      const field = el2("div", "space-y-1.5");
      const label = el2("label", "text-sm font-bold text-slate-800", "\u0E04\u0E33\u0E15\u0E2D\u0E1A\u0E02\u0E2D\u0E07\u0E04\u0E38\u0E13");
      label.htmlFor = `${idPrefix}-answer`;
      const row = el2("div", "flex items-center gap-2 flex-wrap");
      const input = el2(
        "input",
        "w-full max-w-xs rounded-lg border-2 border-slate-300 bg-white px-3 py-2 min-h-[44px] font-mono text-base text-slate-900 focus:border-blue-600 disabled:bg-slate-100"
      );
      input.type = "text";
      input.id = `${idPrefix}-answer`;
      input.inputMode = question.tolerance === 0 ? "numeric" : "text";
      input.autocomplete = "off";
      input.spellcheck = false;
      input.setAttribute("autocapitalize", "off");
      input.maxLength = ASSESSMENT_SETTINGS.maxAnswerLength;
      input.setAttribute("aria-describedby", `${idPrefix}-hint ${error.id}`);
      input.addEventListener("input", () => {
        error.classList.add("hidden");
        if (onChange) onChange(input.value);
      });
      input.addEventListener("keydown", (event) => {
        if (event.key === "Enter" && onEnter) {
          event.preventDefault();
          onEnter();
        }
      });
      const unit = el2("span", "font-mono font-bold text-slate-800", question.unitLabel);
      unit.id = `${idPrefix}-unit`;
      row.append(input, unit);
      const hint = el2(
        "p",
        "text-xs text-slate-600 leading-relaxed",
        numericHint(question)
      );
      hint.id = `${idPrefix}-hint`;
      field.append(label, row, hint);
      root.append(field);
      getValue = () => input.value;
      setValue = (next) => {
        input.value = next;
      };
      setDisabled = (state) => {
        input.disabled = state;
      };
      focus = () => input.focus();
    }
    root.append(error);
    setValue(value);
    setDisabled(disabled);
    const showError = (message) => {
      error.replaceChildren(icon("fa-solid fa-circle-exclamation mt-0.5"), el2("span", "", message));
      error.classList.remove("hidden");
    };
    const clearError = () => error.classList.add("hidden");
    return { root, heading, getValue, setValue, setDisabled, showError, clearError, focus };
  }
  function toleranceLabel({ tolerance }) {
    return tolerance === 0 ? "\u0E15\u0E49\u0E2D\u0E07\u0E15\u0E23\u0E07\u0E17\u0E38\u0E01\u0E2B\u0E25\u0E31\u0E01" : `\xB1${Math.round(tolerance * 100)}%`;
  }
  function numericHint(question) {
    if (question.tolerance === 0) return "\u0E15\u0E2D\u0E1A\u0E40\u0E1B\u0E47\u0E19\u0E08\u0E33\u0E19\u0E27\u0E19\u0E40\u0E15\u0E47\u0E21 (\u0E04\u0E33\u0E15\u0E2D\u0E1A\u0E15\u0E49\u0E2D\u0E07\u0E15\u0E23\u0E07\u0E17\u0E38\u0E01\u0E2B\u0E25\u0E31\u0E01)";
    const unit = question.unitLabel.startsWith("(") ? "" : `\u0E43\u0E19\u0E2B\u0E19\u0E48\u0E27\u0E22 ${question.unitLabel} `;
    return `\u0E15\u0E2D\u0E1A\u0E40\u0E1B\u0E47\u0E19\u0E15\u0E31\u0E27\u0E40\u0E25\u0E02${unit === "" ? " " : unit}\u0E43\u0E0A\u0E49\u0E08\u0E38\u0E14\u0E40\u0E1B\u0E47\u0E19\u0E08\u0E38\u0E14\u0E17\u0E28\u0E19\u0E34\u0E22\u0E21 \u0E44\u0E21\u0E48\u0E43\u0E2A\u0E48\u0E08\u0E38\u0E25\u0E20\u0E32\u0E04 \u0E40\u0E0A\u0E48\u0E19 12.5 \u0E2B\u0E23\u0E37\u0E2D 2.5e-6 \u0E2B\u0E23\u0E37\u0E2D 2.5\xD710^-6 (\u0E22\u0E2D\u0E21\u0E23\u0E31\u0E1A\u0E04\u0E27\u0E32\u0E21\u0E04\u0E25\u0E32\u0E14\u0E40\u0E04\u0E25\u0E37\u0E48\u0E2D\u0E19\u0E44\u0E21\u0E48\u0E40\u0E01\u0E34\u0E19 ${toleranceLabel(question)} \u0E08\u0E32\u0E01\u0E04\u0E48\u0E32\u0E17\u0E35\u0E48\u0E04\u0E33\u0E19\u0E27\u0E13\u0E44\u0E14\u0E49)`;
  }
  function noteBox(note) {
    const style = NOTE_STYLES2[note.kind] ?? NOTE_STYLES2.info;
    const box = el2("div", `flex items-start gap-2 rounded-xl border px-3 py-2 text-xs leading-relaxed ${style.box}`);
    box.append(icon(`${style.icon} mt-0.5`), el2("span", "", note.textTh));
    return box;
  }
  function createSolution(question) {
    const box = el2("div", "space-y-3");
    if (question.type === "choice") {
      const position = question.options.findIndex((option) => option.id === question.correctOptionId);
      const correct = question.options[position];
      const answer2 = el2("div", "rounded-xl bg-emerald-50 border border-emerald-300 px-4 py-2");
      answer2.append(
        el2("div", "text-xs font-bold text-emerald-800", "\u0E04\u0E33\u0E15\u0E2D\u0E1A\u0E17\u0E35\u0E48\u0E16\u0E39\u0E01\u0E15\u0E49\u0E2D\u0E07"),
        el2("div", "text-sm text-emerald-950", `${OPTION_LETTERS[position]}. ${correct.textTh}`)
      );
      const why = el2("div", "rounded-xl bg-slate-50 border border-slate-200 px-4 py-2");
      why.append(el2("div", "text-xs font-bold text-slate-600", "\u0E40\u0E2B\u0E15\u0E38\u0E1C\u0E25"), el2("p", "text-sm text-slate-900 leading-relaxed", question.explanationTh));
      box.append(answer2, why);
      return box;
    }
    const { solution } = question;
    const given = el2("ul", "flex flex-wrap gap-x-5 gap-y-1 text-sm text-slate-800");
    solution.given.forEach((latex) => given.append(el2("li", "", `\\(${latex}\\)`)));
    const givenBlock = el2("div", "space-y-1");
    givenBlock.append(el2("div", "text-xs font-bold text-slate-500 uppercase tracking-wide", "\u0E01\u0E33\u0E2B\u0E19\u0E14\u0E43\u0E2B\u0E49"), given);
    const steps = el2("ol", "space-y-2");
    solution.steps.forEach((step, index) => {
      const item = el2("li", "rounded-xl bg-slate-50 border border-slate-200 px-3 py-2");
      item.append(
        el2("div", "text-xs font-bold text-slate-600", `${index + 1}. ${step.labelTh}`),
        el2("div", "text-sm text-slate-900 overflow-x-auto", `\\[${step.latex}\\]`)
      );
      steps.append(item);
    });
    const answer = el2("div", "rounded-xl bg-emerald-50 border border-emerald-300 px-4 py-2");
    answer.append(
      el2("div", "text-xs font-bold text-emerald-800", "\u0E04\u0E33\u0E15\u0E2D\u0E1A"),
      el2("div", "text-sm text-emerald-950 overflow-x-auto", `\\[${solution.answerLatex}\\]`),
      el2("div", "text-xs text-emerald-900", `\u0E04\u0E48\u0E32\u0E17\u0E35\u0E48\u0E22\u0E2D\u0E21\u0E23\u0E31\u0E1A (${toleranceLabel(question)}): ${question.acceptedRangeText}`)
    );
    box.append(givenBlock, steps, answer, ...solution.notes.map(noteBox));
    return box;
  }
  function correctAnswerText(question) {
    if (question.type === "choice") {
      const position = question.options.findIndex((option) => option.id === question.correctOptionId);
      return `${OPTION_LETTERS[position]}.`;
    }
    return question.expectedText;
  }

  // src/adapters/ui/practice-ui.js
  var CHIP_BASE = "relative min-w-[44px] min-h-[44px] px-2 rounded-lg border-2 text-sm font-bold flex items-center justify-center gap-1 cursor-pointer transition";
  var CHIP_STATE = Object.freeze({
    unanswered: "bg-white border-slate-300 text-slate-800 hover:bg-slate-50",
    correct: "bg-emerald-100 border-emerald-600 text-emerald-950",
    incorrect: "bg-rose-100 border-rose-600 text-rose-950"
  });
  var CHIP_CURRENT = "ring-2 ring-offset-2 ring-blue-600";
  var STATUS_TEXT = Object.freeze({ unanswered: "\u0E22\u0E31\u0E07\u0E44\u0E21\u0E48\u0E44\u0E14\u0E49\u0E15\u0E2D\u0E1A", correct: "\u0E15\u0E2D\u0E1A\u0E16\u0E39\u0E01", incorrect: "\u0E15\u0E2D\u0E1A\u0E44\u0E21\u0E48\u0E16\u0E39\u0E01" });
  var BUTTON_PRIMARY = "min-h-[44px] px-5 py-2 rounded-lg text-sm font-bold bg-blue-600 text-white hover:bg-blue-700 border border-blue-700 cursor-pointer flex items-center justify-center gap-1.5";
  var BUTTON_SECONDARY = "min-h-[44px] px-5 py-2 rounded-lg text-sm font-bold bg-white text-slate-700 border border-slate-300 hover:bg-slate-100 cursor-pointer flex items-center justify-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed";
  var PracticeUIAdapter = class {
    /**
     * Wire PRA01 if its markup is present.
     * @param {Document} [root=document]
     * @returns {{ getSession: () => PracticeSession | null } | null} null when `#practice-setup` is absent.
     */
    static init(root = document) {
      const host = root.getElementById("sec-practice");
      const setup = host?.querySelector("#practice-setup");
      if (!host || !setup) return null;
      const q = (selector) => {
        const node = host.querySelector(selector);
        if (!node) throw new Error(`PracticeUIAdapter: missing ${selector}`);
        return node;
      };
      const workspace = q("#practice-workspace");
      const modeRadios = [...host.querySelectorAll('input[name="practice-mode"]')];
      const numberField = q("#practice-number-field");
      const numberInput = q("#practice-number");
      const numberError = q("#practice-number-error");
      const startButton = q("#practice-start");
      const scoreText = q("#practice-score");
      const modeLabel = q("#practice-mode-label");
      const newSetButton = q("#practice-new-set");
      const changeButton = q("#practice-change");
      const navigator = q("#practice-navigator");
      const panel = q("#practice-question");
      const liveStatus = q("#practice-status");
      let session = null;
      let index = 0;
      let form = null;
      const selectedMode = () => modeRadios.find((radio) => radio.checked)?.value ?? "standard";
      const syncModeFields = () => {
        numberField.classList.toggle("hidden", selectedMode() !== "random");
        numberError.classList.add("hidden");
      };
      modeRadios.forEach((radio) => radio.addEventListener("change", syncModeFields));
      numberInput.addEventListener("input", () => numberError.classList.add("hidden"));
      numberInput.addEventListener("keydown", (event) => {
        if (event.key === "Enter") {
          event.preventDefault();
          start();
        }
      });
      syncModeFields();
      function announce(message) {
        liveStatus.textContent = message;
      }
      function updateSummary() {
        const progress = session.getProgress();
        scoreText.textContent = `\u0E15\u0E2D\u0E1A\u0E16\u0E39\u0E01 ${progress.correct} \u0E08\u0E32\u0E01 ${progress.total} \u0E02\u0E49\u0E2D (\u0E15\u0E2D\u0E1A\u0E41\u0E25\u0E49\u0E27 ${progress.answered} \u0E02\u0E49\u0E2D)`;
        const base = session.mode === "random" ? `\u0E42\u0E2B\u0E21\u0E14\u0E2A\u0E38\u0E48\u0E21\u0E15\u0E31\u0E27\u0E40\u0E25\u0E02 \xB7 \u0E40\u0E25\u0E02\u0E17\u0E35\u0E48 ${session.studentNumber} \xB7 \u0E23\u0E2B\u0E31\u0E2A\u0E0A\u0E38\u0E14 ${formatAttemptCode(session.seed)}` : "\u0E42\u0E2B\u0E21\u0E14\u0E21\u0E32\u0E15\u0E23\u0E10\u0E32\u0E19 \xB7 \u0E15\u0E31\u0E27\u0E40\u0E25\u0E02\u0E15\u0E32\u0E21\u0E15\u0E33\u0E23\u0E32\u0E41\u0E25\u0E30\u0E15\u0E31\u0E27\u0E2D\u0E22\u0E48\u0E32\u0E07\u0E43\u0E19\u0E1A\u0E17\u0E40\u0E23\u0E35\u0E22\u0E19";
        modeLabel.textContent = base;
        newSetButton.classList.toggle("hidden", session.mode !== "random");
      }
      function renderNavigator() {
        const progress = session.getProgress();
        const groups = QUESTION_CATEGORIES.map((category) => {
          const info = progress.categories.find((item) => item.id === category.id);
          const group = el2("div", "space-y-1.5");
          group.setAttribute("role", "group");
          group.setAttribute("aria-label", category.titleTh);
          group.append(
            el2("div", "text-xs font-bold text-slate-700", `${category.titleTh} (\u0E15\u0E2D\u0E1A\u0E16\u0E39\u0E01 ${info.correct}/${info.total})`)
          );
          const chips = el2("div", "flex flex-wrap gap-2");
          session.questions.forEach((question, position) => {
            if (question.category !== category.id) return;
            const state = session.getState(question.id).status;
            const chip = el2("button", `${CHIP_BASE} ${CHIP_STATE[state]} ${position === index ? CHIP_CURRENT : ""}`);
            chip.type = "button";
            chip.dataset.questionId = question.id;
            chip.dataset.state = state;
            chip.setAttribute("aria-label", `\u0E02\u0E49\u0E2D ${position + 1} ${STATUS_TEXT[state]}`);
            if (position === index) chip.setAttribute("aria-current", "step");
            chip.append(el2("span", "", String(position + 1)));
            if (state !== "unanswered") {
              chip.append(icon(state === "correct" ? "fa-solid fa-check text-xs" : "fa-solid fa-xmark text-xs"));
            }
            chip.addEventListener("click", () => goTo(position));
            chips.append(chip);
          });
          group.append(chips);
          return group;
        });
        navigator.replaceChildren(...groups);
      }
      function feedbackNode(question, graded, answer) {
        const correct = graded.status === "correct";
        const box = el2(
          "div",
          `space-y-3 rounded-2xl border-2 p-4 ${correct ? "border-emerald-500 bg-emerald-50" : "border-rose-400 bg-rose-50"}`
        );
        box.dataset.feedback = graded.status;
        if (question.type === "numeric") box.dataset.expected = String(question.expected);
        box.tabIndex = -1;
        box.setAttribute("role", "group");
        box.setAttribute("aria-label", `\u0E1C\u0E25\u0E01\u0E32\u0E23\u0E15\u0E23\u0E27\u0E08\u0E02\u0E49\u0E2D ${index + 1}: ${correct ? "\u0E16\u0E39\u0E01\u0E15\u0E49\u0E2D\u0E07" : "\u0E22\u0E31\u0E07\u0E44\u0E21\u0E48\u0E16\u0E39\u0E01\u0E15\u0E49\u0E2D\u0E07"}`);
        const title = el2("div", `flex items-center gap-2 text-base font-extrabold ${correct ? "text-emerald-900" : "text-rose-900"}`);
        title.append(
          icon(correct ? "fa-solid fa-circle-check" : "fa-solid fa-circle-xmark"),
          el2("span", "", correct ? "\u0E16\u0E39\u0E01\u0E15\u0E49\u0E2D\u0E07" : "\u0E22\u0E31\u0E07\u0E44\u0E21\u0E48\u0E16\u0E39\u0E01\u0E15\u0E49\u0E2D\u0E07")
        );
        box.append(title);
        if (question.type === "numeric") {
          box.append(
            el2("p", "text-sm text-slate-900", `\u0E04\u0E33\u0E15\u0E2D\u0E1A\u0E02\u0E2D\u0E07\u0E04\u0E38\u0E13: ${answer} ${question.unitLabel}`),
            el2("p", "text-sm text-slate-900", `\u0E04\u0E33\u0E15\u0E2D\u0E1A\u0E17\u0E35\u0E48\u0E16\u0E39\u0E01\u0E15\u0E49\u0E2D\u0E07: ${correctAnswerText(question)}`)
          );
        }
        const details = el2("details", "rounded-xl bg-white border border-slate-200 p-3");
        details.open = true;
        const body = el2("div", "mt-3");
        body.append(createSolution(question));
        details.append(el2("summary", "cursor-pointer text-sm font-bold text-blue-700", "\u0E04\u0E33\u0E2D\u0E18\u0E34\u0E1A\u0E32\u0E22\u0E41\u0E25\u0E30\u0E27\u0E34\u0E18\u0E35\u0E04\u0E34\u0E14"), body);
        box.append(details);
        return box;
      }
      function renderQuestion({ focus = false } = {}) {
        const question = session.questions[index];
        const state = session.getState(question.id);
        const answered = state.status !== "unanswered";
        const feedbackHost = el2("div", "space-y-3");
        form = createQuestionForm(question, {
          idPrefix: "practice-q",
          number: index + 1,
          value: state.answer,
          disabled: answered,
          onEnter: () => check()
        });
        const checkButton = el2("button", BUTTON_PRIMARY);
        checkButton.type = "button";
        checkButton.id = "practice-check";
        checkButton.append(icon("fa-solid fa-circle-check"), el2("span", "", "\u0E15\u0E23\u0E27\u0E08\u0E04\u0E33\u0E15\u0E2D\u0E1A"));
        checkButton.addEventListener("click", () => check());
        checkButton.classList.toggle("hidden", answered);
        const retryButton = el2("button", BUTTON_SECONDARY);
        retryButton.type = "button";
        retryButton.id = "practice-retry";
        retryButton.append(icon("fa-solid fa-rotate-left"), el2("span", "", "\u0E25\u0E2D\u0E07\u0E15\u0E2D\u0E1A\u0E43\u0E2B\u0E21\u0E48"));
        retryButton.addEventListener("click", () => {
          session.retry(question.id);
          refresh({ focusForm: true });
        });
        retryButton.classList.toggle("hidden", !answered);
        const prev = el2("button", BUTTON_SECONDARY);
        prev.type = "button";
        prev.id = "practice-prev";
        prev.append(icon("fa-solid fa-chevron-left"), el2("span", "", "\u0E02\u0E49\u0E2D\u0E01\u0E48\u0E2D\u0E19\u0E2B\u0E19\u0E49\u0E32"));
        prev.disabled = index === 0;
        prev.addEventListener("click", () => goTo(index - 1));
        const next = el2("button", BUTTON_SECONDARY);
        next.type = "button";
        next.id = "practice-next";
        next.append(el2("span", "", "\u0E02\u0E49\u0E2D\u0E16\u0E31\u0E14\u0E44\u0E1B"), icon("fa-solid fa-chevron-right"));
        next.disabled = index === session.questions.length - 1;
        next.addEventListener("click", () => goTo(index + 1));
        const actions = el2("div", "flex flex-wrap items-center gap-2");
        actions.append(checkButton, retryButton, prev, next);
        if (answered) {
          feedbackHost.append(feedbackNode(question, { status: state.status }, state.answer));
        }
        panel.replaceChildren(form.root, actions, feedbackHost);
        renderMath(panel);
        if (focus) form.heading.focus();
      }
      function refresh({ focusForm = false, focusHeading = false } = {}) {
        updateSummary();
        renderNavigator();
        renderQuestion({ focus: focusHeading });
        if (focusForm) form.focus();
      }
      function goTo(position) {
        if (position < 0 || position >= session.questions.length) return;
        index = position;
        refresh({ focusHeading: true });
      }
      function check() {
        const question = session.questions[index];
        if (session.getState(question.id).status !== "unanswered") return;
        const graded = session.check(question.id, form.getValue());
        if (graded.status === "blank") {
          form.showError(question.type === "choice" ? "\u0E01\u0E23\u0E38\u0E13\u0E32\u0E40\u0E25\u0E37\u0E2D\u0E01\u0E04\u0E33\u0E15\u0E2D\u0E1A\u0E01\u0E48\u0E2D\u0E19\u0E15\u0E23\u0E27\u0E08" : "\u0E01\u0E23\u0E38\u0E13\u0E32\u0E1E\u0E34\u0E21\u0E1E\u0E4C\u0E04\u0E33\u0E15\u0E2D\u0E1A\u0E01\u0E48\u0E2D\u0E19\u0E15\u0E23\u0E27\u0E08");
          return;
        }
        if (graded.status === "invalid") {
          form.showError(graded.messageTh);
          return;
        }
        refresh();
        const progress = session.getProgress();
        announce(`\u0E02\u0E49\u0E2D ${index + 1} ${STATUS_TEXT[graded.status]} \xB7 \u0E15\u0E2D\u0E1A\u0E16\u0E39\u0E01\u0E2A\u0E30\u0E2A\u0E21 ${progress.correct} \u0E08\u0E32\u0E01 ${progress.total} \u0E02\u0E49\u0E2D`);
        panel.querySelector("[data-feedback]")?.focus();
      }
      function begin(options) {
        try {
          session = new PracticeSession(options);
        } catch (err) {
          console.error("[PracticeUIAdapter]", err);
          numberError.textContent = err.messageTh ?? "\u0E44\u0E21\u0E48\u0E2A\u0E32\u0E21\u0E32\u0E23\u0E16\u0E2A\u0E23\u0E49\u0E32\u0E07\u0E0A\u0E38\u0E14\u0E42\u0E08\u0E17\u0E22\u0E4C\u0E44\u0E14\u0E49 \u0E42\u0E1B\u0E23\u0E14\u0E25\u0E2D\u0E07\u0E43\u0E2B\u0E21\u0E48\u0E2D\u0E35\u0E01\u0E04\u0E23\u0E31\u0E49\u0E07";
          numberError.classList.remove("hidden");
          return;
        }
        index = 0;
        setup.classList.add("hidden");
        workspace.classList.remove("hidden");
        refresh({ focusHeading: true });
        announce(`\u0E40\u0E23\u0E34\u0E48\u0E21\u0E0A\u0E38\u0E14\u0E42\u0E08\u0E17\u0E22\u0E4C ${session.questions.length} \u0E02\u0E49\u0E2D`);
      }
      function start() {
        const mode = selectedMode();
        if (mode === "random") {
          const checked = validateStudentNumber(numberInput.value);
          if (!checked.ok) {
            numberError.textContent = checked.messageTh;
            numberError.classList.remove("hidden");
            numberInput.focus();
            return;
          }
          begin({ mode, studentNumber: checked.value, seed: createAttemptSeed() });
        } else {
          begin({ mode });
        }
      }
      startButton.addEventListener("click", start);
      newSetButton.addEventListener("click", () => {
        begin({ mode: "random", studentNumber: session.studentNumber, seed: createAttemptSeed() });
      });
      changeButton.addEventListener("click", () => {
        workspace.classList.add("hidden");
        setup.classList.remove("hidden");
        announce("\u0E01\u0E25\u0E31\u0E1A\u0E44\u0E1B\u0E40\u0E25\u0E37\u0E2D\u0E01\u0E42\u0E2B\u0E21\u0E14");
        (selectedMode() === "random" ? numberInput : startButton).focus();
      });
      return { getSession: () => session };
    }
  };

  // src/adapters/storage/local-storage.js
  var LocalStorageAdapter = class {
    /**
     * Stores the result record exactly as given. Nothing is added: the record carries its own times
     * (startedAt / submittedAt) and assessment-session.schema.json allows no extra properties.
     */
    static saveExamResult(result) {
      try {
        const key = APP_CONFIG.storageKeys.examResult;
        localStorage.setItem(key, JSON.stringify(result));
        return true;
      } catch (err) {
        console.warn("[LocalStorageAdapter] Failed to save exam result:", err);
        return false;
      }
    }
    static loadExamResult() {
      try {
        const key = APP_CONFIG.storageKeys.examResult;
        const item = localStorage.getItem(key);
        return item ? JSON.parse(item) : null;
      } catch (err) {
        console.warn("[LocalStorageAdapter] Failed to load exam result:", err);
        return null;
      }
    }
    static clearExamResult() {
      try {
        localStorage.removeItem(APP_CONFIG.storageKeys.examResult);
        return true;
      } catch (err) {
        console.warn("[LocalStorageAdapter] Failed to clear exam result:", err);
        return false;
      }
    }
    static saveExamSession(sessionData) {
      try {
        const key = APP_CONFIG.storageKeys.examSession;
        localStorage.setItem(key, JSON.stringify(sessionData));
        return true;
      } catch (err) {
        console.warn("[LocalStorageAdapter] Failed to save exam session:", err);
        return false;
      }
    }
    static loadExamSession() {
      try {
        const key = APP_CONFIG.storageKeys.examSession;
        const item = localStorage.getItem(key);
        return item ? JSON.parse(item) : null;
      } catch (err) {
        console.warn("[LocalStorageAdapter] Failed to load exam session:", err);
        return null;
      }
    }
    static clearExamSession() {
      try {
        localStorage.removeItem(APP_CONFIG.storageKeys.examSession);
        return true;
      } catch (err) {
        console.warn("[LocalStorageAdapter] Failed to clear exam session:", err);
        return false;
      }
    }
    static saveUserPreferences(prefs) {
      try {
        localStorage.setItem(APP_CONFIG.storageKeys.userPreferences, JSON.stringify(prefs));
        return true;
      } catch (err) {
        console.warn("[LocalStorageAdapter] Failed to save user preferences:", err);
        return false;
      }
    }
    static loadUserPreferences() {
      try {
        const item = localStorage.getItem(APP_CONFIG.storageKeys.userPreferences);
        return item ? JSON.parse(item) : null;
      } catch (err) {
        console.warn("[LocalStorageAdapter] Failed to load user preferences:", err);
        return null;
      }
    }
  };

  // src/application/timed-assessment.js
  var EXAM = APP_CONFIG.exam;
  var SECONDS = 1e3;
  var SESSION_VERSION = 1;
  var MAX_DATE_MS = 864e13;
  var EXAM_RULES = Object.freeze({
    id: "EXAM01",
    titleTh: "\u0E02\u0E49\u0E2D\u0E2A\u0E2D\u0E1A\u0E08\u0E31\u0E1A\u0E40\u0E27\u0E25\u0E32 (Practice Exam)",
    subtitleTh: "\u0E1A\u0E17\u0E17\u0E35\u0E48 20.3\u201320.4 \u0E1B\u0E0F\u0E34\u0E01\u0E34\u0E23\u0E34\u0E22\u0E32\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E23\u0E4C\u0E41\u0E25\u0E30\u0E01\u0E32\u0E23\u0E1B\u0E49\u0E2D\u0E07\u0E01\u0E31\u0E19\u0E23\u0E31\u0E07\u0E2A\u0E35",
    gradeTh: "\u0E21.6",
    unitTh: "20.3\u201320.4",
    topicTh: "\u0E1B\u0E0F\u0E34\u0E01\u0E34\u0E23\u0E34\u0E22\u0E32\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E23\u0E4C \u0E1B\u0E23\u0E30\u0E42\u0E22\u0E0A\u0E19\u0E4C\u0E41\u0E25\u0E30\u0E01\u0E32\u0E23\u0E1B\u0E49\u0E2D\u0E07\u0E01\u0E31\u0E19\u0E2D\u0E31\u0E19\u0E15\u0E23\u0E32\u0E22\u0E08\u0E32\u0E01\u0E23\u0E31\u0E07\u0E2A\u0E35",
    contentScopeTh: Object.freeze([
      "\u0E1B\u0E0F\u0E34\u0E01\u0E34\u0E23\u0E34\u0E22\u0E32\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E23\u0E4C (\u0E1C\u0E25\u0E23\u0E27\u0E21\u0E40\u0E25\u0E02\u0E21\u0E27\u0E25\u0E41\u0E25\u0E30\u0E40\u0E25\u0E02\u0E2D\u0E30\u0E15\u0E2D\u0E21\u0E04\u0E07\u0E40\u0E14\u0E34\u0E21) \u0E41\u0E25\u0E30\u0E1F\u0E34\u0E0A\u0E0A\u0E31\u0E19",
      "\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E23\u0E4C E = (\u0394m)c\xB2 \u0E1B\u0E0F\u0E34\u0E01\u0E34\u0E23\u0E34\u0E22\u0E32\u0E25\u0E39\u0E01\u0E42\u0E0B\u0E48 \u0E41\u0E25\u0E30\u0E40\u0E04\u0E23\u0E37\u0E48\u0E2D\u0E07\u0E1B\u0E0F\u0E34\u0E01\u0E23\u0E13\u0E4C\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E23\u0E4C",
      "\u0E1F\u0E34\u0E27\u0E0A\u0E31\u0E19 \u0E41\u0E25\u0E30\u0E01\u0E32\u0E23\u0E40\u0E1B\u0E23\u0E35\u0E22\u0E1A\u0E40\u0E17\u0E35\u0E22\u0E1A\u0E01\u0E31\u0E1A\u0E1F\u0E34\u0E0A\u0E0A\u0E31\u0E19",
      "\u0E1B\u0E23\u0E30\u0E42\u0E22\u0E0A\u0E19\u0E4C\u0E02\u0E2D\u0E07\u0E23\u0E31\u0E07\u0E2A\u0E35 \u0E01\u0E32\u0E23\u0E2B\u0E32\u0E2D\u0E32\u0E22\u0E38\u0E14\u0E49\u0E27\u0E22\u0E04\u0E32\u0E23\u0E4C\u0E1A\u0E2D\u0E19-14 \u0E2D\u0E31\u0E19\u0E15\u0E23\u0E32\u0E22\u0E41\u0E25\u0E30\u0E01\u0E32\u0E23\u0E1B\u0E49\u0E2D\u0E07\u0E01\u0E31\u0E19\u0E23\u0E31\u0E07\u0E2A\u0E35"
    ]),
    questionCount: EXAM.totalQuestions,
    pointsPerQuestion: EXAM.scorePerQuestion,
    totalScore: EXAM.maxScore,
    passingScore: EXAM.passingScore,
    passingPercent: EXAM.passingScore / EXAM.maxScore * 100,
    durationMinutes: EXAM.durationMinutes,
    timeLimitSeconds: EXAM.durationMinutes * 60,
    conceptQuestions: ASSESSMENT_SETTINGS.examConceptQuestions,
    calculationQuestions: ASSESSMENT_SETTINGS.examCalculationQuestions,
    conceptPercent: ASSESSMENT_SETTINGS.examConceptQuestions / EXAM.totalQuestions * 100,
    calculationPercent: ASSESSMENT_SETTINGS.examCalculationQuestions / EXAM.totalQuestions * 100,
    tolerancePercent: EXAM.tolerancePercent
  });
  var ASSESSMENT_STATUS = Object.freeze({
    IN_PROGRESS: "in-progress",
    SUBMITTED: "submitted",
    AUTO_SUBMITTED: "auto-submitted"
  });
  var AssessmentInputError = class extends Error {
    /** @param {Record<string, string>} errors - Thai message per invalid field. */
    constructor(errors) {
      super("Invalid learner details");
      this.name = "AssessmentInputError";
      this.errors = errors;
    }
  };
  function makeAttemptId(seed, startedAt) {
    return `exam01-${formatAttemptCode(seed)}-${startedAt.toString(36)}`;
  }
  function numericalAnswerRule(items) {
    const tolerances = new Set(
      items.filter((item) => item.question.type === "numeric").map((item) => item.question.tolerance)
    );
    return tolerances.size === 1 ? { tolerance: [...tolerances][0], unitRequired: false } : { unitRequired: false };
  }
  function isoFromMs(ms) {
    return new Date(ms).toISOString();
  }
  var isPlainObject = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
  var isUint32 = (value) => Number.isInteger(value) && value >= 0 && value <= 4294967295;
  var isValidTime = (value) => Number.isFinite(value) && value > 0 && value < MAX_DATE_MS;
  function readSessionRecord(record) {
    const bad = (reasonTh = "\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25\u0E02\u0E49\u0E2D\u0E2A\u0E2D\u0E1A\u0E17\u0E35\u0E48\u0E1A\u0E31\u0E19\u0E17\u0E36\u0E01\u0E44\u0E27\u0E49\u0E44\u0E21\u0E48\u0E2A\u0E21\u0E1A\u0E39\u0E23\u0E13\u0E4C\u0E2B\u0E23\u0E37\u0E2D\u0E40\u0E1B\u0E47\u0E19\u0E23\u0E38\u0E48\u0E19\u0E40\u0E01\u0E48\u0E32") => ({ ok: false, reasonTh });
    if (!isPlainObject(record)) return bad();
    if (record.version !== SESSION_VERSION || record.examId !== EXAM_RULES.id) return bad();
    if (!isUint32(record.seed) || !isValidTime(record.startedAt)) return bad();
    if (record.timeLimitSeconds !== EXAM_RULES.timeLimitSeconds) return bad();
    if (record.attemptId !== makeAttemptId(record.seed, record.startedAt)) return bad();
    if (!Array.isArray(record.questionIds) || !isPlainObject(record.answers) || !isPlainObject(record.learner)) return bad();
    const learner = validateLearner({
      fullName: record.learner.fullName,
      classroom: record.learner.classroom,
      studentNumber: record.studentNumber
    });
    if (!learner.ok) return bad();
    let questions;
    try {
      questions = buildExamPaper({ studentNumber: learner.value.studentNumber, seed: record.seed });
    } catch {
      return bad();
    }
    const ids = questions.map((question) => question.id);
    if (ids.length !== record.questionIds.length || ids.some((id, i) => id !== record.questionIds[i])) return bad();
    const answers = {};
    for (const id of ids) {
      const value = record.answers[id];
      if (typeof value === "string") answers[id] = value.slice(0, ASSESSMENT_SETTINGS.maxAnswerLength);
    }
    return {
      ok: true,
      state: { learner: learner.value, seed: record.seed, startedAt: record.startedAt, questions, answers }
    };
  }
  var TimedAssessment = class _TimedAssessment {
    /** @private Use `TimedAssessment.start` or `TimedAssessment.restore`. */
    constructor({ learner, seed, startedAt, questions, answers = {} }) {
      this.learner = Object.freeze({ ...learner });
      this.seed = seed;
      this.startedAt = startedAt;
      this.questions = Object.freeze([...questions]);
      this.attemptId = makeAttemptId(seed, startedAt);
      this.timeLimitSeconds = EXAM_RULES.timeLimitSeconds;
      this.deadline = startedAt + this.timeLimitSeconds * SECONDS;
      this.status = ASSESSMENT_STATUS.IN_PROGRESS;
      this.lockReason = "not-applicable";
      this.recoveryAction = "not-applicable";
      this.recoveredAt = null;
      this.submittedAt = null;
      this.answers = { ...answers };
      this.result = null;
    }
    /**
     * Start a new attempt. Questions are generated BEFORE the clock starts, so a generation failure is
     * a setup error and costs the learner no time.
     * @param {{ learner: { fullName: unknown, classroom: unknown, studentNumber: unknown }, seed: number, now: number }} options
     * @returns {TimedAssessment}
     * @throws {AssessmentInputError} For invalid identity input.
     * @throws {TypeError} For a bad seed or clock value.
     * @throws {import('./assessment-bank.js').QuestionGenerationError} When a question cannot be generated safely.
     */
    static start({ learner, seed, now }) {
      const checked = validateLearner(learner);
      if (!checked.ok) throw new AssessmentInputError(checked.errors);
      if (!isUint32(seed)) throw new TypeError("seed must be an unsigned 32-bit integer");
      if (!isValidTime(now)) throw new TypeError("now must be a valid time in milliseconds");
      const questions = buildExamPaper({ studentNumber: checked.value.studentNumber, seed });
      return new _TimedAssessment({ learner: checked.value, seed, startedAt: now, questions });
    }
    /**
     * Resume an attempt from its saved session record.
     * @param {unknown} record - Value read from storage (never trusted).
     * @param {number} now
     * @returns {{ ok: true, assessment: TimedAssessment, expired: boolean } | { ok: false, reasonTh: string }}
     *   When the time ran out while the learner was away, `assessment` is already submitted as a timeout.
     */
    static restore(record, now) {
      if (!isValidTime(now)) throw new TypeError("now must be a valid time in milliseconds");
      const read = readSessionRecord(record);
      if (!read.ok) return read;
      const assessment = new _TimedAssessment(read.state);
      assessment.recoveredAt = now;
      assessment.recoveryAction = "resume";
      if (now >= assessment.deadline) {
        assessment.finalize(assessment.deadline, "timeout");
        assessment.recoveryAction = "submit-expired";
      }
      return { ok: true, assessment, expired: assessment.status !== ASSESSMENT_STATUS.IN_PROGRESS };
    }
    get isInProgress() {
      return this.status === ASSESSMENT_STATUS.IN_PROGRESS;
    }
    /** @returns {string} The exam code shown to the learner. */
    get examCode() {
      return formatAttemptCode(this.seed);
    }
    /**
     * Whole seconds left, never negative and never above the limit (a clock that moved backwards cannot
     * give extra time). Zero once the attempt is submitted.
     */
    remainingSeconds(now) {
      if (!this.isInProgress) return 0;
      const left = Math.ceil((this.deadline - now) / SECONDS);
      return Math.max(0, Math.min(this.timeLimitSeconds, left));
    }
    /** True when the attempt is still open but its time is up. */
    isExpired(now) {
      return this.isInProgress && now >= this.deadline;
    }
    /**
     * Record (or change) an answer. Ignored once the attempt is over; an answer sent after the deadline
     * triggers the timeout submission instead of being accepted.
     * @param {string} questionId
     * @param {string} rawAnswer - Option id or typed text.
     * @param {number} now
     * @returns {boolean} true when the answer was stored.
     * @throws {RangeError} For a question that is not part of this exam.
     */
    setAnswer(questionId, rawAnswer, now) {
      if (!this.questions.some((question) => question.id === questionId)) {
        throw new RangeError(`Unknown question: "${questionId}"`);
      }
      if (!this.isInProgress) return false;
      if (this.isExpired(now)) {
        this.finalize(this.deadline, "timeout");
        return false;
      }
      this.answers[questionId] = typeof rawAnswer === "string" ? rawAnswer.slice(0, ASSESSMENT_SETTINGS.maxAnswerLength) : "";
      return true;
    }
    /**
     * Why a typed answer cannot be read as a number, or null when it is readable or blank. It says
     * nothing about whether the answer is right, so it may be shown during the exam.
     * @param {string} questionId
     * @returns {string | null} Thai message.
     */
    formatProblem(questionId) {
      const question = this.questions.find((item) => item.id === questionId);
      if (!question) throw new RangeError(`Unknown question: "${questionId}"`);
      const graded = gradeAnswer(question, this.answers[questionId] ?? "");
      return graded.status === "invalid" ? graded.messageTh : null;
    }
    /** @returns {number[]} Numbers (from 1) of the questions whose answer cannot be read. */
    unreadableQuestionNumbers() {
      return this.questions.flatMap((question, i) => this.formatProblem(question.id) ? [i + 1] : []);
    }
    /**
     * Submit automatically if the time is up.
     * @returns {boolean} true when this call submitted the attempt.
     */
    autoSubmitIfExpired(now) {
      if (!this.isExpired(now)) return false;
      this.finalize(this.deadline, "timeout");
      return true;
    }
    /**
     * Submit the attempt (the learner pressed the button). If the deadline has already passed the
     * attempt is recorded as a timeout instead.
     * @returns {ReturnType<TimedAssessment['getResult']>}
     */
    submit(now) {
      if (this.isInProgress) {
        this.finalize(Math.min(now, this.deadline), now >= this.deadline ? "timeout" : "manual");
      }
      return this.getResult();
    }
    /** @private */
    finalize(at, reason) {
      const submittedAt = Math.max(this.startedAt, at);
      this.submittedAt = submittedAt;
      this.status = reason === "timeout" ? ASSESSMENT_STATUS.AUTO_SUBMITTED : ASSESSMENT_STATUS.SUBMITTED;
      this.lockReason = reason === "timeout" ? "timeout" : "not-applicable";
      this.result = scorePaper(this.questions, this.answers);
    }
    /**
     * The score and a per-question review, or null while the attempt is in progress.
     * @returns {null | { status: string, lockReason: string, recoveryAction: string, startedAt: number, submittedAt: number,
     *   durationSeconds: number, score: number, maxScore: number, percent: number, passed: boolean, correctCount: number,
     *   items: { question: object, answer: string, status: string, isCorrect: boolean, score: number, maxScore: number }[] }}
     */
    getResult() {
      if (this.isInProgress || !this.result) return null;
      const { items, ...totals } = this.result;
      return {
        status: this.status,
        lockReason: this.lockReason,
        recoveryAction: this.recoveryAction,
        startedAt: this.startedAt,
        submittedAt: this.submittedAt,
        durationSeconds: this.durationSeconds(),
        ...totals,
        items: items.map((item, index) => ({
          ...item,
          question: this.questions[index],
          answer: this.answers[item.questionId] ?? ""
        }))
      };
    }
    /** @private */
    durationSeconds() {
      const seconds = Math.round((this.submittedAt - this.startedAt) / SECONDS);
      return Math.max(0, Math.min(this.timeLimitSeconds, seconds));
    }
    /**
     * The record the adapter saves while the attempt is open.
     * @param {number} now - Time of saving.
     */
    toSessionRecord(now) {
      return {
        version: SESSION_VERSION,
        attemptId: this.attemptId,
        examId: EXAM_RULES.id,
        seed: this.seed,
        studentNumber: this.learner.studentNumber,
        learner: { fullName: this.learner.fullName, classroom: this.learner.classroom },
        questionIds: this.questions.map((question) => question.id),
        startedAt: this.startedAt,
        timeLimitSeconds: this.timeLimitSeconds,
        answers: { ...this.answers },
        savedAt: now
      };
    }
    /**
     * The finished attempt as an `assessment-session` record (schema 1.0.0, local-only).
     * @returns {object}
     * @throws {Error} While the attempt is still in progress.
     */
    toResultRecord() {
      const result = this.getResult();
      if (!result) throw new Error("The attempt has not been submitted yet");
      const record = {
        schemaVersion: "1.0.0",
        exam: {
          id: EXAM_RULES.id,
          title: `${EXAM_RULES.titleTh} ${EXAM_RULES.subtitleTh}`,
          grade: EXAM_RULES.gradeTh,
          unit: EXAM_RULES.unitTh,
          topic: EXAM_RULES.topicTh,
          contentScope: [...EXAM_RULES.contentScopeTh],
          questionCount: EXAM_RULES.questionCount,
          pointsPerQuestion: EXAM_RULES.pointsPerQuestion,
          totalScore: EXAM_RULES.totalScore,
          timeLimitSeconds: EXAM_RULES.timeLimitSeconds,
          numericalAnswerRule: numericalAnswerRule(result.items)
        },
        learner: {
          fullName: this.learner.fullName,
          classroom: this.learner.classroom,
          studentNumber: this.learner.studentNumber
        },
        startedAt: isoFromMs(this.startedAt),
        submittedAt: isoFromMs(this.submittedAt),
        answers: result.items.map((item) => {
          const entry = {
            questionId: item.questionId,
            value: item.answer.trim() === "" ? null : item.answer,
            score: item.score,
            maxScore: item.maxScore,
            isCorrect: item.isCorrect
          };
          if (item.question.type === "numeric") entry.unit = item.question.unitLabel;
          return entry;
        }),
        score: result.score,
        maxScore: result.maxScore,
        status: this.status,
        syncStatus: "local-only",
        lockReason: this.lockReason,
        recoveryAction: this.recoveryAction,
        durationSeconds: result.durationSeconds
      };
      if (this.recoveredAt !== null) record.recoveredAt = isoFromMs(this.recoveredAt);
      return record;
    }
  };

  // src/adapters/ui/timed-assessment-ui.js
  var TIMER_TICK_MS = 500;
  var URGENT_SECONDS = 60;
  var FORMAT_CHECK_DELAY_MS = 800;
  var ANNOUNCE_AT_SECONDS = Object.freeze([300, 60, 30]);
  var CHIP_BASE2 = "min-w-[44px] min-h-[44px] px-2 rounded-lg border-2 text-sm font-bold flex items-center justify-center gap-1 cursor-pointer transition";
  var BUTTON_SECONDARY2 = "min-h-[44px] px-5 py-2 rounded-lg text-sm font-bold bg-white text-slate-700 border border-slate-300 hover:bg-slate-100 cursor-pointer flex items-center justify-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed";
  function formatClock(totalSeconds) {
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  }
  function formatDateTime(iso) {
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return "";
    return date.toLocaleString("th-TH", { dateStyle: "medium", timeStyle: "short" });
  }
  var LOCK_TEXT = Object.freeze({
    timeout: "\u0E2A\u0E48\u0E07\u0E2D\u0E31\u0E15\u0E42\u0E19\u0E21\u0E31\u0E15\u0E34\u0E40\u0E21\u0E37\u0E48\u0E2D\u0E2B\u0E21\u0E14\u0E40\u0E27\u0E25\u0E32",
    "not-applicable": "\u0E2A\u0E48\u0E07\u0E42\u0E14\u0E22\u0E1C\u0E39\u0E49\u0E2A\u0E2D\u0E1A"
  });
  var TimedAssessmentUIAdapter = class {
    /**
     * Wire EXAM01 if its markup is present.
     * @param {Document} [root=document]
     * @returns {{ getAssessment: () => TimedAssessment | null } | null} null when `#exam-start-view` is absent.
     */
    static init(root = document) {
      const host = root.getElementById("sec-exam");
      const startView = host?.querySelector("#exam-start-view");
      if (!host || !startView) return null;
      const q = (selector) => {
        const node = host.querySelector(selector);
        if (!node) throw new Error(`TimedAssessmentUIAdapter: missing ${selector}`);
        return node;
      };
      const runningView = q("#exam-running-view");
      const resultView = q("#exam-result-view");
      const recoveryBox = q("#exam-recovery");
      const recoveryText = q("#exam-recovery-text");
      const resumeButton = q("#exam-resume");
      const lastResultBox = q("#exam-last-result");
      const lastResultText = q("#exam-last-result-text");
      const clearResultButton = q("#exam-clear-result");
      const storageWarning = q("#exam-storage-warning");
      const nameInput = q("#exam-name");
      const classInput = q("#exam-class");
      const numberInput = q("#exam-number");
      const fieldErrors = {
        fullName: q("#exam-name-error"),
        classroom: q("#exam-class-error"),
        studentNumber: q("#exam-number-error")
      };
      const startError = q("#exam-start-error");
      const startButton = q("#exam-start");
      const timerText = q("#exam-timer");
      const timerBox = q("#exam-timer-box");
      const timerUrgent = q("#exam-timer-urgent");
      const progressText = q("#exam-progress");
      const codeText = q("#exam-code");
      const navigator = q("#exam-navigator");
      const panel = q("#exam-question");
      const submitButton = q("#exam-submit");
      const confirmBox = q("#exam-confirm");
      const confirmText = q("#exam-confirm-text");
      const confirmYes = q("#exam-confirm-yes");
      const confirmNo = q("#exam-confirm-no");
      const liveStatus = q("#exam-status");
      const runningStorageWarning = q("#exam-running-storage-warning");
      const resultSummary = q("#exam-result-summary");
      const resultReview = q("#exam-result-review");
      const resultAgain = q("#exam-again");
      const resultNotice = q("#exam-result-notice");
      fillRuleSlots(host);
      let assessment = null;
      let index = 0;
      let form = null;
      let timerId = null;
      let formatCheckId = null;
      let announced = /* @__PURE__ */ new Set();
      const now = () => Date.now();
      function show(view) {
        startView.classList.toggle("hidden", view !== "start");
        runningView.classList.toggle("hidden", view !== "running");
        resultView.classList.toggle("hidden", view !== "result");
      }
      function announce(message) {
        liveStatus.textContent = message;
      }
      function saveSession() {
        if (!assessment || !assessment.isInProgress) return;
        const ok = LocalStorageAdapter.saveExamSession(assessment.toSessionRecord(now()));
        runningStorageWarning.classList.toggle("hidden", ok);
      }
      function refreshStartView() {
        recoveryBox.classList.add("hidden");
        const saved = LocalStorageAdapter.loadExamSession();
        if (saved) {
          const restored = TimedAssessment.restore(saved, now());
          if (restored.ok && restored.expired) {
            finishRecoveredAttempt(restored.assessment);
            return;
          }
          recoveryBox.classList.remove("hidden");
          if (restored.ok) {
            const left = formatClock(restored.assessment.remainingSeconds(now()));
            recoveryText.textContent = `\u0E1E\u0E1A\u0E02\u0E49\u0E2D\u0E2A\u0E2D\u0E1A\u0E17\u0E35\u0E48\u0E17\u0E33\u0E04\u0E49\u0E32\u0E07\u0E44\u0E27\u0E49\u0E02\u0E2D\u0E07 ${restored.assessment.learner.fullName} \u0E40\u0E27\u0E25\u0E32\u0E17\u0E35\u0E48\u0E40\u0E2B\u0E25\u0E37\u0E2D ${left} \u0E19\u0E32\u0E17\u0E35 (\u0E40\u0E27\u0E25\u0E32\u0E22\u0E31\u0E07\u0E40\u0E14\u0E34\u0E19\u0E15\u0E48\u0E2D\u0E41\u0E21\u0E49\u0E1B\u0E34\u0E14\u0E2B\u0E19\u0E49\u0E32\u0E19\u0E35\u0E49\u0E44\u0E27\u0E49)`;
            resumeButton.disabled = false;
            resumeButton.onclick = () => {
              assessment = restored.assessment;
              saveSession();
              enterRunning();
            };
          } else {
            recoveryText.textContent = `${restored.reasonTh} \u0E44\u0E21\u0E48\u0E2A\u0E32\u0E21\u0E32\u0E23\u0E16\u0E17\u0E33\u0E15\u0E48\u0E2D\u0E44\u0E14\u0E49 \u0E23\u0E30\u0E1A\u0E1A\u0E08\u0E30\u0E44\u0E21\u0E48\u0E25\u0E1A\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25\u0E19\u0E35\u0E49\u0E08\u0E19\u0E01\u0E27\u0E48\u0E32\u0E04\u0E38\u0E13\u0E08\u0E30\u0E40\u0E23\u0E34\u0E48\u0E21\u0E02\u0E49\u0E2D\u0E2A\u0E2D\u0E1A\u0E43\u0E2B\u0E21\u0E48`;
            resumeButton.disabled = true;
            resumeButton.onclick = null;
          }
        }
        const last = LocalStorageAdapter.loadExamResult();
        lastResultBox.classList.toggle("hidden", !last);
        if (last) {
          const passed = last.score >= EXAM_RULES.passingScore;
          lastResultText.textContent = `\u0E1C\u0E25\u0E25\u0E48\u0E32\u0E2A\u0E38\u0E14\u0E17\u0E35\u0E48\u0E1A\u0E31\u0E19\u0E17\u0E36\u0E01\u0E43\u0E19\u0E40\u0E1A\u0E23\u0E32\u0E27\u0E4C\u0E40\u0E0B\u0E2D\u0E23\u0E4C\u0E19\u0E35\u0E49: ${last.score}/${last.maxScore} \u0E04\u0E30\u0E41\u0E19\u0E19 (${passed ? "\u0E1C\u0E48\u0E32\u0E19" : "\u0E44\u0E21\u0E48\u0E1C\u0E48\u0E32\u0E19"}) \u0E42\u0E14\u0E22 ${last.learner?.fullName ?? "-"} \xB7 ${formatDateTime(last.submittedAt)}`;
        }
      }
      function clearFieldErrors() {
        Object.values(fieldErrors).forEach((node) => node.classList.add("hidden"));
        startError.classList.add("hidden");
      }
      function showFieldErrors(errors) {
        let firstInvalid = null;
        const order = [["fullName", nameInput], ["classroom", classInput], ["studentNumber", numberInput]];
        for (const [field, input] of order) {
          const message = errors[field];
          const node = fieldErrors[field];
          input.setAttribute("aria-invalid", String(Boolean(message)));
          if (message) {
            node.textContent = message;
            node.classList.remove("hidden");
            firstInvalid ??= input;
          }
        }
        firstInvalid?.focus();
      }
      function start() {
        clearFieldErrors();
        [nameInput, classInput, numberInput].forEach((input) => input.setAttribute("aria-invalid", "false"));
        if (LocalStorageAdapter.loadExamSession()) {
          startError.textContent = '\u0E21\u0E35\u0E02\u0E49\u0E2D\u0E2A\u0E2D\u0E1A\u0E17\u0E35\u0E48\u0E17\u0E33\u0E04\u0E49\u0E32\u0E07\u0E44\u0E27\u0E49 \u0E42\u0E1B\u0E23\u0E14\u0E01\u0E14 "\u0E17\u0E33\u0E15\u0E48\u0E2D" \u0E14\u0E49\u0E32\u0E19\u0E1A\u0E19\u0E01\u0E48\u0E2D\u0E19 (\u0E2B\u0E23\u0E37\u0E2D\u0E23\u0E2D\u0E08\u0E19\u0E2B\u0E21\u0E14\u0E40\u0E27\u0E25\u0E32) \u0E41\u0E25\u0E49\u0E27\u0E08\u0E36\u0E07\u0E40\u0E23\u0E34\u0E48\u0E21\u0E02\u0E49\u0E2D\u0E2A\u0E2D\u0E1A\u0E43\u0E2B\u0E21\u0E48\u0E44\u0E14\u0E49';
          startError.classList.remove("hidden");
          const restorable = TimedAssessment.restore(LocalStorageAdapter.loadExamSession(), now());
          if (restorable.ok) return;
          LocalStorageAdapter.clearExamSession();
          startError.classList.add("hidden");
        }
        try {
          assessment = TimedAssessment.start({
            learner: { fullName: nameInput.value, classroom: classInput.value, studentNumber: numberInput.value },
            seed: createAttemptSeed(),
            now: now()
          });
        } catch (err) {
          if (err instanceof AssessmentInputError) {
            showFieldErrors(err.errors);
          } else {
            console.error("[TimedAssessmentUIAdapter]", err);
            startError.textContent = err.messageTh ?? "\u0E44\u0E21\u0E48\u0E2A\u0E32\u0E21\u0E32\u0E23\u0E16\u0E40\u0E23\u0E34\u0E48\u0E21\u0E02\u0E49\u0E2D\u0E2A\u0E2D\u0E1A\u0E44\u0E14\u0E49 \u0E42\u0E1B\u0E23\u0E14\u0E25\u0E2D\u0E07\u0E43\u0E2B\u0E21\u0E48\u0E2D\u0E35\u0E01\u0E04\u0E23\u0E31\u0E49\u0E07 (\u0E22\u0E31\u0E07\u0E44\u0E21\u0E48\u0E44\u0E14\u0E49\u0E40\u0E23\u0E34\u0E48\u0E21\u0E08\u0E31\u0E1A\u0E40\u0E27\u0E25\u0E32)";
            startError.classList.remove("hidden");
          }
          assessment = null;
          return;
        }
        saveSession();
        enterRunning();
      }
      function enterRunning() {
        index = 0;
        announced = /* @__PURE__ */ new Set();
        confirmBox.classList.add("hidden");
        show("running");
        codeText.textContent = `\u0E23\u0E2B\u0E31\u0E2A\u0E02\u0E49\u0E2D\u0E2A\u0E2D\u0E1A ${assessment.examCode} \xB7 \u0E40\u0E25\u0E02\u0E17\u0E35\u0E48 ${assessment.learner.studentNumber}`;
        refreshRunning({ focusHeading: true });
        startTimer();
      }
      function startTimer() {
        stopTimer();
        tick();
        timerId = setInterval(tick, TIMER_TICK_MS);
      }
      function stopTimer() {
        if (timerId !== null) clearInterval(timerId);
        timerId = null;
      }
      function tick() {
        if (!assessment || !assessment.isInProgress) {
          stopTimer();
          return;
        }
        const current = now();
        if (assessment.autoSubmitIfExpired(current)) {
          concludeAttempt();
          return;
        }
        const left = assessment.remainingSeconds(current);
        timerText.textContent = formatClock(left);
        const urgent = left <= URGENT_SECONDS;
        timerBox.classList.toggle("border-rose-600", urgent);
        timerBox.classList.toggle("bg-rose-50", urgent);
        timerBox.classList.toggle("border-slate-300", !urgent);
        timerBox.classList.toggle("bg-slate-50", !urgent);
        timerUrgent.classList.toggle("hidden", !urgent);
        for (const mark of ANNOUNCE_AT_SECONDS) {
          if (left <= mark && !announced.has(mark)) {
            announced.add(mark);
            announce(mark >= 60 ? `\u0E40\u0E2B\u0E25\u0E37\u0E2D\u0E40\u0E27\u0E25\u0E32\u0E44\u0E21\u0E48\u0E40\u0E01\u0E34\u0E19 ${mark / 60} \u0E19\u0E32\u0E17\u0E35` : `\u0E40\u0E2B\u0E25\u0E37\u0E2D\u0E40\u0E27\u0E25\u0E32\u0E44\u0E21\u0E48\u0E40\u0E01\u0E34\u0E19 ${mark} \u0E27\u0E34\u0E19\u0E32\u0E17\u0E35`);
          }
        }
      }
      function answeredCount() {
        return assessment.questions.filter((question) => (assessment.answers[question.id] ?? "").trim() !== "").length;
      }
      function renderNavigator() {
        const chips = assessment.questions.map((question, position) => {
          const answered = (assessment.answers[question.id] ?? "").trim() !== "";
          const unreadable = position !== index && assessment.formatProblem(question.id) !== null;
          const chip = el2(
            "button",
            `${CHIP_BASE2} ${unreadable ? "bg-amber-50 border-amber-500 text-amber-950" : answered ? "bg-blue-100 border-blue-600 text-blue-950" : "bg-white border-slate-300 text-slate-800"} ${position === index ? "ring-2 ring-offset-2 ring-blue-600" : ""}`
          );
          chip.type = "button";
          chip.dataset.questionId = question.id;
          chip.dataset.answered = String(answered);
          chip.setAttribute("aria-label", `\u0E02\u0E49\u0E2D ${position + 1} ${unreadable ? "\u0E15\u0E2D\u0E1A\u0E41\u0E25\u0E49\u0E27 \u0E41\u0E15\u0E48\u0E23\u0E30\u0E1A\u0E1A\u0E2D\u0E48\u0E32\u0E19\u0E15\u0E31\u0E27\u0E40\u0E25\u0E02\u0E44\u0E21\u0E48\u0E44\u0E14\u0E49" : answered ? "\u0E15\u0E2D\u0E1A\u0E41\u0E25\u0E49\u0E27" : "\u0E22\u0E31\u0E07\u0E44\u0E21\u0E48\u0E44\u0E14\u0E49\u0E15\u0E2D\u0E1A"}`);
          if (position === index) chip.setAttribute("aria-current", "step");
          chip.append(el2("span", "", String(position + 1)));
          if (answered) chip.append(icon(`fa-solid ${unreadable ? "fa-triangle-exclamation" : "fa-pen"} text-[10px]`));
          chip.addEventListener("click", () => goTo(position));
          return chip;
        });
        navigator.replaceChildren(...chips);
        progressText.textContent = `\u0E02\u0E49\u0E2D ${index + 1} \u0E08\u0E32\u0E01 ${assessment.questions.length} \xB7 \u0E15\u0E2D\u0E1A\u0E41\u0E25\u0E49\u0E27 ${answeredCount()} \u0E02\u0E49\u0E2D`;
      }
      function showFormatProblem(question) {
        const problem = assessment?.isInProgress ? assessment.formatProblem(question.id) : null;
        if (problem) form.showError(problem);
      }
      function renderQuestion({ focus = false } = {}) {
        const question = assessment.questions[index];
        clearTimeout(formatCheckId);
        form = createQuestionForm(question, {
          idPrefix: "exam-q",
          number: index + 1,
          value: assessment.answers[question.id] ?? "",
          onChange: (value) => {
            if (!assessment.setAnswer(question.id, value, now())) {
              if (!assessment.isInProgress) concludeAttempt();
              return;
            }
            saveSession();
            renderNavigator();
            clearTimeout(formatCheckId);
            formatCheckId = setTimeout(() => showFormatProblem(question), FORMAT_CHECK_DELAY_MS);
          }
        });
        showFormatProblem(question);
        const prev = el2("button", BUTTON_SECONDARY2);
        prev.type = "button";
        prev.id = "exam-prev";
        prev.append(icon("fa-solid fa-chevron-left"), el2("span", "", "\u0E02\u0E49\u0E2D\u0E01\u0E48\u0E2D\u0E19\u0E2B\u0E19\u0E49\u0E32"));
        prev.disabled = index === 0;
        prev.addEventListener("click", () => goTo(index - 1));
        const next = el2("button", BUTTON_SECONDARY2);
        next.type = "button";
        next.id = "exam-next";
        next.append(el2("span", "", "\u0E02\u0E49\u0E2D\u0E16\u0E31\u0E14\u0E44\u0E1B"), icon("fa-solid fa-chevron-right"));
        next.disabled = index === assessment.questions.length - 1;
        next.addEventListener("click", () => goTo(index + 1));
        const actions = el2("div", "flex flex-wrap items-center gap-2");
        actions.append(prev, next);
        panel.replaceChildren(form.root, actions);
        renderMath(panel);
        if (focus) form.heading.focus();
      }
      function refreshRunning({ focusHeading = false } = {}) {
        renderNavigator();
        renderQuestion({ focus: focusHeading });
        tick();
      }
      function goTo(position) {
        if (!assessment.isInProgress || position < 0 || position >= assessment.questions.length) return;
        index = position;
        refreshRunning({ focusHeading: true });
      }
      function openConfirm() {
        const blank = assessment.questions.length - answeredCount();
        const unreadable = assessment.unreadableQuestionNumbers();
        const warning = unreadable.length > 0 ? ` \u0E02\u0E49\u0E2D ${unreadable.join(", ")} \u0E23\u0E30\u0E1A\u0E1A\u0E2D\u0E48\u0E32\u0E19\u0E15\u0E31\u0E27\u0E40\u0E25\u0E02\u0E44\u0E21\u0E48\u0E44\u0E14\u0E49\u0E41\u0E25\u0E30\u0E08\u0E30\u0E44\u0E14\u0E49 0 \u0E04\u0E30\u0E41\u0E19\u0E19 \u0E04\u0E27\u0E23\u0E01\u0E25\u0E31\u0E1A\u0E44\u0E1B\u0E41\u0E01\u0E49\u0E01\u0E48\u0E2D\u0E19` : "";
        confirmText.textContent = blank > 0 ? `\u0E22\u0E31\u0E07\u0E44\u0E21\u0E48\u0E44\u0E14\u0E49\u0E15\u0E2D\u0E1A ${blank} \u0E02\u0E49\u0E2D \u0E02\u0E49\u0E2D\u0E17\u0E35\u0E48\u0E44\u0E21\u0E48\u0E44\u0E14\u0E49\u0E15\u0E2D\u0E1A\u0E08\u0E30\u0E44\u0E14\u0E49 0 \u0E04\u0E30\u0E41\u0E19\u0E19${warning} \u0E15\u0E49\u0E2D\u0E07\u0E01\u0E32\u0E23\u0E2A\u0E48\u0E07\u0E02\u0E49\u0E2D\u0E2A\u0E2D\u0E1A\u0E2B\u0E23\u0E37\u0E2D\u0E44\u0E21\u0E48 (\u0E2A\u0E48\u0E07\u0E41\u0E25\u0E49\u0E27\u0E41\u0E01\u0E49\u0E44\u0E02\u0E44\u0E21\u0E48\u0E44\u0E14\u0E49)` : `\u0E15\u0E2D\u0E1A\u0E04\u0E23\u0E1A\u0E17\u0E38\u0E01\u0E02\u0E49\u0E2D\u0E41\u0E25\u0E49\u0E27${warning} \u0E15\u0E49\u0E2D\u0E07\u0E01\u0E32\u0E23\u0E2A\u0E48\u0E07\u0E02\u0E49\u0E2D\u0E2A\u0E2D\u0E1A\u0E2B\u0E23\u0E37\u0E2D\u0E44\u0E21\u0E48 (\u0E2A\u0E48\u0E07\u0E41\u0E25\u0E49\u0E27\u0E41\u0E01\u0E49\u0E44\u0E02\u0E44\u0E21\u0E48\u0E44\u0E14\u0E49)`;
        confirmBox.classList.remove("hidden");
        confirmYes.focus();
      }
      function closeConfirm() {
        confirmBox.classList.add("hidden");
        submitButton.focus();
      }
      function submitNow() {
        if (!assessment.isInProgress) return;
        assessment.submit(now());
        concludeAttempt();
      }
      function concludeAttempt() {
        stopTimer();
        clearTimeout(formatCheckId);
        const record = assessment.toResultRecord();
        const saved = LocalStorageAdapter.saveExamResult(record);
        LocalStorageAdapter.clearExamSession();
        renderResult(saved);
      }
      function finishRecoveredAttempt(recovered) {
        assessment = recovered;
        concludeAttempt();
        resultNotice.textContent = "\u0E2B\u0E21\u0E14\u0E40\u0E27\u0E25\u0E32\u0E23\u0E30\u0E2B\u0E27\u0E48\u0E32\u0E07\u0E17\u0E35\u0E48\u0E04\u0E38\u0E13\u0E44\u0E21\u0E48\u0E44\u0E14\u0E49\u0E2D\u0E22\u0E39\u0E48\u0E43\u0E19\u0E2B\u0E19\u0E49\u0E32\u0E19\u0E35\u0E49 \u0E23\u0E30\u0E1A\u0E1A\u0E08\u0E36\u0E07\u0E2A\u0E48\u0E07\u0E02\u0E49\u0E2D\u0E2A\u0E2D\u0E1A\u0E43\u0E2B\u0E49\u0E2D\u0E31\u0E15\u0E42\u0E19\u0E21\u0E31\u0E15\u0E34\u0E14\u0E49\u0E27\u0E22\u0E04\u0E33\u0E15\u0E2D\u0E1A\u0E17\u0E35\u0E48\u0E1A\u0E31\u0E19\u0E17\u0E36\u0E01\u0E44\u0E27\u0E49";
        resultNotice.classList.remove("hidden");
      }
      function renderResult(saved) {
        const result = assessment.getResult();
        show("result");
        resultNotice.classList.toggle("hidden", result.status !== ASSESSMENT_STATUS.AUTO_SUBMITTED);
        if (result.status === ASSESSMENT_STATUS.AUTO_SUBMITTED) {
          resultNotice.textContent = "\u0E2B\u0E21\u0E14\u0E40\u0E27\u0E25\u0E32 15 \u0E19\u0E32\u0E17\u0E35 \u0E23\u0E30\u0E1A\u0E1A\u0E2A\u0E48\u0E07\u0E02\u0E49\u0E2D\u0E2A\u0E2D\u0E1A\u0E43\u0E2B\u0E49\u0E2D\u0E31\u0E15\u0E42\u0E19\u0E21\u0E31\u0E15\u0E34 \u0E02\u0E49\u0E2D\u0E17\u0E35\u0E48\u0E22\u0E31\u0E07\u0E44\u0E21\u0E48\u0E44\u0E14\u0E49\u0E15\u0E2D\u0E1A\u0E44\u0E14\u0E49 0 \u0E04\u0E30\u0E41\u0E19\u0E19";
        }
        const card = el2(
          "div",
          `rounded-2xl border-2 p-5 space-y-2 ${result.passed ? "border-emerald-500 bg-emerald-50" : "border-rose-400 bg-rose-50"}`
        );
        card.dataset.passed = String(result.passed);
        const verdict = el2("div", `flex items-center gap-2 text-lg font-extrabold ${result.passed ? "text-emerald-900" : "text-rose-900"}`);
        verdict.append(
          icon(result.passed ? "fa-solid fa-circle-check" : "fa-solid fa-circle-xmark"),
          el2("span", "", result.passed ? "\u0E1C\u0E48\u0E32\u0E19\u0E40\u0E01\u0E13\u0E11\u0E4C" : "\u0E22\u0E31\u0E07\u0E44\u0E21\u0E48\u0E1C\u0E48\u0E32\u0E19\u0E40\u0E01\u0E13\u0E11\u0E4C")
        );
        const score = el2("div", "text-3xl font-extrabold text-slate-900");
        score.id = "exam-score";
        score.textContent = `${result.score} / ${result.maxScore} \u0E04\u0E30\u0E41\u0E19\u0E19`;
        card.append(
          verdict,
          score,
          el2("p", "text-sm text-slate-800", `\u0E04\u0E34\u0E14\u0E40\u0E1B\u0E47\u0E19 ${Math.round(result.percent)}% (\u0E40\u0E01\u0E13\u0E11\u0E4C\u0E1C\u0E48\u0E32\u0E19 ${EXAM_RULES.passingScore} \u0E04\u0E30\u0E41\u0E19\u0E19 = ${EXAM_RULES.passingPercent}%) \xB7 \u0E15\u0E2D\u0E1A\u0E16\u0E39\u0E01 ${result.correctCount} \u0E08\u0E32\u0E01 ${EXAM_RULES.questionCount} \u0E02\u0E49\u0E2D`),
          el2("p", "text-xs text-slate-700", `${LOCK_TEXT[result.lockReason]} \xB7 \u0E43\u0E0A\u0E49\u0E40\u0E27\u0E25\u0E32 ${formatClock(result.durationSeconds)} \u0E19\u0E32\u0E17\u0E35 \xB7 \u0E23\u0E2B\u0E31\u0E2A\u0E02\u0E49\u0E2D\u0E2A\u0E2D\u0E1A ${formatAttemptCode(assessment.seed)}`),
          el2(
            "p",
            "text-xs text-slate-700",
            saved ? "\u0E1A\u0E31\u0E19\u0E17\u0E36\u0E01\u0E1C\u0E25\u0E25\u0E48\u0E32\u0E2A\u0E38\u0E14\u0E44\u0E27\u0E49\u0E43\u0E19\u0E40\u0E1A\u0E23\u0E32\u0E27\u0E4C\u0E40\u0E0B\u0E2D\u0E23\u0E4C\u0E19\u0E35\u0E49\u0E40\u0E17\u0E48\u0E32\u0E19\u0E31\u0E49\u0E19 (Local Storage) \u0E44\u0E21\u0E48\u0E44\u0E14\u0E49\u0E2A\u0E48\u0E07\u0E44\u0E1B\u0E17\u0E35\u0E48\u0E43\u0E14" : "\u0E44\u0E21\u0E48\u0E2A\u0E32\u0E21\u0E32\u0E23\u0E16\u0E1A\u0E31\u0E19\u0E17\u0E36\u0E01\u0E1C\u0E25\u0E43\u0E19\u0E40\u0E1A\u0E23\u0E32\u0E27\u0E4C\u0E40\u0E0B\u0E2D\u0E23\u0E4C\u0E19\u0E35\u0E49\u0E44\u0E14\u0E49 (\u0E1E\u0E37\u0E49\u0E19\u0E17\u0E35\u0E48\u0E40\u0E01\u0E47\u0E1A\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25\u0E16\u0E39\u0E01\u0E1B\u0E34\u0E14\u0E2B\u0E23\u0E37\u0E2D\u0E40\u0E15\u0E47\u0E21) \u0E42\u0E1B\u0E23\u0E14\u0E08\u0E14\u0E04\u0E30\u0E41\u0E19\u0E19\u0E19\u0E35\u0E49\u0E44\u0E27\u0E49"
          )
        );
        resultSummary.replaceChildren(card);
        const items = result.items.map((item, position) => {
          const correct = item.isCorrect;
          const entry = el2("li", `rounded-2xl border-2 p-4 space-y-3 ${correct ? "border-emerald-400 bg-white" : "border-rose-300 bg-white"}`);
          entry.dataset.result = correct ? "correct" : "incorrect";
          const head = el2("div", "flex flex-wrap items-center justify-between gap-2");
          const label = el2("div", `flex items-center gap-2 font-extrabold ${correct ? "text-emerald-900" : "text-rose-900"}`);
          label.append(
            icon(correct ? "fa-solid fa-circle-check" : "fa-solid fa-circle-xmark"),
            el2("span", "", `\u0E02\u0E49\u0E2D ${position + 1}: ${correct ? "\u0E16\u0E39\u0E01\u0E15\u0E49\u0E2D\u0E07" : item.status === "blank" ? "\u0E44\u0E21\u0E48\u0E44\u0E14\u0E49\u0E15\u0E2D\u0E1A" : "\u0E44\u0E21\u0E48\u0E16\u0E39\u0E01\u0E15\u0E49\u0E2D\u0E07"}`)
          );
          head.append(label, el2("span", "text-sm font-bold text-slate-800", `${item.score}/${item.maxScore} \u0E04\u0E30\u0E41\u0E19\u0E19`));
          const stem = el2("p", "text-sm text-slate-900 leading-relaxed", item.question.stemTh);
          const given = el2("p", "text-sm text-slate-800");
          given.textContent = `\u0E04\u0E33\u0E15\u0E2D\u0E1A\u0E02\u0E2D\u0E07\u0E04\u0E38\u0E13: ${describeAnswer(item.question, item.answer)}`;
          const right = el2("p", "text-sm text-slate-900 font-semibold", `\u0E04\u0E33\u0E15\u0E2D\u0E1A\u0E17\u0E35\u0E48\u0E16\u0E39\u0E01\u0E15\u0E49\u0E2D\u0E07: ${describeCorrect(item.question)}`);
          const details = el2("details", "rounded-xl bg-slate-50 border border-slate-200 p-3");
          const body = el2("div", "mt-3");
          body.append(createSolution(item.question));
          details.append(el2("summary", "cursor-pointer text-sm font-bold text-blue-700", "\u0E04\u0E33\u0E2D\u0E18\u0E34\u0E1A\u0E32\u0E22\u0E41\u0E25\u0E30\u0E27\u0E34\u0E18\u0E35\u0E04\u0E34\u0E14"), body);
          entry.append(head, stem, given, right, details);
          return entry;
        });
        resultReview.replaceChildren(...items);
        renderMath(resultView);
        q("#exam-result-heading").focus();
        announce(`\u0E2A\u0E48\u0E07\u0E02\u0E49\u0E2D\u0E2A\u0E2D\u0E1A\u0E41\u0E25\u0E49\u0E27 \u0E44\u0E14\u0E49 ${result.score} \u0E08\u0E32\u0E01 ${result.maxScore} \u0E04\u0E30\u0E41\u0E19\u0E19 ${result.passed ? "\u0E1C\u0E48\u0E32\u0E19\u0E40\u0E01\u0E13\u0E11\u0E4C" : "\u0E22\u0E31\u0E07\u0E44\u0E21\u0E48\u0E1C\u0E48\u0E32\u0E19\u0E40\u0E01\u0E13\u0E11\u0E4C"}`);
      }
      function describeAnswer(question, answer) {
        if (answer.trim() === "") return "\u0E44\u0E21\u0E48\u0E44\u0E14\u0E49\u0E15\u0E2D\u0E1A";
        if (question.type === "choice") {
          const position = question.options.findIndex((option) => option.id === answer);
          return position < 0 ? "\u0E44\u0E21\u0E48\u0E44\u0E14\u0E49\u0E15\u0E2D\u0E1A" : `${OPTION_LETTERS[position]}. ${question.options[position].textTh}`;
        }
        return `${answer} ${question.unitLabel}`;
      }
      function describeCorrect(question) {
        if (question.type === "numeric") return correctAnswerText(question);
        const position = question.options.findIndex((option) => option.id === question.correctOptionId);
        return `${OPTION_LETTERS[position]}. ${question.options[position].textTh}`;
      }
      startButton.addEventListener("click", start);
      [nameInput, classInput, numberInput].forEach((input) => {
        input.addEventListener("keydown", (event) => {
          if (event.key === "Enter") {
            event.preventDefault();
            start();
          }
        });
      });
      submitButton.addEventListener("click", openConfirm);
      confirmYes.addEventListener("click", submitNow);
      confirmNo.addEventListener("click", closeConfirm);
      clearResultButton.addEventListener("click", () => {
        LocalStorageAdapter.clearExamResult();
        refreshStartView();
        announce("\u0E25\u0E1A\u0E1C\u0E25\u0E17\u0E35\u0E48\u0E1A\u0E31\u0E19\u0E17\u0E36\u0E01\u0E44\u0E27\u0E49\u0E41\u0E25\u0E49\u0E27");
      });
      resultAgain.addEventListener("click", () => {
        assessment = null;
        show("start");
        refreshStartView();
        nameInput.focus();
      });
      document.addEventListener("visibilitychange", () => {
        if (document.visibilityState === "visible") tick();
      });
      storageWarning.classList.toggle("hidden", storageUsable());
      show("start");
      refreshStartView();
      return { getAssessment: () => assessment };
    }
  };
  function fillRuleSlots(host) {
    const values = {
      questionCount: EXAM_RULES.questionCount,
      pointsPerQuestion: EXAM_RULES.pointsPerQuestion,
      totalScore: EXAM_RULES.totalScore,
      durationMinutes: EXAM_RULES.durationMinutes,
      passingScore: EXAM_RULES.passingScore,
      passingPercent: EXAM_RULES.passingPercent,
      conceptQuestions: EXAM_RULES.conceptQuestions,
      calculationQuestions: EXAM_RULES.calculationQuestions,
      conceptPercent: EXAM_RULES.conceptPercent,
      calculationPercent: EXAM_RULES.calculationPercent,
      tolerancePercent: EXAM_RULES.tolerancePercent
    };
    host.querySelectorAll("[data-exam-rule]").forEach((node) => {
      const key = node.dataset.examRule;
      if (Object.hasOwn(values, key)) node.textContent = String(values[key]);
    });
  }
  function storageUsable() {
    try {
      const key = `${APP_CONFIG.storageKeys.userPreferences}_probe`;
      localStorage.setItem(key, "1");
      localStorage.removeItem(key);
      return true;
    } catch {
      return false;
    }
  }

  // src/main.js
  setupErrorBoundary();
  document.addEventListener("DOMContentLoaded", () => {
    console.log(`[Physics Portal] Initializing ${APP_CONFIG.appName} v${APP_CONFIG.version} (${APP_CONFIG.standardVersion})`);
    console.log(`[Physics Constants] 1 u = ${MEV_PER_U} MeV, c = ${SPEED_OF_LIGHT} m/s`);
    verifyKaTeXLoaded();
    try {
      WorkedExamplesUIAdapter.renderAll(document);
      TabNavigatorAdapter.init();
      renderAllMathFormulas();
      ScrollRegionsAdapter.init();
      initIsolated("SIM01 chain reaction", () => ChainExplorerUIAdapter.init(document));
      initIsolated("SIM02 reactions", () => ReactionExplorerUIAdapter.init(document));
      initIsolated("SIM03 carbon-14 dating", () => DatingExplorerUIAdapter.init(document));
      initIsolated("INFO01 doses", () => DoseExplorerUIAdapter.init(document));
      initIsolated("PRA01 practice", () => PracticeUIAdapter.init(document));
      initIsolated("EXAM01 exam", () => TimedAssessmentUIAdapter.init(document));
      console.log("[Physics Portal] Unit 20.3\u201320.4 portal initialized successfully.");
    } catch (err) {
      console.error("[Physics Portal Error] Failed to initialize portal modules:", err);
    }
  });
  function initIsolated(label, init) {
    try {
      init();
    } catch (err) {
      console.error(`[Physics Portal Error] ${label} failed to start:`, err);
    }
  }
  function renderAllMathFormulas() {
    let attempts = 0;
    const maxAttempts = 20;
    const tryRender = () => {
      attempts++;
      if (typeof window.katex !== "undefined") {
        KaTeXAdapter.renderAllMath(document.body);
      } else if (attempts < maxAttempts) {
        setTimeout(tryRender, 80);
      }
    };
    tryRender();
    if (document.readyState !== "complete") {
      window.addEventListener("load", () => {
        KaTeXAdapter.renderAllMath(document.body);
      });
    }
  }
  function verifyKaTeXLoaded() {
    if (typeof window.katex !== "undefined") {
      console.log("[KaTeX Adapter] Local offline KaTeX engine loaded successfully.");
    } else {
      console.warn("[KaTeX Adapter] KaTeX not yet ready in global context. Retrying...");
    }
  }
  function setupErrorBoundary() {
    window.addEventListener("error", (evt) => {
      console.error("[Global Error Boundary]", evt.message, evt.filename, evt.lineno);
    });
    window.addEventListener("unhandledrejection", (evt) => {
      console.error("[Unhandled Rejection Boundary]", evt.reason);
    });
  }
})();
