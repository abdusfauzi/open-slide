function hasOrderedItems(display: string): boolean {
  return display.includes('flex') || display.includes('grid');
}

export function isFlexOrGridItem(node: HTMLElement): boolean {
  return (
    node.parentElement !== null && hasOrderedItems(getComputedStyle(node.parentElement).display)
  );
}

function readStackLevel(style: CSSStyleDeclaration, orderedItem: boolean): number {
  return style.position !== 'static' || orderedItem ? Number.parseInt(style.zIndex, 10) || 0 : 0;
}

export function stackLevel(node: HTMLElement): number {
  return readStackLevel(getComputedStyle(node), isFlexOrGridItem(node));
}

export function orderedLayerChildren(parent: HTMLElement) {
  const orderedItems = hasOrderedItems(getComputedStyle(parent).display);
  return Array.from(parent.children)
    .filter((node): node is HTMLElement => node instanceof HTMLElement)
    .map((node, index) => {
      const style = getComputedStyle(node);
      const orderedItem =
        orderedItems && style.position !== 'absolute' && style.position !== 'fixed';
      return {
        node,
        index,
        level: readStackLevel(style, orderedItem),
        order: orderedItem ? Number(style.order) : 0,
        positioned: Number(
          style.position !== 'static' || style.transform !== 'none' || Number(style.opacity) < 1,
        ),
      };
    })
    .sort(
      (a, b) =>
        a.level - b.level ||
        (a.level === 0 ? a.positioned - b.positioned : 0) ||
        a.order - b.order ||
        a.index - b.index,
    );
}
