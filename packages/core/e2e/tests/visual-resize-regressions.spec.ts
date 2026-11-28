import { writeFile } from 'node:fs/promises';
import { type APIRequestContext, expect, type Locator, type Page, test } from '@playwright/test';
import {
  deleteSlide,
  duplicateSlide,
  editorCanvas,
  openSlide,
  slideSourcePath,
} from './helpers.ts';

async function geometry(element: Locator) {
  return element.evaluate((node) => {
    const canvas = node.closest<HTMLElement>('[data-osd-canvas]');
    if (!canvas) throw new Error('Resize target is outside the canvas');
    const origin = canvas.getBoundingClientRect();
    const bounds = node.getBoundingClientRect();
    const scale = origin.width / canvas.offsetWidth;
    const style = getComputedStyle(node);
    return {
      x: (bounds.x - origin.x) / scale,
      y: (bounds.y - origin.y) / scale,
      width: bounds.width / scale,
      height: bounds.height / scale,
      localWidth: Number.parseFloat(style.width),
      localHeight: Number.parseFloat(style.height),
      scale,
    };
  });
}

test.describe('rotated resizing regressions', () => {
  const createdSlides: string[] = [];

  test.afterEach(async ({ page, request }) => {
    await page.close();
    for (const id of createdSlides.splice(0)) await deleteSlide(request, id);
  });

  async function openResizeTarget(
    page: Page,
    request: APIRequestContext,
    slideId: string,
    rotation: number,
  ) {
    createdSlides.push(slideId);
    await duplicateSlide(request, 'edit-target', slideId);
    await writeFile(
      slideSourcePath(slideId),
      `import type { Page, SlideMeta } from '@open-slide/core';
export const meta: SlideMeta = { title: 'Rotated resizing', createdAt: '2026-01-01T00:00:00.000Z' };
const Only: Page = () => (
  <div style={{ width: '100%', height: '100%', position: 'relative', background: '#14213d' }}>
    <div style={{ position: 'absolute', left: 500, top: 300, width: 200, height: 100, rotate: '${rotation}deg', background: '#2a9d8f', color: 'white', fontSize: 24 }}>Resize block</div>
  </div>
);
export default [Only] satisfies Page[];
`,
    );
    await openSlide(page, slideId);
    await page.waitForLoadState('networkidle');
    await expect(page.locator('[data-inspector-ready]')).toBeVisible();
    const block = editorCanvas(page).getByText('Resize block', { exact: true });
    await block.click();
    await page
      .locator('aside[data-inspector-ui]')
      .getByRole('tab', { name: 'Arrange', exact: true })
      .click();
    return block;
  }

  test('a west resize near 45 degrees stays bounded and keeps the opposite edge fixed', async ({
    page,
    request,
  }) => {
    const block = await openResizeTarget(page, request, 'resize-near-diagonal', 44);
    const before = await geometry(block);
    const handle = page.locator('[data-resize-handle="w"]');
    await handle.click({ trial: true });
    const bounds = await handle.boundingBox();
    if (!bounds) throw new Error('Resize handle has no bounding box');
    const start = { x: bounds.x + bounds.width / 2, y: bounds.y + bounds.height / 2 };
    await page.mouse.move(start.x, start.y);
    await page.mouse.down();
    await page.mouse.move(start.x - 50 * before.scale, start.y, { steps: 8 });
    await page.mouse.up();

    await expect.poll(async () => (await geometry(block)).width).toBeGreaterThan(before.width + 15);
    const after = await geometry(block);
    expect(after.width).toBeLessThan(before.width + 40);
    expect(after.localWidth / after.localHeight).toBeCloseTo(2, 2);
    expect(Math.abs(after.x + after.width - before.x - before.width)).toBeLessThan(1.5);
    expect(Math.abs(after.y + after.height / 2 - before.y - before.height / 2)).toBeLessThan(1.5);

    await page.getByRole('button', { name: 'Undo', exact: true }).click();
    await expect.poll(async () => (await geometry(block)).width).toBeCloseTo(before.width, 0);
    await expect.poll(async () => (await geometry(block)).localHeight).toBeCloseTo(100, 0);
  });

  for (const rotation of [0, 45]) {
    test(`the width field resizes a ${rotation}-degree element without runaway dimensions`, async ({
      page,
      request,
    }) => {
      const block = await openResizeTarget(page, request, `resize-field-${rotation}`, rotation);
      const before = await geometry(block);
      const width = page.locator('aside[data-inspector-ui]').getByLabel('Width', { exact: true });
      await width.fill(String(before.width + 50));
      await width.press('Enter');

      const expectedWidth = before.width + (rotation === 0 ? 50 : 25);
      await expect.poll(async () => (await geometry(block)).width).toBeCloseTo(expectedWidth, 0);
      const after = await geometry(block);
      expect(Math.abs(after.x - before.x)).toBeLessThan(1.5);
      expect(Math.abs(after.y - before.y)).toBeLessThan(1.5);
      if (rotation === 0) expect(after.height).toBeCloseTo(100, 0);
      else expect(after.localWidth / after.localHeight).toBeCloseTo(2, 2);
    });
  }
});

test('resizing an image also resizes its dedicated figure and div', async ({ page, request }) => {
  const slideId = 'resize-wrapped-image';
  await duplicateSlide(request, 'edit-target', slideId);
  try {
    await writeFile(
      slideSourcePath(slideId),
      `import type { Page, SlideMeta } from '@open-slide/core';
export const meta: SlideMeta = { title: 'Wrapped image', createdAt: '2026-01-01T00:00:00.000Z' };
const Only: Page = () => (
  <div data-testid="layout" style={{ width: '100%', height: '100%', position: 'relative' }}>
    <div data-testid="image-wrap" style={{ position: 'absolute', left: 500, top: 300, width: 260, height: 160, display: 'grid', placeItems: 'center' }}>
      <figure style={{ width: 220, height: 120, margin: 0, padding: 10 }}>
        <img alt="Wrapped image" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='100'%3E%3Crect width='200' height='100' fill='red'/%3E%3C/svg%3E" style={{ display: 'block', width: 200, height: 100 }} />
      </figure>
    </div>
    <p>Independent text</p>
  </div>
);
export default [Only] satisfies Page[];
`,
    );
    await openSlide(page, slideId);
    const canvas = editorCanvas(page);
    const image = canvas.getByRole('img', { name: 'Wrapped image' });
    const figure = canvas.locator('figure');
    const wrapper = canvas.getByTestId('image-wrap');
    const layout = canvas.getByTestId('layout');
    await image.click();
    await page.getByRole('tab', { name: 'Arrange', exact: true }).click();
    const width = page.getByLabel('Width', { exact: true });
    const initial = await Promise.all([image, figure, wrapper, layout].map(geometry));

    await width.fill('250');
    await width.press('Enter');
    await expect.poll(async () => (await geometry(image)).width).toBeCloseTo(250, 0);
    await expect
      .poll(async () => (await geometry(figure)).width)
      .toBeCloseTo(initial[1].width + 50, 0);
    await expect
      .poll(async () => (await geometry(wrapper)).width)
      .toBeCloseTo(initial[2].width + 50, 0);
    expect((await geometry(layout)).width).toBeCloseTo(initial[3].width, 0);

    const handle = page.locator('[data-resize-handle="se"]');
    await handle.click({ trial: true });
    const bounds = await handle.boundingBox();
    if (!bounds) throw new Error('Resize handle has no bounding box');
    const x = bounds.x + bounds.width / 2;
    const y = bounds.y + bounds.height / 2;
    const { scale } = await geometry(image);
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x, y + 40 * scale, { steps: 8 });
    await page.mouse.up();
    for (const [index, element] of [image, figure, wrapper].entries()) {
      await expect
        .poll(async () => (await geometry(element)).height)
        .toBeCloseTo(initial[index].height + 40, 0);
    }

    await page.getByRole('button', { name: 'Undo', exact: true }).click();
    for (const [index, element] of [image, figure, wrapper].entries()) {
      await expect
        .poll(async () => (await geometry(element)).height)
        .toBeCloseTo(initial[index].height, 0);
    }
    const saved = page.waitForResponse(
      (response) => response.url().includes('/__edit') && response.request().method() === 'POST',
    );
    await page.getByRole('button', { name: 'Save', exact: true }).click();
    expect((await saved).ok()).toBe(true);
    await openSlide(page, slideId);
    for (const [index, element] of [image, figure, wrapper].entries()) {
      await expect(element).toHaveCSS('width', `${initial[index].localWidth + 50}px`);
    }
  } finally {
    await page.close();
    await deleteSlide(request, slideId);
  }
});

test('shared images resize independently across instances and pages', async ({ page, request }) => {
  const slideId = 'resize-shared-images';
  await duplicateSlide(request, 'edit-target', slideId);
  try {
    await writeFile(
      slideSourcePath(slideId),
      `import type { Page, SlideMeta } from '@open-slide/core';
export const meta: SlideMeta = { title: 'Shared images', createdAt: '2026-01-01T00:00:00.000Z' };
function Picture({ name }: { name: string }) {
  return <figure style={{ width: 220, height: 120, margin: 0 }}>
    <img alt={name} src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='100'%3E%3Crect width='200' height='100' fill='red'/%3E%3C/svg%3E" style={{ display: 'block', width: 200, height: 100 }} />
  </figure>;
}
const First: Page = () => <div style={{ display: 'flex', gap: 100, padding: 100 }}>
  {['First image', 'Second image'].map((name) => <Picture key={name} name={name} />)}
</div>;
const Second: Page = () => <div style={{ padding: 100 }}><Picture name="Other slide image" /></div>;
export default [First, Second] satisfies Page[];
`,
    );
    await openSlide(page, slideId);
    const canvas = editorCanvas(page);
    const first = canvas.getByRole('img', { name: 'First image' });
    const second = canvas.getByRole('img', { name: 'Second image' });
    const other = canvas.getByRole('img', { name: 'Other slide image' });
    const resize = async (image: Locator, value: string) => {
      await image.click();
      const arrange = page.getByRole('tab', { name: 'Arrange', exact: true });
      await arrange.click();
      const width = page.getByLabel('Width', { exact: true });
      await width.fill(value);
      await width.press('Enter');
    };
    await page.getByRole('button', { name: 'Layers', exact: true }).click();
    const layers = page.locator('[data-layers-panel]');
    await expect(layers.getByRole('button', { name: 'Picture', exact: true })).toHaveCount(2);
    await expect(layers.getByRole('button', { name: 'First image', exact: true })).toBeVisible();
    await page.getByRole('button', { name: 'Format', exact: true }).click();
    await resize(first, '250');
    await expect(first).toHaveCSS('width', '250px');
    await expect(second).toHaveCSS('width', '200px');
    await second.click();
    const handle = page.locator('[data-resize-handle="e"]');
    await handle.click({ trial: true });
    const handleBox = await handle.boundingBox();
    if (!handleBox) throw new Error('Resize handle has no bounding box');
    const { scale } = await geometry(second);
    const x = handleBox.x + handleBox.width / 2;
    const y = handleBox.y + handleBox.height / 2;
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x + 75 * scale, y, { steps: 8 });
    await page.mouse.up();
    await expect(first).toHaveCSS('width', '250px');
    await expect(second).toHaveCSS('width', '275px');

    await page.getByRole('button', { name: 'Undo', exact: true }).click();
    await expect(first).toHaveCSS('width', '250px');
    await expect(second).toHaveCSS('width', '200px');
    await page.getByRole('button', { name: 'Redo', exact: true }).click();
    await expect(second).toHaveCSS('width', '275px');

    const saved = page.waitForResponse(
      (response) =>
        response.url().includes('/__edit/batch') && response.request().method() === 'POST',
    );
    await page.getByRole('button', { name: 'Save', exact: true }).click();
    expect((await saved).ok()).toBe(true);
    await openSlide(page, slideId);
    await expect(first).toHaveCSS('width', '250px');
    await expect(second).toHaveCSS('width', '275px');
    await expect(first.locator('..')).toHaveCSS('width', '270px');
    await expect(second.locator('..')).toHaveCSS('width', '295px');
    await page.keyboard.press('ArrowRight');
    await expect(other).toHaveCSS('width', '200px');
    await expect(other.locator('..')).toHaveCSS('width', '220px');

    const reordered = await request.put(`/__slides/${slideId}/reorder`, {
      data: { order: [1, 0] },
    });
    expect(reordered.ok()).toBe(true);
    await openSlide(page, slideId);
    await expect(other).toHaveCSS('width', '200px');
    await page.keyboard.press('ArrowRight');
    await expect(first).toHaveCSS('width', '250px');
    await expect(second).toHaveCSS('width', '275px');
  } finally {
    await page.close();
    await deleteSlide(request, slideId);
  }
});
