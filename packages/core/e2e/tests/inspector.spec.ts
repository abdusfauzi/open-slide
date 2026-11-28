import { expect, test } from '@playwright/test';
import {
  deleteSlide,
  duplicateSlide,
  editorCanvas,
  openSlide,
  readSlideSource,
} from './helpers.ts';

test.describe('inspector editing', () => {
  const createdSlides: string[] = [];

  test.afterEach(async ({ page, request }) => {
    await page.close();
    for (const id of createdSlides.splice(0)) {
      await deleteSlide(request, id);
    }
  });

  async function openEditable(
    page: import('@playwright/test').Page,
    request: import('@playwright/test').APIRequestContext,
    slideId: string,
  ) {
    createdSlides.push(slideId);
    await duplicateSlide(request, 'edit-target', slideId);
    await openSlide(page, slideId);
    await expect(page.locator('[data-inspector-ready]')).toBeVisible();
  }

  test('selecting text opens its formatting controls with optional content editing', async ({
    page,
    request,
  }) => {
    await openEditable(page, request, 'insp-select');
    await editorCanvas(page).getByText('Editable headline').click();

    const panel = page.locator('aside[data-inspector-ui]');
    await expect(panel).toBeVisible();
    await expect(panel.getByRole('tab', { name: 'Text', exact: true })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    await expect(panel.getByPlaceholder('Element text')).toHaveValue('Editable headline');
  });

  test('layers lists frontmost siblings first and updates after reordering', async ({
    page,
    request,
  }) => {
    await openEditable(page, request, 'insp-layers');
    const toggle = page.getByRole('button', { name: 'Layers', exact: true });
    const format = page.getByRole('button', { name: 'Format', exact: true });
    const panel = page.locator('[data-layers-panel]');
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-pressed', 'true');
    await expect(format).toHaveAttribute('aria-pressed', 'false');
    await expect(panel).toBeVisible();
    await editorCanvas(page).getByText('Editable headline').click();

    const headline = panel.getByRole('button', { name: 'Editable headline', exact: true });
    const body = panel.getByRole('button', { name: 'Editable body copy', exact: true });
    const rows = panel.getByRole('button', { name: /^Editable (headline|body copy)$/ });
    await expect(rows).toHaveText(['Editable body copy', 'Editable headline']);
    await expect(headline).toHaveAttribute('aria-pressed', 'true');

    await panel.getByRole('button', { name: 'Bring forward', exact: true }).click();
    await expect(rows).toHaveText(['Editable headline', 'Editable body copy']);

    await body.click();
    await expect(body).toHaveAttribute('aria-pressed', 'true');
    await page.getByRole('button', { name: 'Discard' }).click();
    await expect(rows).toHaveText(['Editable body copy', 'Editable headline']);

    await format.click();
    await expect(panel).toBeHidden();
    await expect(toggle).toHaveAttribute('aria-pressed', 'false');
    await expect(page.getByPlaceholder('Element text')).toHaveValue('Editable body copy');
    await expect(
      page.locator('aside[data-inspector-ui]').getByText('Layers', { exact: true }),
    ).toHaveCount(0);
  });

  test('a div selected in Layers moves with focused arrow keys and canvas dragging', async ({
    page,
    request,
  }) => {
    await openEditable(page, request, 'insp-move-layer');
    await page.getByRole('button', { name: 'Layers', exact: true }).click();
    const row = page
      .locator('[data-layers-panel]')
      .getByRole('button', { name: 'div', exact: true });
    await row.click();
    await expect(row).toBeFocused();

    const headline = editorCanvas(page).getByText('Editable headline', { exact: true });
    const wrapper = headline.locator('..');
    await page.keyboard.press('Shift+ArrowRight');
    await expect(wrapper).toHaveCSS('translate', '10px');

    const box = await headline.boundingBox();
    if (!box) throw new Error('Missing headline bounds');
    await wrapper.evaluate((element) => {
      const cover = document.createElement('div');
      cover.style.cssText = 'position:absolute;inset:0;z-index:10';
      cover.dataset.testid = 'layer-cover';
      element.after(cover);
    });
    expect(
      await page.evaluate(
        ({ x, y }) => document.elementFromPoint(x, y)?.getAttribute('data-testid'),
        {
          x: box.x + 40,
          y: box.y + box.height / 2,
        },
      ),
    ).toBe('layer-cover');
    await page.mouse.move(box.x + 40, box.y + box.height / 2);
    await page.mouse.down();
    await page.keyboard.down('Alt');
    await page.mouse.move(box.x + 80, box.y + box.height / 2, { steps: 8 });
    await page.mouse.up();
    await page.keyboard.up('Alt');

    await expect(wrapper).not.toHaveCSS('translate', '10px');
    await expect(headline).toHaveCSS('translate', 'none');
    await expect(row).toHaveAttribute('aria-pressed', 'true');
  });

  test('saving a text edit rewrites the slide source on disk', async ({ page, request }) => {
    await openEditable(page, request, 'insp-save');
    await editorCanvas(page).getByText('Editable headline').click();

    await page
      .locator('aside[data-inspector-ui]')
      .getByPlaceholder('Element text')
      .fill('Edited via inspector');
    await expect(editorCanvas(page).getByText('Edited via inspector')).toBeVisible();
    await expect(page.getByText('1 unsaved change')).toBeVisible();

    const saved = page.waitForResponse(
      (res) => res.url().includes('/__edit') && res.request().method() === 'POST',
    );
    await page.getByRole('button', { name: 'Save' }).click();
    expect((await saved).status()).toBe(200);
    await expect.poll(() => readSlideSource('insp-save')).toContain('Edited via inspector');
  });

  test('discard reverts the edit without touching the file', async ({ page, request }) => {
    await openEditable(page, request, 'insp-discard');
    await editorCanvas(page).getByText('Editable headline').click();

    await page
      .locator('aside[data-inspector-ui]')
      .getByPlaceholder('Element text')
      .fill('Discarded text');
    await expect(editorCanvas(page).getByText('Discarded text')).toBeVisible();

    await page.getByRole('button', { name: 'Discard' }).click();
    await expect(editorCanvas(page).getByText('Editable headline')).toBeVisible();
    expect(await readSlideSource('insp-discard')).not.toContain('Discarded text');
  });

  test('switching to preview commits pending edits', async ({ page, request }) => {
    await openEditable(page, request, 'insp-commit');
    await editorCanvas(page).getByText('Editable body copy').click();

    await page
      .locator('aside[data-inspector-ui]')
      .getByPlaceholder('Element text')
      .fill('Committed body copy');

    const saved = page.waitForResponse(
      (res) => res.url().includes('/__edit') && res.request().method() === 'POST',
    );
    await page.getByRole('button', { name: 'Preview', exact: true }).click();
    expect((await saved).status()).toBe(200);
    await expect.poll(() => readSlideSource('insp-commit')).toContain('Committed body copy');
  });

  test('style toggles restyle the element live and save to disk', async ({ page, request }) => {
    await openEditable(page, request, 'insp-style');
    const headline = editorCanvas(page).getByText('Editable headline');
    await headline.click();

    const panel = page.locator('aside[data-inspector-ui]');
    const bold = panel.getByRole('button', { name: 'Bold' });
    const italic = panel.getByRole('button', { name: 'Italic' });
    await bold.click();
    await italic.click();
    await panel.getByRole('button', { name: 'center', exact: true }).click();
    await expect(bold).toHaveAttribute('aria-pressed', 'true');
    await expect(italic).toHaveAttribute('aria-pressed', 'true');
    await expect(headline).toHaveCSS('font-weight', '700');
    await expect(headline).toHaveCSS('font-style', 'italic');
    await expect(headline).toHaveCSS('text-align', 'center');

    const saved = page.waitForResponse(
      (res) => res.url().includes('/__edit') && res.request().method() === 'POST',
    );
    await page.getByRole('button', { name: 'Save' }).click();
    expect((await saved).status()).toBe(200);
    await expect.poll(() => readSlideSource('insp-style')).toContain('textAlign');
    const src = await readSlideSource('insp-style');
    expect(src).toContain('fontWeight');
    expect(src).toContain('fontStyle');
  });

  test('undo and redo step through an inspector edit', async ({ page, request }) => {
    await openEditable(page, request, 'insp-undo');
    await editorCanvas(page).getByText('Editable headline').click();
    await page.locator('aside[data-inspector-ui]').getByPlaceholder('Element text').fill('Undo me');
    await expect(editorCanvas(page).getByText('Undo me')).toBeVisible();

    await page.getByRole('button', { name: 'Undo' }).click();
    await expect(editorCanvas(page).getByText('Editable headline')).toBeVisible();

    await page.getByRole('button', { name: 'Redo' }).click();
    await expect(editorCanvas(page).getByText('Undo me')).toBeVisible();
  });

  test('the i shortcut toggles Format without leaving edit mode', async ({ page, request }) => {
    await openEditable(page, request, 'insp-key');
    const panel = page.locator('aside[data-inspector-ui]');
    await expect(panel).toBeVisible();
    await page.keyboard.press('i');
    await expect(panel).toHaveCount(0);
    await editorCanvas(page).getByText('Editable headline').click();
    await expect(page.locator('[data-selection-frame]')).toHaveCount(1);
    await page.keyboard.press('i');
    await expect(panel).toBeVisible();
    await expect(panel.getByRole('tab', { name: 'Text', exact: true })).toHaveAttribute(
      'aria-selected',
      'true',
    );
  });
});
