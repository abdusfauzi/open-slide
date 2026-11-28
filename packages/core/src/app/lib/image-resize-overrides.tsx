import { useLayoutEffect, useRef } from 'react';
import type { Page, SlideModule } from './sdk';

export type ImageResizeTarget = { page: number; path: number[]; tag: string };
export type ImageResizeOverride = ImageResizeTarget & { style: Record<string, string> };

export function imageResizeKey(target: ImageResizeTarget): string {
  return `image:${target.page}:${target.path.join('.')}:${target.tag}`;
}

export function imageResizeElement(root: Element, target: ImageResizeTarget): HTMLElement | null {
  let element: Element | undefined = root;
  for (const index of target.path) element = element?.children[index];
  return element instanceof HTMLElement && element.localName === target.tag ? element : null;
}

const resizedElements = new WeakSet<HTMLElement>();

export function hasImageResizeOverride(element: HTMLElement): boolean {
  return resizedElements.has(element);
}

const wrapped = new WeakMap<SlideModule, SlideModule>();

export function withImageResizeOverrides(
  slide: SlideModule & { imageResizeOverrides?: string },
): SlideModule {
  if (typeof slide.imageResizeOverrides !== 'string' || !Array.isArray(slide.default)) return slide;
  const existing = wrapped.get(slide);
  if (existing) return existing;
  let overrides: ImageResizeOverride[];
  try {
    overrides = JSON.parse(slide.imageResizeOverrides);
  } catch {
    return slide;
  }
  if (!Array.isArray(overrides) || !overrides.length) return slide;
  const pages = slide.default.map((Original, index) => {
    const edits = overrides.filter(({ page }) => page === index);
    if (!edits.length) return Original;
    const Page: Page = () => {
      const marker = useRef<HTMLTemplateElement>(null);
      useLayoutEffect(() => {
        const root = marker.current?.parentElement;
        if (!root) return;
        const applied = new WeakSet<HTMLElement>();
        const apply = () => {
          for (const edit of edits) {
            const element = imageResizeElement(root, edit);
            if (!element || applied.has(element)) continue;
            Object.assign(element.style, edit.style);
            applied.add(element);
            resizedElements.add(element);
          }
        };
        apply();
        const observer = new MutationObserver(apply);
        observer.observe(root, { childList: true, subtree: true });
        return () => observer.disconnect();
      }, []);
      return (
        <>
          <Original />
          <template ref={marker} />
        </>
      );
    };
    Page.transition = Original.transition;
    return Page;
  });
  const next = { ...slide, default: pages };
  wrapped.set(slide, next);
  return next;
}
