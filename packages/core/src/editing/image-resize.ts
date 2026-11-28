import * as t from '@babel/types';
import type { ImageResizeOverride, ImageResizeTarget } from '../app/lib/image-resize-overrides.tsx';
import { parseSource } from './babel-walk.ts';
import type { EditOp, Splice } from './edit-ops.ts';

const geometry = new Set([
  'width',
  'height',
  'minWidth',
  'minHeight',
  'maxWidth',
  'maxHeight',
  'flexShrink',
  'flexGrow',
  'flexBasis',
  'translate',
  'rotate',
]);

export function planImageResize(
  source: string,
  target: ImageResizeTarget,
  ops: EditOp[],
): Splice | null {
  if (
    !Number.isSafeInteger(target?.page) ||
    target.page < 0 ||
    !Array.isArray(target.path) ||
    !target.path.length ||
    !target.path.every((index) => Number.isSafeInteger(index) && index >= 0) ||
    !['img', 'figure', 'div'].includes(target.tag) ||
    !ops.every(
      (op) =>
        op.kind === 'set-style' &&
        geometry.has(op.key) &&
        (typeof op.value === 'string' || op.value === null),
    )
  )
    return null;

  const data = readOverrides(source);
  if (!data) return null;
  const { literal, overrides } = data;
  const existing = overrides.find(
    (item) =>
      item.page === target.page &&
      item.tag === target.tag &&
      item.path.length === target.path.length &&
      item.path.every((index, i) => index === target.path[i]),
  );
  const style = existing?.style ?? {};
  for (const op of ops) {
    if (op.kind !== 'set-style') continue;
    if (op.value === null) delete style[op.key];
    else style[op.key] = op.value;
  }
  if (!existing) overrides.push({ page: target.page, path: target.path, tag: target.tag, style });
  return writeOverrides(source, literal, overrides);
}

export function remapImageResizePages(source: string, remap: (page: number) => number[]): string {
  if (!source.includes('imageResizeOverrides')) return source;
  const data = readOverrides(source);
  if (!data?.literal) return source;
  const overrides = data.overrides.flatMap((edit) =>
    remap(edit.page).map((page) => ({ ...edit, page })),
  );
  const { from, to, text } = writeOverrides(source, data.literal, overrides);
  return source.slice(0, from) + text + source.slice(to);
}

function readOverrides(source: string) {
  const ast = parseSource(source);
  if (!ast) return null;
  const exported = ast.program.body
    .flatMap((node) =>
      t.isExportNamedDeclaration(node) && t.isVariableDeclaration(node.declaration)
        ? node.declaration.declarations
        : [],
    )
    .find((node) => t.isIdentifier(node.id, { name: 'imageResizeOverrides' }));
  const literal = exported?.init;
  if (exported && !t.isStringLiteral(literal)) return null;
  let overrides: ImageResizeOverride[];
  try {
    overrides = t.isStringLiteral(literal) ? JSON.parse(literal.value) : [];
  } catch {
    return null;
  }
  if (!Array.isArray(overrides)) return null;
  return { literal, overrides };
}

function writeOverrides(
  source: string,
  literal: t.Expression | null | undefined,
  overrides: ImageResizeOverride[],
): Splice {
  const serialized = JSON.stringify(JSON.stringify(overrides));
  if (literal?.start != null && literal.end != null) {
    return { from: literal.start, to: literal.end, text: serialized };
  }
  return {
    from: source.length,
    to: source.length,
    text: `\nexport const imageResizeOverrides = ${serialized};\n`,
  };
}
