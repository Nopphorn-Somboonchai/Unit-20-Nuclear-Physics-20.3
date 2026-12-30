/**
 * @file integration.test.js
 * @description Static integration checks for the 20.3–20.4 project (no browser needed):
 *  - Domain-Centric Architecture: layers import only downwards; physics/application have no
 *    DOM / Canvas / localStorage / network / KaTeX code.
 *  - Every relative import resolves to an existing file that exports the imported name.
 *  - No residue of Units 20.2 (dice activities, worksheets, teacher mode), 20.1 or 19.3.
 *  - index.html: unique ids, handler arguments valid, ARIA references resolve, worked-example
 *    placeholders exist, PART A–E content present, static tables agree with the physics data.
 *  - Dependency freeze: package.json adds nothing beyond the approved set of Unit 20.1.
 */

import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

import { run, assert } from './helpers/harness.js';
import { APP_CONFIG, ASSESSMENT_SETTINGS, STORAGE_NAMESPACE } from '../src/shared/config.js';
import { SECTION_IDS, LEARN_TAB_IDS } from '../src/adapters/ui/tab-navigator.js';
import { WORKED_EXAMPLE_IDS } from '../src/application/worked-examples.js';
import { ChainExplorer, ROD } from '../src/application/chain-explorer.js';
import { REACTION_CHOICES, ReactionExplorer } from '../src/application/reaction-explorer.js';
import { DATING_PRESETS, DatingExplorer, MAX_HALF_LIVES, STEPS_PER_HALF_LIFE } from '../src/application/dating-explorer.js';
import { DoseExplorer } from '../src/application/dose-explorer.js';
import { analyseReaction } from '../src/physics/reactions.js';
import { DOSES } from '../src/physics/dose-data.js';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = join(ROOT, 'src');
const read = (path) => readFileSync(path, 'utf8');

function listJsFiles(dir) {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    return statSync(full).isDirectory() ? listJsFiles(full) : full.endsWith('.js') ? [full] : [];
  });
}

/** Remove block comments and whole-line `//` comments so prose cannot trigger code checks. */
function stripComments(source) {
  return source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
}

const sourceFiles = listJsFiles(SRC);
const layerOf = (file) => relative(SRC, file).split(sep)[0];
const html = read(join(ROOT, 'index.html'));

/** Parse `import ... from '<spec>'` statements (static imports only). */
function parseImports(source) {
  const imports = [];
  const pattern = /import\s+(?:([\w*\s{},]+?)\s+from\s+)?['"]([^'"]+)['"]/g;
  let match;
  while ((match = pattern.exec(source)) !== null) {
    const names = match[1]
      ? [...match[1].matchAll(/\b([A-Za-z_$][\w$]*)\b(?:\s+as\s+[\w$]+)?/g)]
          .map((m) => m[1])
          .filter((n) => n !== 'as')
      : [];
    imports.push({ spec: match[2], names, clause: match[1] ?? '' });
  }
  return imports;
}

function exportedNames(source) {
  const names = new Set();
  for (const m of source.matchAll(/export\s+(?:const|let|var|function\*?|class|async\s+function)\s+([A-Za-z_$][\w$]*)/g)) {
    names.add(m[1]);
  }
  for (const m of source.matchAll(/export\s*\{([^}]+)\}/g)) {
    m[1].split(',').forEach((part) => names.add(part.trim().split(/\s+as\s+/).pop()));
  }
  return names;
}

const ALLOWED_LAYER_IMPORTS = {
  shared: [],
  physics: ['shared', 'physics'],
  utils: ['shared', 'utils'],
  application: ['shared', 'physics', 'utils', 'application'],
  adapters: ['shared', 'physics', 'utils', 'application', 'adapters'],
  'main.js': ['shared', 'physics', 'utils', 'application', 'adapters']
};

function idsIn(markup) {
  return [...markup.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
}

function sectionMarkup(id) {
  const start = html.indexOf(`<section id="${id}"`);
  assert.ok(start >= 0, `section ${id} exists`);
  const end = html.indexOf('</section>', start);
  return html.slice(start, end);
}

function panelMarkup(id) {
  const start = html.indexOf(`<div id="${id}"`);
  assert.ok(start >= 0, `panel ${id} exists`);
  const afterTag = html.indexOf('>', start) + 1;
  const candidates = [
    html.indexOf('<div id="learn-tab-', afterTag), // next panel
    html.indexOf('<!-- References -->', afterTag), // references block after the last panel
    html.indexOf('</section>', afterTag)
  ].filter((index) => index > 0);
  return html.slice(start, Math.min(...candidates));
}

await run('Architecture — layering and purity', {
  'source tree has the expected layers and only the modules of 20.3–20.4'() {
    const layers = new Set(sourceFiles.map(layerOf));
    for (const layer of ['shared', 'physics', 'utils', 'application', 'adapters', 'main.js']) {
      assert.ok(layers.has(layer), `layer ${layer} present`);
    }
    const expected = {
      physics: ['chain-reaction.js', 'dating.js', 'dose-data.js', 'element-symbols.js', 'reaction-data.js', 'reactions.js', 'units.js'],
      application: [
        'assessment-bank.js', 'assessment-rules.js', 'chain-explorer.js', 'dating-explorer.js', 'dose-explorer.js', 'nuclide-format.js',
        'practice-session.js', 'reaction-explorer.js', 'timed-assessment.js', 'worked-examples.js'
      ]
    };
    for (const [layer, files] of Object.entries(expected)) assert.deepEqual(readdirSync(join(SRC, layer)).sort(), files, `files of src/${layer}`);
  },
  'imports only point downwards through the layers'() {
    for (const file of sourceFiles) {
      const layer = layerOf(file);
      const allowed = ALLOWED_LAYER_IMPORTS[layer];
      assert.ok(allowed, `unknown layer for ${relative(ROOT, file)}`);
      for (const { spec } of parseImports(read(file))) {
        if (!spec.startsWith('.')) continue;
        const target = layerOf(resolve(dirname(file), spec));
        assert.ok(
          allowed.includes(target),
          `${relative(ROOT, file)} (${layer}) must not import from ${target} via "${spec}"`
        );
      }
    }
  },
  'physics, application, utils and shared contain no DOM / Canvas / storage / network / KaTeX code'() {
    const forbidden = [
      /\bdocument\b/, /\bwindow\b/, /\blocalStorage\b/, /\bsessionStorage\b/, /\bnavigator\b/,
      /\bCanvas\w*/, /\bgetContext\b/, /\bfetch\s*\(/, /\bXMLHttpRequest\b/, /\bkatex\b/i,
      /\binnerHTML\b/, /\bsetTimeout\b/, /\bsetInterval\b/, /\bMath\.random\b/, /\bDate\.now\b/
    ];
    for (const file of sourceFiles.filter((f) => ['physics', 'application', 'utils', 'shared'].includes(layerOf(f)))) {
      const code = stripComments(read(file));
      for (const pattern of forbidden) {
        assert.doesNotMatch(code, pattern, `${relative(ROOT, file)} must not use ${pattern}`);
      }
    }
  },
  'every relative import resolves and every imported name is exported'() {
    for (const file of sourceFiles) {
      for (const { spec, names, clause } of parseImports(read(file))) {
        if (!spec.startsWith('.')) continue;
        const target = resolve(dirname(file), spec);
        assert.ok(existsSync(target), `${relative(ROOT, file)}: import "${spec}" does not resolve`);
        if (clause.includes('{')) {
          const exported = exportedNames(read(target));
          const braces = clause.slice(clause.indexOf('{') + 1, clause.indexOf('}'));
          for (const raw of braces.split(',').map((s) => s.trim()).filter(Boolean)) {
            const name = raw.split(/\s+as\s+/)[0];
            assert.ok(exported.has(name), `${relative(ROOT, file)}: "${name}" is not exported by ${spec}`);
          }
        }
        assert.ok(Array.isArray(names));
      }
    }
  },
  'no source file is orphaned: every module is reachable from src/main.js'() {
    const seen = new Set();
    const visit = (file) => {
      if (seen.has(file)) return;
      seen.add(file);
      for (const { spec } of parseImports(read(file))) {
        if (spec.startsWith('.')) visit(resolve(dirname(file), spec));
      }
    };
    visit(join(SRC, 'main.js'));
    for (const file of sourceFiles) {
      assert.ok(seen.has(file), `${relative(ROOT, file)} is not imported by anything`);
    }
  }
});

await run('Residue of Units 20.2, 20.1 and 19.3 — nothing carried over', {
  'no key, module or activity of Unit 20.2 remains in source code or on the page'() {
    const stale = [/u20_2_/, /sim01[ab]\b/i, /dice/i, /worksheet|ใบงาน/i, /teacher-?pin|โหมดครู/i, /RadiationExplorer|DecayCurveExplorer|radiation-data/, /กิจกรรม 20\.[12]/];
    for (const file of sourceFiles) {
      const source = read(file);
      for (const pattern of stale) assert.doesNotMatch(source, pattern, `${relative(ROOT, file)} still contains ${pattern}`);
    }
    for (const pattern of stale) assert.doesNotMatch(html, pattern, `index.html still contains ${pattern}`);
    for (const path of ['assets/worksheets', 'scripts']) assert.ok(!existsSync(join(ROOT, path)), path);
  },
  'no key, module or concept of Unit 20.1 remains in source code or on the page'() {
    const stale = [/u20_1_/, /binding/i, /neutron-?proton/i, /nuclide-data/, /ยึดเหนี่ยว|ส่วนพร่องมวล|แถบเสถียรภาพ|belt of stability/];
    for (const file of sourceFiles) {
      const source = read(file);
      for (const pattern of stale) assert.doesNotMatch(source, pattern, `${relative(ROOT, file)} still contains ${pattern}`);
    }
    for (const pattern of stale) assert.doesNotMatch(html, pattern, `index.html still contains ${pattern}`);
    assert.doesNotMatch(html, /20\.[12]\.\d|หัวข้อ 20\.[12](?!\d)/, 'index.html does not present itself as 20.1 or 20.2');
  },
  'no Unit 19.3 key or identifier remains'() {
    const stale = [
      /u19_\d_/, /de[\s-]?broglie/i, /davisson/i, /double[\s-]?slit/i, /wave[\s–-]?particle/i, /planck/i, /wavelength/i,
      /photoelectric/i, /เดอบรอยล์|ทวิภาวะ|ความยาวคลื่น/
    ];
    for (const file of sourceFiles) {
      const source = read(file);
      for (const pattern of stale) assert.doesNotMatch(source, pattern, `${relative(ROOT, file)} still contains ${pattern}`);
    }
    for (const pattern of stale) assert.doesNotMatch(html, pattern, `index.html still contains ${pattern}`);
    assert.doesNotMatch(html, /บทที่ 19|19\.[123]\b/, 'index.html still refers to chapter 19');
  },
  'index.html has no Firebase/auth; inputs and canvases sit only in the interactive sections'() {
    assert.doesNotMatch(html, /firebase|cloud\s*functions|signInWith|getAuth/i);
    // Canvases live ONLY inside #sec-simulations (P02); text fields, sliders and radios live ONLY
    // inside #sec-simulations (P02), #sec-practice and #sec-exam (P03).
    const outsideSimulations = html.replace(sectionMarkup('sec-simulations'), '');
    assert.doesNotMatch(outsideSimulations, /<canvas\b/i, 'canvases sit only in the simulations section');
    const outsideInteractive = ['sec-simulations', 'sec-practice', 'sec-exam']
      .reduce((rest, id) => rest.replace(sectionMarkup(id), ''), html);
    assert.doesNotMatch(outsideInteractive, /<form\b|<input\b|<textarea\b|<select\b/i, 'inputs only in the simulation, practice and exam sections');
    assert.doesNotMatch(html, /<form\b|<textarea\b|<select\b/i, 'no form, textarea or select anywhere: fields are plain inputs handled by the adapters');
  },
  'index.html loads only local scripts (no CDN JavaScript)'() {
    const scripts = [...html.matchAll(/<script\b[^>]*\ssrc="([^"]+)"/g)].map((m) => m[1]);
    assert.ok(scripts.length >= 3);
    for (const src of scripts) {
      assert.ok(src.startsWith('./'), `script "${src}" must be a local file`);
    }
    assert.ok(scripts.includes('./dist/bundle.js'));
    assert.ok(scripts.some((s) => s.includes('vendor/katex/katex.min.js')));
  }
});

await run('Project identity', {
  'config, package.json and page identify Unit 20.3–20.4'() {
    const pkg = JSON.parse(read(join(ROOT, 'package.json')));
    assert.equal(pkg.name, 'unit-20-nuclear-physics-20.3');
    assert.equal(APP_CONFIG.projectName, 'Unit-20-Nuclear-Physics-20.3');
    assert.equal(pkg.version, '0.1.0');
    assert.equal(APP_CONFIG.version, '0.1.0');
    assert.equal(APP_CONFIG.sectionNumber, '20.3–20.4');
    assert.equal(APP_CONFIG.standardVersion, 'v1.13.0');
    assert.equal(STORAGE_NAMESPACE, 'u20_3_');
    assert.match(html, /<title>[^<]*20\.3–20\.4[^<]*<\/title>/);
    assert.match(html, /20\.3–20\.4 /);
    assert.doesNotMatch(JSON.stringify(pkg), /broglie|davisson|binding|19\.3|20\.[12]\b/i);
    const lock = JSON.parse(read(join(ROOT, 'package-lock.json')));
    assert.deepEqual([lock.name, lock.version, lock.packages[''].name], [pkg.name, pkg.version, pkg.name]);
  },
  'course metadata (Owner-confirmed D06): semester 2 and course code ว33206 agree across page, config and README'() {
    assert.equal(APP_CONFIG.courseCode, 'ว33206');
    assert.match(html, /ว33206 ฟิสิกส์ 6 \| ภาคเรียนที่ 2/);
    assert.match(html, /รายวิชา ฟิสิกส์ 6 รหัสวิชา ว33206/);
    assert.match(read(join(ROOT, 'README.md')), /ว33206[^\n]*ภาคเรียนที่ 2/);
    assert.doesNotMatch(html, /ภาคเรียนที่ 1/);
  },
  'dependency freeze: the approved set of Unit 20.1'() {
    const pkg = JSON.parse(read(join(ROOT, 'package.json')));
    assert.deepEqual(Object.keys(pkg.dependencies).sort(), ['@tailwindcss/cli', 'katex', 'tailwindcss']);
    assert.deepEqual(Object.keys(pkg.devDependencies).sort(), ['@e2e-dev/web', 'e2e', 'esbuild']);
  },
  'every file named in the npm test script exists'() {
    const pkg = JSON.parse(read(join(ROOT, 'package.json')));
    const files = [...pkg.scripts.test.matchAll(/node\s+(\S+)/g)].map((m) => m[1]);
    assert.ok(files.length >= 4);
    for (const file of files) assert.ok(existsSync(join(ROOT, file)), `${file} listed in npm test must exist`);
  },
  'feature flags: learning (P01), simulations (P02), practice and exam (P03) are all available'() {
    assert.deepEqual({ ...APP_CONFIG.features.learning }, { available: true, phase: 'P01' });
    assert.deepEqual({ ...APP_CONFIG.features.simulations }, { available: true, phase: 'P02' });
    assert.deepEqual({ ...APP_CONFIG.features.practice }, { available: true, phase: 'P03' });
    assert.deepEqual({ ...APP_CONFIG.features.exam }, { available: true, phase: 'P03' });
    assert.ok(Object.isFrozen(APP_CONFIG.features));
  },
  'P03 baseline values in the config match the directive (20 practice questions, 5 exam questions, 10 points, 15 minutes, pass 60%, ±3%)'() {
    assert.equal(APP_CONFIG.minRollNumber, 1);
    assert.equal(APP_CONFIG.maxRollNumber, 40);
    assert.equal(APP_CONFIG.numericAnswerTolerance, 0.03);
    assert.deepEqual(
      { ...APP_CONFIG.exam },
      { durationMinutes: 15, totalQuestions: 5, maxScore: 10, scorePerQuestion: 2, passingScore: 6, tolerancePercent: 3.0 }
    );
    assert.equal(ASSESSMENT_SETTINGS.practiceQuestionCount, 20);
    assert.equal(ASSESSMENT_SETTINGS.practiceCategories, 3);
    assert.equal(ASSESSMENT_SETTINGS.examConceptQuestions + ASSESSMENT_SETTINGS.examCalculationQuestions, APP_CONFIG.exam.totalQuestions);
    assert.ok(Object.isFrozen(ASSESSMENT_SETTINGS));
  }
});

await run('index.html — structure, handlers and accessibility', {
  'ids are unique'() {
    const ids = idsIn(html);
    const duplicates = ids.filter((id, i) => ids.indexOf(id) !== i);
    assert.deepEqual([...new Set(duplicates)], [], 'duplicate ids found');
  },
  'a section with a focusable h2 exists for every navigation target'() {
    assert.deepEqual([...SECTION_IDS], ['home', 'learn', 'simulations', 'practice', 'exam']);
    for (const id of SECTION_IDS) {
      const section = sectionMarkup(`sec-${id}`);
      assert.match(section, /<h2\b[^>]*tabindex="-1"/, `sec-${id} needs <h2 tabindex="-1">`);
    }
  },
  'tabs and panels pair up with matching ARIA references'() {
    assert.deepEqual([...LEARN_TAB_IDS], ['part-a', 'part-b', 'part-c', 'part-d', 'part-e']);
    for (const key of LEARN_TAB_IDS) {
      const tab = html.match(new RegExp(`<button[^>]*id="btn-tab-${key}"[^>]*>`));
      assert.ok(tab, `tab button btn-tab-${key}`);
      assert.match(tab[0], /role="tab"/);
      assert.match(tab[0], new RegExp(`aria-controls="learn-tab-${key}"`));
      assert.match(tab[0], /aria-selected="(true|false)"/);
      const panel = html.match(new RegExp(`<div[^>]*id="learn-tab-${key}"[^>]*>`));
      assert.ok(panel, `panel learn-tab-${key}`);
      assert.match(panel[0], /role="tabpanel"/);
      assert.match(panel[0], new RegExp(`aria-labelledby="btn-tab-${key}"`));
    }
    assert.match(html, /role="tablist"/);
  },
  'initial state shows PART A only (selected tab matches visible panel)'() {
    assert.match(html.match(/<button[^>]*id="btn-tab-part-a"[^>]*>/)[0], /aria-selected="true"/);
    assert.doesNotMatch(html.match(/<div[^>]*id="learn-tab-part-a"[^>]*>/)[0], /\bhidden\b/);
    for (const key of ['part-b', 'part-c', 'part-d', 'part-e']) {
      assert.match(html.match(new RegExp(`<div[^>]*id="learn-tab-${key}"[^>]*>`))[0], /\bhidden\b/);
    }
  },
  'inline handlers call registered functions with valid arguments'() {
    const registered = new Set(['showSection', 'switchLearnTab', 'openLearnPart', 'openSimulation', 'toggleMobileMenu']);
    const ids = new Set(idsIn(html));
    const handlers = [...html.matchAll(/onclick="(\w+)\(([^)]*)\)"/g)];
    assert.ok(handlers.length > 15);
    for (const [, fn, rawArg] of handlers) {
      assert.ok(registered.has(fn), `onclick calls unregistered function ${fn}`);
      const arg = rawArg.replace(/['"]/g, '');
      if (fn === 'showSection') assert.ok(SECTION_IDS.includes(arg), `showSection('${arg}') is not a section`);
      if (fn === 'openSimulation') assert.ok(ids.has(arg) && ids.has(`${arg}-title`), `openSimulation('${arg}') has no card`);
      if (fn === 'switchLearnTab' || fn === 'openLearnPart') {
        assert.ok(LEARN_TAB_IDS.includes(arg), `${fn}('${arg}') is not a tab`);
      }
    }
  },
  'data-nav-target values, aria-controls and aria-labelledby all resolve'() {
    const ids = new Set(idsIn(html));
    for (const [, target] of html.matchAll(/data-nav-target="([^"]+)"/g)) {
      assert.ok(SECTION_IDS.includes(target), `data-nav-target="${target}" is not a section`);
    }
    for (const [, ref] of html.matchAll(/aria-(?:controls|labelledby)="([^"]+)"/g)) {
      assert.ok(ids.has(ref), `ARIA reference "${ref}" has no matching id`);
    }
  },
  'header buttons have unique ids'() {
    assert.equal((html.match(/id="btn-header-home"/g) ?? []).length, 1);
    assert.equal((html.match(/id="btn-mobile-home"/g) ?? []).length, 1);
    assert.match(html, /id="btn-mobile-menu"[^>]*aria-expanded="false"[^>]*aria-controls="mobile-menu"/);
  },
  'skip link, main landmark, lang and viewport are present'() {
    assert.match(html, /<html lang="th">/);
    assert.match(html, /name="viewport"/);
    assert.match(html, /<a href="#main-content" class="skip-link">/);
    assert.match(html, /<main id="main-content"/);
  },
  'skip link does not rely on sr-only (Font Awesome CDN ships an unlayered .sr-only that defeats focus:not-sr-only)'() {
    const skipLink = html.match(/<a href="#main-content"[^>]*>/)[0];
    assert.doesNotMatch(skipLink, /sr-only/);
    const css = read(join(ROOT, 'assets', 'styles', 'main.css'));
    assert.match(css, /\.skip-link\s*\{[^}]*position:\s*absolute/);
    assert.match(css, /\.skip-link:focus\s*\{[^}]*top:\s*0\.5rem/);
  },
  'sideways-scrolling equations and tables are keyboard-reachable only while they overflow (STB-04)'() {
    const adapterPath = join(SRC, 'adapters', 'ui', 'scroll-regions.js');
    assert.ok(existsSync(adapterPath), 'scroll-regions adapter exists in the UI adapter layer');
    const adapter = stripComments(read(adapterPath));
    // Targets both kinds of scroller found in the page, gives a name + role, and is conditional on overflow.
    assert.match(adapter, /\.overflow-x-auto,\s*\.katex-display/);
    assert.match(adapter, /setAttribute\('tabindex',\s*'0'\)/);
    assert.match(adapter, /setAttribute\('role',\s*role\)/);
    assert.match(adapter, /setAttribute\('aria-label',\s*label\)/);
    assert.match(adapter, /scrollWidth\s*-\s*element\.clientWidth\s*>/);
    assert.match(adapter, /removeAttribute\('tabindex'\)/, 'access is removed again when content stops overflowing');
    // Must not observe the attributes it writes (no self-triggering loop).
    assert.match(adapter, /attributeFilter:\s*\['class',\s*'hidden'\]/);
    // Wired from the composition root; the page itself carries no permanent tab stop on scroll wrappers.
    assert.match(stripComments(read(join(SRC, 'main.js'))), /ScrollRegionsAdapter\.init\(\)/);
    assert.doesNotMatch(html, /overflow-x-auto[^"]*"[^>]*tabindex/);
    // Visible focus indicator that is not clipped by an overflow ancestor.
    const css = read(join(ROOT, 'assets', 'styles', 'main.css'));
    assert.match(css, /\[data-scroll-region\]:focus-visible\s*\{[^}]*outline:\s*3px solid[^}]*outline-offset:\s*-3px/);
  },
  'every image-like SVG with meaning has a text alternative and icons are hidden from AT'() {
    for (const svg of html.matchAll(/<svg\b[^>]*>/g)) {
      const tag = svg[0];
      assert.ok(/role="img"/.test(tag) || /aria-hidden="true"/.test(tag), `svg without role/aria-hidden: ${tag.slice(0, 80)}`);
      if (/role="img"/.test(tag)) assert.match(tag, /aria-label="[^"]{10,}"/);
    }
    for (const icon of html.matchAll(/<i class="fa-[^"]*"([^>]*)>/g)) {
      assert.match(icon[1], /aria-hidden="true"/, 'decorative Font Awesome icon needs aria-hidden');
    }
  },
  'data tables have captions and scoped header cells'() {
    const tables = [...html.matchAll(/<table\b[\s\S]*?<\/table>/g)].map((m) => m[0]);
    assert.ok(tables.length >= 3);
    for (const table of tables) {
      assert.match(table, /<caption\b/);
      assert.match(table, /<th scope="col"/);
    }
  }
});

await run('index.html — learning content (PART A–E)', {
  'every worked-example placeholder maps to a registered example and each example is used once'() {
    const used = [...html.matchAll(/data-worked-example="([^"]+)"/g)].map((m) => m[1]);
    assert.deepEqual(used, [...WORKED_EXAMPLE_IDS], 'the cards in the order of the lesson');
  },
  'examples sit in the right parts: fission in PART A, fusion in PART C, carbon-14 in PART D'() {
    const where = { a: ['fission-u235'], b: [], c: ['fusion-dt'], d: ['c14-bone', 'c14-ship', 'c14-wood'], e: [] };
    for (const [part, ids] of Object.entries(where)) {
      const panel = panelMarkup(`learn-tab-part-${part}`);
      assert.deepEqual([...panel.matchAll(/data-worked-example="([^"]+)"/g)].map((m) => m[1]), ids, `PART ${part.toUpperCase()}`);
    }
  },
  'the eight learning objectives and the 7 hours of the teacher manual are on the home page'() {
    const home = sectionMarkup('sec-home');
    for (const text of [
      'ใช้เวลาเรียนประมาณ 7 ชั่วโมง', 'บอกความหมายของปฏิกิริยานิวเคลียร์', 'อธิบายฟิชชันและความสัมพันธ์', 'คำนวณพลังงานนิวเคลียร์ที่ได้จากฟิชชัน',
      'อธิบายฟิวชันและความสัมพันธ์', 'คำนวณพลังงานนิวเคลียร์ที่ได้จากฟิวชัน', 'ยกตัวอย่างการนำรังสีไปใช้ประโยชน์',
      'ยกตัวอย่างอันตรายของรังสี', 'บอกวิธีการป้องกันอันตรายจากรังสี'
    ]) assert.ok(home.includes(text), `home page should contain "${text}"`);
  },
  'PART A covers balancing, fission, the mass that becomes energy and the bridge to PART B'() {
    const a = panelMarkup('learn-tab-part-a');
    for (const text of ['ดุลสมการปฏิกิริยานิวเคลียร์', 'รัทเทอร์ฟอร์ด', 'การค้นพบฟิชชัน', 'E = (\\Delta m)c^2', '931.494', '931.5']) {
      assert.ok(a.includes(text), `PART A should contain "${text}"`);
    }
    assert.match(a, /openLearnPart\('part-b'\)/);
  },
  'PART B covers the chain reaction, the moderator, the control rods and the four parts of a power plant'() {
    const b = panelMarkup('learn-tab-part-b');
    for (const text of ['ปฏิกิริยาลูกโซ่', 'ตัวหน่วง', 'แท่งควบคุม', 'โบรอน', 'data-table="plant-parts"', 'ข้อดีและข้อจำกัด']) {
      assert.ok(b.includes(text), `PART B should contain "${text}"`);
    }
  },
  'PART C covers fusion, the comparison with fission, exercise 20.3 and the six check questions with answers'() {
    const c = panelMarkup('learn-tab-part-c');
    for (const text of ['ฟิวชัน', 'ดวงอาทิตย์', 'ITER', 'data-table="fission-fusion"', 'แบบฝึกหัด 20.3', 'คำถามตรวจสอบความเข้าใจ 20.3']) {
      assert.ok(c.includes(text), `PART C should contain "${text}"`);
    }
    const exercises = c.slice(c.indexOf('แบบฝึกหัด 20.3'), c.indexOf('คำถามตรวจสอบความเข้าใจ 20.3'));
    const checks = c.slice(c.indexOf('คำถามตรวจสอบความเข้าใจ 20.3'));
    assert.equal((exercises.match(/ดูแนวคำตอบ/g) ?? []).length, 5, 'five exercises');
    assert.equal((checks.match(/ดูแนวคำตอบ/g) ?? []).length, 6, 'six check questions');
  },
  'PART D covers the five areas of use and carbon-14 dating'() {
    const d = panelMarkup('learn-tab-part-d');
    for (const text of ['ด้านการแพทย์', 'ด้านโบราณคดีและธรณีวิทยา', 'ด้านอุตสาหกรรม', 'ด้านเกษตรกรรม', 'ด้านความปลอดภัย', '5730', 'อเมริเซียม-241', 'data-table="uses"']) {
      assert.ok(d.includes(text), `PART D should contain "${text}"`);
    }
  },
  'PART E covers natural sources, table 20.6, the three ways of protection, the warning signs and eight check questions'() {
    const e = panelMarkup('learn-tab-part-e');
    for (const text of ['data-table="natural-sources"', 'data-table="dose-effects"', 'ใช้เวลาให้สั้น', 'อยู่ให้ห่าง', 'ใช้วัสดุกำบัง', 'สัญลักษณ์เตือนภัย', '1296', 'คำถามตรวจสอบความเข้าใจ 20.4']) {
      assert.ok(e.includes(text), `PART E should contain "${text}"`);
    }
    const questions = e.slice(e.indexOf('คำถามตรวจสอบความเข้าใจ 20.4'));
    assert.equal((questions.match(/ดูแนวคำตอบ/g) ?? []).length, 8, 'eight questions, each with a suggested answer');
  },
  'every nuclear equation printed on the page keeps the sums of A and of Z'() {
    let checked = 0;
    for (const [, latex] of html.matchAll(/\\[[(]([^<]*?\\rightarrow[^<]*?)\\[\])]/g)) {
      if (/\{A|\{Z|xrightarrow|cdots|\\ldots|quad/.test(latex)) continue;
      const sides = latex.split('\\rightarrow').map((side) =>
        [...side.matchAll(/(\d*)\s*(?:\\,)?\{\}\^\{([+-]?\d+)\}_\{([+-]?\d+)\}/g)]
          .reduce(([a, z], m) => [a + Number(m[1] || 1) * Number(m[2]), z + Number(m[1] || 1) * Number(m[3])], [0, 0]));
      if (sides.length !== 2 || sides[0][0] === 0) continue;
      assert.deepEqual(sides[0], sides[1], `not balanced: ${latex}`);
      checked += 1;
    }
    assert.ok(checked >= 6, `${checked} equations checked`);
  },
  'the corrections of the sources are stated where the learner reads them'() {
    assert.match(panelMarkup('learn-tab-part-a'), /931\.494[^<]*\(หนังสือเรียนปัดเป็น 931\.5 MeV\)/);
    const c = panelMarkup('learn-tab-part-c');
    for (const text of ['24.69', '20.75', '1.64 \\times 10^{7}', 'ปรับข้อความจากหนังสือเรียน']) assert.ok(c.includes(text), `PART C should contain "${text}"`);
    assert.match(panelMarkup('learn-tab-part-e'), /1 mSv/);
  },
  'the misconceptions of the teacher manual sit in their parts, each with its correction'() {
    for (const [part, count] of Object.entries({ a: 2, b: 1, c: 3, d: 3, e: 2 })) {
      const panel = panelMarkup(`learn-tab-part-${part}`);
      assert.equal((panel.match(/ความเข้าใจคลาดเคลื่อน<\/div>/g) ?? []).length, count, `PART ${part.toUpperCase()}`);
      assert.equal((panel.match(/แนวคิดที่ถูกต้อง<\/div>/g) ?? []).length, count, `PART ${part.toUpperCase()} corrections`);
    }
  },
  'extra-knowledge boxes are labelled "เสริม"'() {
    for (const [part, count] of Object.entries({ a: 4, b: 3, c: 4, d: 1, e: 1 })) {
      assert.equal((panelMarkup(`learn-tab-part-${part}`).match(/>เสริม<\/span>/g) ?? []).length, count, `PART ${part.toUpperCase()}`);
    }
  },
  'no symbol sits in a heading that CSS prints in capitals (t would become T, n would become N)'() {
    for (const [, title] of html.matchAll(/class="sim-formula-title[^"]*"[^>]*>([^<]*)</g)) assert.doesNotMatch(title, /[a-zα-ω]/, title);
  },
  'sections 20.5 is only pointed to, never taught'() {
    const visible = html.replace(/<!--[\s\S]*?-->/g, '');
    assert.doesNotMatch(visible, /ควาร์ก|เลปตอน|แบบจำลองมาตรฐาน|กลูออน|โบซอน/);
  },
  'sources are disclosed, without copying the source files into the repository'() {
    assert.match(html, /แหล่งอ้างอิงของเนื้อหา/);
    assert.match(html, /หนังสือเรียน/);
    assert.match(html, /คู่มือครู/);
    assert.ok(!existsSync(join(ROOT, 'PhysicsBook6.md')));
  }
});

/** Rows of a data table as arrays of plain text (tags removed, LaTeX kept). */
function tableRows(name) {
  const table = html.match(new RegExp(`<table\\b[^>]*data-table="${name.replace('.', '\\.')}"[\\s\\S]*?</table>`));
  assert.ok(table, `table ${name} exists`);
  const body = table[0].slice(table[0].indexOf('<tbody'));
  return [...body.matchAll(/<tr\b[\s\S]*?<\/tr>/g)].map(([row]) =>
    [...row.matchAll(/<t[hd]\b[^>]*>([\s\S]*?)<\/t[hd]>/g)].map(([, cell]) => cell.replace(/<[^>]+>/g, '').trim())
  );
}

await run('index.html — numbers in the static tables agree with the physics data', {
  'the dose table lists the effects of table 20.6 in the same order as the data'() {
    const doses = tableRows('dose-effects').map((row) => Number(row[0].replace(/,/g, '')));
    assert.deepEqual(doses, [2.2, 5, 50, ...DOSES.filter((d) => d.group === 'effect').map((d) => d.mSv)]);
  },
  'the comparison of fission and fusion repeats the energies of the two reactions'() {
    const rows = tableRows('fission-fusion');
    const fission = analyseReaction('u235-ba-kr');
    const fusion = analyseReaction('d-t');
    assert.ok(rows[2][1].includes(`${Math.round(fission.energyMeV)} MeV`), rows[2][1]);
    assert.ok(rows[2][2].includes(`${fusion.energyMeV.toFixed(1)} MeV`), rows[2][2]);
    assert.ok(rows[3][1].includes(`${fission.perU.toFixed(2)} MeV`), rows[3][1]);
    assert.ok(rows[3][2].includes(`${fusion.perU.toFixed(2)} MeV`), rows[3][2]);
  },
  'every readout in the markup is empty or equals the default snapshot, and the keys match'() {
    const snapshots = {
      sim01: new ChainExplorer().getSnapshot(), sim02: new ReactionExplorer().getSnapshot(),
      sim03: new DatingExplorer().getSnapshot(), info01: new DoseExplorer().getSnapshot()
    };
    for (const [id, snapshot] of Object.entries(snapshots)) {
      const found = [...html.matchAll(new RegExp(`data-${id}-value="(\\w+)">([^<]*)<`, 'g'))];
      assert.ok(found.length >= 3, `${id} has readouts`);
      for (const [, key, shown] of found) {
        assert.ok(key in snapshot.text, `${id} has no value "${key}"`);
        if (shown.trim()) assert.equal(shown.trim(), snapshot.text[key], `${id} ${key}`);
      }
    }
  }
});

await run('index.html — practice and exam sections (P03)', {
  'Practice and Exam sections are available, announce nothing as coming soon and offer a way back'() {
    for (const id of ['practice', 'exam']) {
      const section = sectionMarkup(`sec-${id}`);
      assert.match(section, new RegExp(`^<section id="sec-${id}" data-availability="available"`));
      assert.match(section, /<h2\b[^>]*tabindex="-1"/, `${id} has a focusable heading`);
      assert.doesNotMatch(section, /data-availability="unavailable"|เร็ว ๆ นี้|ยังไม่เปิดให้ใช้งาน/);
      assert.doesNotMatch(section, /<canvas|<form|<select|<textarea|<script|innerHTML/i);
      assert.match(section, /showSection\('home'\)/, `${id} offers a way back to the home page`);
    }
    assert.match(sectionMarkup('sec-practice'), /showSection\('learn'\)/, 'practice links back to the lesson');
  },
  'home cards and mobile menu: all four destinations are available (no "coming soon")'() {
    const cards = [...html.matchAll(/<button[^>]*data-nav-card="(\w+)"[^>]*data-availability="(\w+)"[^>]*>([\s\S]*?)<\/button>/g)];
    assert.deepEqual(cards.map((c) => c[1]), ['learn', 'simulations', 'practice', 'exam']);
    assert.deepEqual(cards.map((c) => c[2]), ['available', 'available', 'available', 'available']);
    assert.doesNotMatch(html, /เร็ว ๆ นี้/, 'no coming-soon text is left anywhere on the page');
    const menu = html.slice(html.indexOf('<nav id="mobile-menu"'), html.indexOf('</nav>', html.indexOf('<nav id="mobile-menu"')));
    for (const target of ['learn', 'simulations', 'practice', 'exam']) {
      assert.match(menu, new RegExp(`data-nav-target="${target}"`), `mobile menu offers ${target}`);
    }
  },
  'every element the PRA01 and EXAM01 adapters look up exists in the page'() {
    const ids = new Set(idsIn(html));
    for (const file of ['practice-ui.js', 'timed-assessment-ui.js']) {
      const code = stripComments(read(join(SRC, 'adapters', 'ui', file)));
      const wanted = [...code.matchAll(/\bq\('#([\w-]+)'\)/g)].map((m) => m[1]);
      assert.ok(wanted.length >= 12, `${file} looks up its elements through q()`);
      for (const id of wanted) assert.ok(ids.has(id), `${file}: #${id} is missing from index.html`);
    }
    const practiceModes = [...sectionMarkup('sec-practice').matchAll(/<input type="radio" name="practice-mode" value="(\w+)"/g)].map((m) => m[1]);
    assert.deepEqual(practiceModes, ['standard', 'random'], 'Standard Mode and Random Mode are both offered');
  },
  'the page ships no answers, names or scores: results are filled in by the adapters only'() {
    const practice = sectionMarkup('sec-practice');
    const exam = sectionMarkup('sec-exam');
    for (const id of ['practice-question', 'practice-navigator']) {
      assert.match(practice, new RegExp(`<div id="${id}"[^>]*></div>`), `#${id} is empty in the static page`);
    }
    for (const id of ['exam-question', 'exam-navigator', 'exam-result-summary']) {
      assert.match(exam, new RegExp(`<div id="${id}"[^>]*></div>`), `#${id} is empty in the static page`);
    }
    assert.match(exam, /<ol id="exam-result-review"[^>]*><\/ol>/);
    for (const field of ['exam-name', 'exam-class', 'exam-number', 'practice-number']) {
      const input = html.match(new RegExp(`<input id="${field}"[^>]*>`))[0];
      assert.doesNotMatch(input, /\svalue=/, `${field} is not pre-filled`);
      assert.match(input, /\bmaxlength="\d+"/, `${field} has a length limit`);
      assert.match(input, /autocomplete="off"/, `${field} is not auto-completed by the browser`);
    }
    assert.doesNotMatch(practice + exam, /173\.28|17\.59|1\.64 ×|5\.12 ×|คะแนนที่ได้/, 'no worked answers or scores in the static markup');
  },
  'EXAM01 start screen: warning panel, then identity fields, then back and start buttons; rules come from EXAM_RULES'() {
    const exam = sectionMarkup('sec-exam');
    const start = exam.slice(exam.indexOf('id="exam-start-view"'), exam.indexOf('id="exam-running-view"'));
    const order = [start.indexOf('อ่านก่อนเริ่มสอบ'), start.indexOf('id="exam-name"'), start.indexOf('id="exam-number"'), start.indexOf('id="exam-start"')];
    assert.ok(order.every((index) => index >= 0), 'warning panel, name, number and start button all exist');
    assert.deepEqual([...order].sort((a, b) => a - b), order, 'warning panel, identity fields, start button in that order');
    assert.ok(start.indexOf("showSection('home')") < start.indexOf('id="exam-start"'), 'the back button comes before the start button');
    for (const [, key] of start.matchAll(/data-exam-rule="(\w+)"/g)) {
      assert.match(start, new RegExp(`<strong data-exam-rule="${key}"></strong>`), `${key} is filled in by the adapter, not hard-coded`);
    }
    for (const key of ['questionCount', 'totalScore', 'durationMinutes', 'passingScore', 'tolerancePercent']) {
      assert.match(start, new RegExp(`data-exam-rule="${key}"`), `the start screen states ${key}`);
    }
    assert.match(start, /Local Storage/, 'the privacy note says results stay in this browser');
  },
  'the lesson links to SIM02 (PART A), SIM01 (PART B), SIM03 (PART D) and INFO01 (PART E), and nothing is announced as coming soon'() {
    for (const [part, link] of [['a', 'sim02'], ['b', 'sim01'], ['d', 'sim03'], ['e', 'info01']]) {
      const panel = panelMarkup(`learn-tab-part-${part}`);
      assert.match(panel, new RegExp(`data-link="${link}"[^]*?openSimulation\\('${link}'\\)`), `PART ${part.toUpperCase()} opens ${link}`);
      assert.doesNotMatch(panel, /data-availability="unavailable"|<canvas/);
    }
  },
  'the exam asks for the minimum identity only: name, class, student number (no student ID, email, phone or birth date)'() {
    const exam = sectionMarkup('sec-exam');
    const fields = [...exam.matchAll(/<input id="([\w-]+)"/g)].map((m) => m[1]);
    assert.deepEqual(fields, ['exam-name', 'exam-class', 'exam-number']);
    assert.doesNotMatch(html, /รหัสนักเรียน|เลขประจำตัว|อีเมล|เบอร์โทร|วันเกิด|type="email"|type="tel"|type="date"/);
  }
});

const NO_SIDE_EFFECTS = [
  /\binnerHTML\b/, /\binsertAdjacentHTML\b/, /\blocalStorage\b/, /\bsessionStorage\b/, /\bfetch\s*\(/,
  /\bXMLHttpRequest\b/, /\bsetInterval\b/, /\bsetTimeout\b/, /\brequestAnimationFrame\b/, /\beval\s*\(/, /\bMath\.random\b/
];

/** The card of one simulation: from its wrapper to the next card or the end of the section. */
function simMarkup(id, nextId) {
  const section = sectionMarkup('sec-simulations');
  const start = section.indexOf(`<div id="${id}"`);
  assert.ok(start >= 0, `${id} is on the page`);
  const end = nextId ? section.indexOf(`<div id="${nextId}"`) : section.length;
  return section.slice(start, end);
}

await run('index.html and adapters — Simulations section', {
  'the section is available, holds SIM01, SIM02, SIM03 and INFO01, and announces nothing as coming soon'() {
    const section = sectionMarkup('sec-simulations');
    assert.match(section, /^<section id="sec-simulations" data-availability="available"/);
    assert.match(section, /<h2\b[^>]*tabindex="-1"/);
    assert.match(section, /showSection\('home'\)/, 'a way back to the home page');
    assert.match(section, /showSection\('learn'\)|openLearnPart\('part-[a-e]'\)/, 'a link back to the theory');
    const canvases = [...section.matchAll(/<canvas id="([\w-]+)"/g)].map((m) => m[1]);
    assert.deepEqual(canvases, ['sim01-canvas', 'sim02-canvas', 'sim03-canvas', 'info01-canvas']);
    assert.doesNotMatch(section, /data-availability="unavailable"|เร็ว ๆ นี้/);
  },
  'each adapter finds every element it looks up'() {
    const ids = new Set(idsIn(html));
    for (const file of ['chain-explorer-ui.js', 'reaction-explorer-ui.js', 'dating-explorer-ui.js', 'dose-explorer-ui.js']) {
      const code = stripComments(read(join(SRC, 'adapters', 'ui', file)));
      const wanted = [...code.matchAll(/['"`]#((?:sim0\d|info01)[\w-]*)['"`]/g)].map((m) => m[1]);
      assert.ok(wanted.length >= 3, `${file} looks up its elements by id`);
      for (const id of wanted) assert.ok(ids.has(id), `${file}: #${id} is missing from index.html`);
    }
    for (const group of ['activity', 'limit', 'effect']) assert.ok(ids.has(`info01-${group}`), group);
  },
  'each canvas has a text alternative and a polite live summary'() {
    const section = sectionMarkup('sec-simulations');
    for (const id of ['sim01', 'sim02', 'sim03', 'info01']) {
      assert.match(section, new RegExp(`<canvas id="${id}-canvas" role="img" aria-label="[^"]{10,}"`));
      assert.match(section, new RegExp(`id="${id}-description" role="status"`));
    }
  },
  'the controls match the limits of the services'() {
    const section = sectionMarkup('sec-simulations');
    assert.match(section, new RegExp(`id="sim01-rod" min="${ROD.min}" max="${ROD.max}" step="${ROD.step}"`));
    assert.match(section, new RegExp(`id="sim03-time" min="0" max="${MAX_HALF_LIVES * STEPS_PER_HALF_LIFE}" step="1"`));
    for (const id of ['sim01-rod', 'sim03-time', 'sim03-percent']) assert.match(section, new RegExp(`<label[^>]*for="${id}"`), id);
    assert.ok(REACTION_CHOICES.length >= 4 && DATING_PRESETS.length === 3);
    for (const id of ['sim01', 'sim02', 'sim03', 'info01']) assert.match(section, new RegExp(`id="${id}-reset"`), id);
  },
  'the adapters use no innerHTML, storage, network, timers, animation loop, randomness or eval'() {
    for (const file of [
      'adapters/ui/chain-explorer-ui.js', 'adapters/ui/reaction-explorer-ui.js', 'adapters/ui/dating-explorer-ui.js',
      'adapters/ui/dose-explorer-ui.js', 'adapters/ui/nuclide-picker.js', 'adapters/canvas/chain-plotter.js',
      'adapters/canvas/reaction-plotter.js', 'adapters/canvas/dose-plotter.js', 'adapters/canvas/decay-curve-plotter.js'
    ]) {
      const code = stripComments(read(join(SRC, file)));
      for (const pattern of NO_SIDE_EFFECTS) assert.doesNotMatch(code, pattern, `${file} must not use ${pattern}`);
    }
  },
  'the plotters only draw: they import nothing from the physics or application layers'() {
    for (const name of ['chain', 'reaction', 'dose', 'decay-curve']) {
      for (const { spec } of parseImports(read(join(SRC, `adapters/canvas/${name}-plotter.js`)))) {
        assert.match(spec, /^\.\/|utils\/|shared\//, `${name}-plotter draws the snapshot it is given (imports ${spec})`);
      }
    }
  }
});
