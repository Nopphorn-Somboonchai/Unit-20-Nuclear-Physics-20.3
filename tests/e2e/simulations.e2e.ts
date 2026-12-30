import { beforeEach, describe, test } from '@e2e-dev/web';
import { expect } from 'e2e';

/**
 * Unit 20.3–20.4 — SIM01 (chain reaction), SIM02 (reactions and energy), SIM03 (carbon-14 dating)
 * and INFO01 (radiation doses) through the real page, plus their phone layout.
 * Expected numbers are written out here; the formulas behind them are tested in tests/*.test.js.
 */

// `browser` is a framework fixture (typed loosely so the helper stays a few lines).
/* eslint-disable @typescript-eslint/no-explicit-any */

async function text(browser: any, selector: string): Promise<string> {
  return browser.evaluate((sel: string) => document.querySelector(sel)?.textContent?.trim() ?? '', selector);
}

async function setSlider(browser: any, selector: string, value: number) {
  await browser.evaluate(
    ({ selector, value }: { selector: string; value: number }) => {
      const input = document.querySelector(selector) as HTMLInputElement;
      input.value = String(value);
      input.dispatchEvent(new Event('input', { bubbles: true }));
    },
    { selector, value }
  );
}

/** True when something other than a blank canvas has been drawn. */
async function drawn(browser: any, selector: string): Promise<boolean> {
  return browser.evaluate((sel: string) => {
    const canvas = document.querySelector(sel) as HTMLCanvasElement;
    const data = canvas.getContext('2d')!.getImageData(0, 0, canvas.width, canvas.height).data;
    const colours = new Set<string>();
    for (let i = 0; i < data.length; i += 4 * 97) colours.add(`${data[i]},${data[i + 1]},${data[i + 2]},${data[i + 3]}`);
    return colours.size > 2;
  }, selector);
}

describe('Unit 20.3–20.4 — simulations', () => {
  beforeEach(async ({ app, browser }) => {
    await app.open('/');
    await browser.locator('[data-nav-card="simulations"]').click();
    await expect(browser.locator('#sec-simulations')).toBeVisible();
  });

  test('every canvas is drawn', async ({ browser }) => {
    for (const id of ['sim01', 'sim02', 'sim03', 'info01']) {
      await expect(browser.locator(`#${id}-canvas`)).toBeVisible();
      expect(await drawn(browser, `#${id}-canvas`)).toBe(true);
    }
  });

  test('SIM01: ten generations grow to 102,400 neutrons; control rods and the moderator change k', async ({ browser }) => {
    await expect(browser.locator('#sim01 [data-sim01-value="k"]')).toHaveText('2.00');
    await browser.locator('#sim01-step').click();
    await expect(browser.locator('#sim01 [data-sim01-value="neutrons"]')).toContainText('200');
    await browser.locator('#sim01-run').click();
    await expect(browser.locator('#sim01 [data-sim01-value="neutrons"]')).toHaveText('102,400 ตัว');
    expect(await browser.evaluate(() => (document.querySelector('#sim01-step') as HTMLButtonElement).disabled)).toBe(true);

    await setSlider(browser, '#sim01-rod', 50);
    await expect(browser.locator('#sim01 [data-sim01-value="k"]')).toHaveText('1.00');
    await browser.locator('#sim01-reset').click();
    await browser.locator('#sim01-moderator').click();
    await expect(browser.locator('#sim01-moderator')).toHaveAttribute('aria-pressed', 'false');
    await expect(browser.locator('#sim01 [data-sim01-value="k"]')).toHaveText('0.75');
  });

  test('SIM02: every reaction keeps A and Z and shows its equation and energy', async ({ browser }) => {
    await expect(browser.locator('#sim02 [data-sim02-value="energy"]')).toHaveText('173.28 MeV');
    const count: number = await browser.evaluate(() => document.querySelectorAll('#sim02-reactions input').length);
    expect(count).toBeGreaterThan(3);
    for (let i = 0; i < count; i++) {
      const state = await browser.evaluate((index: number) => {
        (document.querySelectorAll('#sim02-reactions input')[index] as HTMLInputElement).click();
        const read = (key: string) => document.querySelector(`#sim02 [data-sim02-value="${key}"]`)!.textContent!.trim();
        return {
          a: read('aSum'), z: read('zSum'), energy: read('energy'),
          math: document.querySelectorAll('#sim02-equation .katex').length,
          errors: document.querySelectorAll('#sim02-equation .katex-error').length
        };
      }, i);
      expect(state.a).toMatch(/^(\d+) → \1$/);
      expect(state.z).toMatch(/^(\d+) → \1$/);
      expect(state.energy).toContain('MeV');
      expect(state.math).toBeGreaterThan(0);
      expect(state.errors).toBe(0);
    }
    await browser.locator('#sim02-reset').click();
    await expect(browser.locator('#sim02 [data-sim02-value="energy"]')).toHaveText('173.28 MeV');
  });

  test('SIM03: a typed percentage, Enter, a bad entry, the slider and a tap on the graph', async ({ browser }) => {
    const age = '#sim03 [data-sim03-value="age"]';
    await expect(browser.locator(age)).toHaveText('5,730 ปี');
    await browser.locator('#sim03-percent').fill('12.5');
    await browser.locator('#sim03-apply').click();
    await expect(browser.locator(age)).toHaveText('17,190 ปี');
    await browser.locator('#sim03-percent').fill('81.25');
    await browser.locator('#sim03-percent').press('Enter');
    await expect(browser.locator(age)).toHaveText('1,717 ปี');

    await browser.locator('#sim03-percent').fill('abc');
    await browser.locator('#sim03-apply').click();
    await expect(browser.locator('#sim03-error')).toContainText('0.1 ถึง 100');
    await expect(browser.locator('#sim03-percent')).toHaveAttribute('aria-invalid', 'true');
    await expect(browser.locator(age)).toHaveText('1,717 ปี');

    await setSlider(browser, '#sim03-time', 0);
    await expect(browser.locator(age)).toHaveText('0 ปี');
    await expect(browser.locator('#sim03-error')).toHaveText('');
    await browser.locator('#sim03-canvas').click();
    expect(await text(browser, age)).not.toBe('0 ปี');
    await browser.locator('#sim03-reset').click();
    await expect(browser.locator(age)).toHaveText('5,730 ปี');
  });

  test('INFO01: choosing a dose compares it with natural background and the public limit', async ({ browser }) => {
    await expect(browser.locator('#info01 [data-info01-value="value"]')).toHaveText('2.2 mSv');
    await browser.evaluate(() => {
      const radios = [...document.querySelectorAll<HTMLInputElement>('#info01-effect input')];
      radios.find((radio) => radio.value === 'd6000')!.click();
    });
    await expect(browser.locator('#info01 [data-info01-value="natural"]')).toHaveText('2,727 เท่า');
    await expect(browser.locator('#info01 [data-info01-value="limit"]')).toHaveText('6,000 เท่า');
    await browser.locator('#info01-reset').click();
    await expect(browser.locator('#info01 [data-info01-value="value"]')).toHaveText('2.2 mSv');
  });
});

describe('Unit 20.3–20.4 — simulations on a phone', () => {
  test('320 px: no sideways page scroll, controls inside the screen, canvases drawn', async ({ app, browser }) => {
    await browser.setViewport({ width: 320, height: 800 });
    await app.open('/');
    await browser.locator('#btn-mobile-menu').click();
    await browser.locator('#mobile-menu [data-nav-target="simulations"]').click();
    await expect(browser.locator('#sec-simulations')).toBeVisible();
    await browser.locator('#sim01-run').click();
    const report = await browser.evaluate(() => {
      const controls = [...document.querySelectorAll<HTMLElement>('#sec-simulations button, #sec-simulations canvas')];
      return {
        overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        outside: controls.filter((el) => {
          const box = el.getBoundingClientRect();
          return box.width > 0 && (box.left < -1 || box.right > window.innerWidth + 1);
        }).length
      };
    });
    expect(report.overflow).toBeLessThanOrEqual(1);
    expect(report.outside).toBe(0);
    for (const id of ['sim01', 'sim02', 'sim03', 'info01']) expect(await drawn(browser, `#${id}-canvas`)).toBe(true);
  });
});
