import { beforeEach, describe, test } from '@e2e-dev/web';
import { expect } from 'e2e';

/**
 * Unit 20.3–20.4 Nuclear reactions and radiation — smoke E2E.
 * Covers navigation, PART A–E content, rendered worked examples, the four home cards, the way into
 * Practice and Exam (their behaviour is covered by practice-assessment.e2e.ts; Simulations by
 * simulations.e2e.ts), and the mobile menu. Locators use unique ids.
 */
describe('Unit 20.3–20.4 Portal — smoke', () => {
  beforeEach(async ({ app }) => {
    await app.open('/');
  });

  test('home shows the 20.3–20.4 identity and four available cards (learn, simulations, practice, exam)', async ({ browser }) => {
    await expect(browser.locator('#sec-home')).toBeVisible();
    await expect(browser.locator('#sec-home')).toContainText('20.3–20.4 พลังงานนิวเคลียร์');
    await expect(browser.locator('#sec-home')).toContainText('ฟิชชัน');
    await expect(browser.locator('#sec-home')).toContainText('เมื่อนิวเคลียสถูกกระตุ้นจะเกิดอะไรขึ้น');

    await expect(browser.locator('[data-nav-card]')).toHaveCount(4);
    await expect(browser.locator('[data-nav-card][data-availability="available"]')).toHaveCount(4);
    await expect(browser.locator('[data-nav-card][data-availability="unavailable"]')).toHaveCount(0);
    await expect(browser.locator('[data-nav-card="practice"]')).toContainText('20 ข้อ');
    await expect(browser.locator('[data-nav-card="exam"]')).toContainText('15 นาที');
    await expect(browser.locator('#sec-home')).not.toContainText('เร็ว ๆ นี้');

    // Only the home section is shown until another one is chosen.
    await expect(browser.locator('#sec-learn')).toBeHidden();
    await expect(browser.locator('#sec-exam')).toBeHidden();
  });

  test('learn section: PART A–E tabs switch, keep ARIA state in sync, and show their content', async ({ browser }) => {
    await browser.locator('[data-nav-card="learn"]').click();
    await expect(browser.locator('#sec-learn')).toBeVisible();
    const content: Record<string, string> = {
      a: 'การค้นพบฟิชชัน', b: 'ส่วนประกอบหลักของโรงไฟฟ้านิวเคลียร์', c: 'เทียบฟิชชันกับฟิวชัน', d: 'หาอายุจากคาร์บอน-14', e: 'คำถามตรวจสอบความเข้าใจ 20.4'
    };
    await expect(browser.locator('#btn-tab-part-a')).toHaveAttribute('aria-selected', 'true');
    let previous = '';
    for (const [part, text] of Object.entries(content)) {
      await browser.locator(`#btn-tab-part-${part}`).click();
      await expect(browser.locator(`#learn-tab-part-${part}`)).toBeVisible();
      await expect(browser.locator(`#learn-tab-part-${part}`)).toContainText(text);
      await expect(browser.locator(`#btn-tab-part-${part}`)).toHaveAttribute('aria-selected', 'true');
      if (previous) {
        await expect(browser.locator(`#learn-tab-part-${previous}`)).toBeHidden();
        await expect(browser.locator(`#btn-tab-part-${previous}`)).toHaveAttribute('aria-selected', 'false');
      }
      previous = part;
    }
  });

  test('worked examples are rendered from the physics domain with the checked answers', async ({ browser }) => {
    await browser.locator('[data-nav-card="learn"]').click();
    const answers: Record<string, Record<string, string[]>> = {
      a: { 'fission-u235': ['ตัวอย่าง 20.10', '173.28'] },
      c: { 'fusion-dt': ['ตัวอย่าง 20.11', '17.59'] },
      d: { 'c14-bone': ['4200'], 'c14-ship': ['1717'], 'c14-wood': ['17190'] }
    };
    for (const [part, examples] of Object.entries(answers)) {
      await browser.locator(`#btn-tab-part-${part}`).click();
      for (const [id, texts] of Object.entries(examples)) {
        await expect(browser.locator(`[data-worked-example="${id}"]`)).toBeVisible();
        for (const text of texts) await expect(browser.locator(`[data-worked-example="${id}"]`)).toContainText(text);
      }
    }
  });

  test('every formula of PART A–E is typeset by the offline KaTeX without errors', async ({ browser }) => {
    await browser.locator('[data-nav-card="learn"]').click();
    for (const part of ['a', 'b', 'c', 'd', 'e']) {
      await browser.locator(`#btn-tab-part-${part}`).click();
      const math = await browser.evaluate((id: string) => {
        const root = document.getElementById(id)!;
        return {
          katex: root.querySelectorAll('.katex').length,
          errors: root.querySelectorAll('.katex-error').length,
          rawDelimiters: /\\\(|\\\[/.test(root.textContent ?? '')
        };
      }, `learn-tab-part-${part}`);
      // PART B is mostly prose and PART E has no formulas; the others are formula-heavy.
      if (['a', 'c', 'd'].includes(part)) expect(math.katex).toBeGreaterThan(5);
      expect(math.errors).toBe(0);
      expect(math.rawDelimiters).toBe(false);
    }
  });

  test('the check questions of PART E open to show the suggested answers', async ({ browser }) => {
    await browser.locator('[data-nav-card="learn"]').click();
    await browser.locator('#btn-tab-part-e').click();
    const isOpen = () => browser.evaluate(() => document.querySelector<HTMLDetailsElement>('#learn-tab-part-e ol li details')!.open);
    expect(await isOpen()).toBe(false);
    await browser.locator('#learn-tab-part-e ol li details summary').first().click();
    expect(await isOpen()).toBe(true);
    await expect(browser.locator('#learn-tab-part-e ol li details').first()).toContainText('โคบอลต์-60 รักษามะเร็ง');
  });

  test('the lesson opens the simulations: SIM02 from PART A, SIM01 from PART B, SIM03 from PART D, INFO01 from PART E', async ({ browser }) => {
    for (const [part, link] of [['a', 'sim02'], ['b', 'sim01'], ['d', 'sim03'], ['e', 'info01']]) {
      await browser.locator('#btn-header-home').click();
      await browser.locator('[data-nav-card="learn"]').click();
      await browser.locator(`#btn-tab-part-${part}`).click();
      await expect(browser.locator(`#learn-tab-part-${part} [data-link="${link}"]`)).toContainText(link.toUpperCase());
      await browser.locator(`#learn-tab-part-${part} [data-link="${link}"] button`).click();
      await expect(browser.locator('#sec-simulations')).toBeVisible();
      await expect(browser.locator(`#${link}-canvas`)).toBeVisible();
      expect(await browser.evaluate(() => document.activeElement?.id)).toBe(`${link}-title`);
    }
  });

  test('Practice and Exam open their pages (no "coming soon") and offer a way back home', async ({ browser }) => {
    for (const id of ['practice', 'exam']) {
      await browser.locator('#btn-header-home').click();
      await expect(browser.locator('#sec-home')).toBeVisible();
      await browser.locator(`[data-nav-card="${id}"]`).click();
      await expect(browser.locator(`#sec-${id}`)).toBeVisible();
      await expect(browser.locator(`#sec-${id}`)).toHaveAttribute('data-availability', 'available');
      await expect(browser.locator(`#sec-${id}`)).not.toContainText('เร็ว ๆ นี้');
      await expect(browser.locator(`#sec-${id} canvas`)).toHaveCount(0);
      await browser.locator(`#sec-${id} button[onclick="showSection('home')"]`).first().click();
      await expect(browser.locator('#sec-home')).toBeVisible();
      await expect(browser.locator(`#sec-${id}`)).toBeHidden();
    }
  });

  test('mobile: the menu toggles, navigates, and the page does not scroll sideways', async ({ app, browser }) => {
    await browser.setViewport({ width: 390, height: 844 });
    await app.open('/');

    await expect(browser.locator('#btn-mobile-menu')).toBeVisible();
    await expect(browser.locator('#mobile-menu')).toBeHidden();
    await browser.locator('#btn-mobile-menu').click();
    await expect(browser.locator('#mobile-menu')).toBeVisible();
    await expect(browser.locator('#btn-mobile-menu')).toHaveAttribute('aria-expanded', 'true');

    await browser.locator('#mobile-menu [data-nav-target="learn"]').click();
    await expect(browser.locator('#sec-learn')).toBeVisible();
    await expect(browser.locator('#mobile-menu')).toBeHidden();

    for (const part of ['a', 'b', 'c', 'd', 'e']) {
      await browser.locator(`#btn-tab-part-${part}`).click();
      await expect(browser.locator(`#learn-tab-part-${part}`)).toBeVisible();
      const overflow = await browser.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth
      );
      expect(overflow).toBeLessThanOrEqual(1);
    }
  });
});
