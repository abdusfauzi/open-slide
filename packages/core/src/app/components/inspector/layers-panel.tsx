import { ArrowDown, ArrowUp, Layers, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { PanelShell } from '@/components/panel/panel-shell';
import { Button } from '@/components/ui/button';
import { jsxComponentRootName } from '@/lib/inspector/fiber';
import { orderedLayerChildren } from '@/lib/inspector/layer-order';
import { isEditableTextContainer } from '@/lib/inspector/pick-target';
import { canTransform, editableTargets, readCanvas } from '@/lib/inspector/visual-dom';
import type { Page } from '@/lib/sdk';
import { useLocale } from '@/lib/use-locale';
import { cn } from '@/lib/utils';
import { type SelectedTarget, useInspector } from './inspector-provider';

type Layer = {
  target: SelectedTarget;
  key: number;
  depth: number;
  label: string;
  canMove: boolean;
  canMoveUp: boolean;
  canMoveDown: boolean;
};

function readLayers(slideId: string, pageIndex: number, pageComponent?: Page): Layer[] {
  const canvas = readCanvas();
  const page = canvas?.root.querySelector<HTMLElement>(`[data-osd-current-page="${pageIndex}"]`);
  if (!canvas || !page) return [];
  const targets = new Map(
    editableTargets(canvas, slideId, page).map((target, key) => [target.anchor, { target, key }]),
  );
  const branches = new Set<HTMLElement>();
  for (const anchor of targets.keys()) {
    for (let node: HTMLElement | null = anchor; node && node !== page; node = node.parentElement) {
      if (branches.has(node)) break;
      branches.add(node);
    }
  }

  const layers: Layer[] = [];
  const visit = (parent: HTMLElement, depth: number) => {
    const siblings = orderedLayerChildren(parent).reverse();
    for (const [index, { node }] of siblings.entries()) {
      if (!branches.has(node)) continue;
      const layer = targets.get(node);
      if (layer) {
        const { target, key } = layer;
        const text = isEditableTextContainer(node)
          ? node.textContent?.trim().replace(/\s+/g, ' ')
          : '';
        layers.push({
          target,
          key,
          depth,
          label:
            node.getAttribute('aria-label') ||
            node.getAttribute('alt') ||
            text ||
            node.id ||
            jsxComponentRootName(node, pageComponent) ||
            node.localName,
          canMove: canTransform(target, canvas),
          canMoveUp: index > 0,
          canMoveDown: index < siblings.length - 1,
        });
      }
      visit(node, depth + Number(Boolean(layer)));
    }
  };
  visit(page, 0);
  return layers;
}

export function LayersPanel({
  onClose,
  pageComponent,
}: {
  onClose: () => void;
  pageComponent?: Page;
}) {
  const t = useLocale().inspector;
  const {
    slideId,
    pageIndex,
    selection,
    setSelected,
    stopInlineEdit,
    committing,
    inlineEdit,
    visual,
  } = useInspector();
  const [snapshot, setSnapshot] = useState<{
    slideId: string;
    pageIndex: number;
    layers: Layer[];
  } | null>(null);

  useEffect(() => {
    function read() {
      setSnapshot({ slideId, pageIndex, layers: readLayers(slideId, pageIndex, pageComponent) });
    }
    read();
    let frame = 0;
    const observer = new MutationObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(read);
    });
    const root = document.querySelector('[data-inspector-root]');
    if (root)
      observer.observe(root, {
        childList: true,
        subtree: true,
        characterData: true,
        attributes: true,
        attributeFilter: [
          'style',
          'class',
          'id',
          'aria-label',
          'aria-hidden',
          'alt',
          'hidden',
          'data-slide-loc',
          'data-osd-current-page',
          'data-osd-step',
        ],
      });
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [slideId, pageIndex, pageComponent]);

  const layers =
    snapshot?.slideId === slideId && snapshot.pageIndex === pageIndex ? snapshot.layers : [];
  const selected =
    selection.length === 1
      ? layers.find(({ target }) => target.anchor === selection[0].anchor)
      : undefined;
  const canMove = selected?.canMove && !committing && !inlineEdit;

  return (
    <PanelShell
      uiAttr="layers"
      header={
        <>
          <div className="flex items-center gap-2">
            <Layers aria-hidden className="size-3.5 text-muted-foreground" />
            <span className="font-heading text-[12px] font-semibold tracking-tight">
              {t.layersTitle}
            </span>
          </div>
          <Button variant="ghost" size="icon-sm" onClick={onClose} aria-label={t.closeLayersPanel}>
            <X />
          </Button>
        </>
      }
    >
      <div className="space-y-1 pb-2">
        <div className="flex items-center justify-between gap-2 px-2">
          <p className="text-[11px] text-muted-foreground">{t.layersOrder}</p>
          <div className="flex">
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={t.bringForward}
              title={t.bringForward}
              disabled={!canMove || !selected?.canMoveUp}
              onClick={() => visual.arrange('forward')}
            >
              <ArrowUp aria-hidden />
            </Button>
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={t.sendBackward}
              title={t.sendBackward}
              disabled={!canMove || !selected?.canMoveDown}
              onClick={() => visual.arrange('backward')}
            >
              <ArrowDown aria-hidden />
            </Button>
          </div>
        </div>
        {layers.length === 0 ? (
          <p className="px-2 text-xs text-muted-foreground">{t.layersEmpty}</p>
        ) : (
          <ul className="space-y-0.5 px-1">
            {layers.map(({ target, label, depth, key }) => {
              const active = selection.some(({ anchor }) => anchor === target.anchor);
              return (
                <li key={`${target.line}:${target.column}:${key}`}>
                  <Button
                    variant="ghost"
                    size="xs"
                    data-layer-row
                    aria-pressed={active}
                    title={label}
                    className={cn(
                      'w-full justify-start',
                      active && 'bg-accent text-accent-foreground',
                    )}
                    style={{ paddingInlineStart: 8 + Math.min(depth, 8) * 12 }}
                    onClick={() => {
                      if (!target.anchor.isConnected) return;
                      stopInlineEdit();
                      setSelected(target);
                    }}
                  >
                    <span className="truncate">{label}</span>
                  </Button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </PanelShell>
  );
}
