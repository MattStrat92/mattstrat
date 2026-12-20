import type { StrategyEdge, StrategyNode } from '../types/strategy';

/**
 * Clean Up auto-layout: arranges connected sticky/source nodes into
 * tidy left-to-right topological columns and places framework nodes neatly below.
 */
export function computeAutoLayout(
  nodes: StrategyNode[],
  edges: StrategyEdge[]
): StrategyNode[] {
  const groups = nodes.filter((n) => n.type === 'group');
  const frameworks = nodes.filter((n) => n.type === 'framework');
  const regular = nodes.filter((n) => n.type !== 'group' && n.type !== 'framework');

  if (regular.length === 0 && frameworks.length === 0) {
    return nodes;
  }

  const regularIds = new Set(regular.map((n) => n.id));
  const incoming = new Map<string, number>();
  const outgoing = new Map<string, string[]>();

  for (const n of regular) {
    incoming.set(n.id, 0);
    outgoing.set(n.id, []);
  }

  for (const e of edges) {
    if (regularIds.has(e.source) && regularIds.has(e.target) && e.source !== e.target) {
      outgoing.get(e.source)!.push(e.target);
      incoming.set(e.target, (incoming.get(e.target) ?? 0) + 1);
    }
  }

  // Assign topological layers via BFS with cycle guard
  const layer = new Map<string, number>();
  const queue: string[] = [];

  for (const n of regular) {
    if ((incoming.get(n.id) ?? 0) === 0) {
      queue.push(n.id);
      layer.set(n.id, 0);
    }
  }

  let head = 0;
  while (head < queue.length) {
    const id = queue[head++];
    const curLayer = layer.get(id) ?? 0;
    for (const next of outgoing.get(id) ?? []) {
      const nextLayer = Math.max(layer.get(next) ?? 0, curLayer + 1);
      if (nextLayer <= regular.length) {
        layer.set(next, nextLayer);
        if (!queue.includes(next)) {
          queue.push(next);
        }
      }
    }
  }

  // Any remaining cycle or unvisited nodes go in column 0
  for (const n of regular) {
    if (!layer.has(n.id)) {
      layer.set(n.id, 0);
    }
  }

  const columns = new Map<number, StrategyNode[]>();
  for (const n of regular) {
    const col = layer.get(n.id) ?? 0;
    if (!columns.has(col)) columns.set(col, []);
    columns.get(col)!.push(n);
  }

  const colKeys = Array.from(columns.keys()).sort((a, b) => a - b);
  const posMap = new Map<string, { x: number; y: number }>();

  const startX = 60;
  const startY = 80;
  const colGap = 350;
  const rowGap = 210;

  let maxY = startY;

  for (const col of colKeys) {
    const items = columns.get(col)!;
    // Sort consistently by previous y so user intent is preserved
    items.sort((a, b) => a.position.y - b.position.y);
    items.forEach((n, rowIdx) => {
      const x = startX + col * colGap;
      const y = startY + rowIdx * rowGap;
      posMap.set(n.id, { x, y });
      maxY = Math.max(maxY, y + 170);
    });
  }

  // Arrange frameworks in a clean row underneath
  let fwX = startX;
  const fwY = maxY + 80;
  for (const fw of frameworks) {
    posMap.set(fw.id, { x: fwX, y: fwY });
    fwX += 860;
  }

  // Leave groups in place (or expand gently if single group wraps top)
  const groupPos = new Map(groups.map((g) => [g.id, g.position]));

  return nodes.map((n) => {
    const nextPos = posMap.get(n.id) ?? groupPos.get(n.id);
    if (!nextPos) return n;
    return {
      ...n,
      position: nextPos,
    };
  });
}

/**
 * Find a clear starting X/Y coordinate to the right or below existing nodes
 * so spawned AI clusters or templates do not overlap user work.
 */
export function findOpenSpawnOrigin(nodes: StrategyNode[]): { x: number; y: number } {
  const nonGroup = nodes.filter((n) => n.type !== 'group');
  if (nonGroup.length === 0) return { x: 80, y: 100 };

  let minX = Infinity;
  let maxY = -Infinity;
  for (const n of nonGroup) {
    minX = Math.min(minX, n.position.x);
    const estH = n.type === 'framework' ? 320 : n.type === 'source' ? 220 : 165;
    maxY = Math.max(maxY, n.position.y + estH);
  }
  return { x: Math.round(minX), y: Math.round(maxY + 90) };
}
