import type { AgentScope, StrategyEdge, StrategyNode } from '../types/strategy';

export interface ScopedCanvasContext {
  nodes: StrategyNode[];
  edges: StrategyEdge[];
  serialised: string;
  scopeUsed: AgentScope;
}

/**
 * Extract the live subset of canvas nodes/edges for the active Agent scope:
 * - 'board': all nodes and edges
 * - 'selected': selected nodes and internal edges
 * - 'cluster': selected nodes + 1-hop connected neighbours
 */
export function getScopedContext(
  allNodes: StrategyNode[],
  allEdges: StrategyEdge[],
  requestedScope: AgentScope
): ScopedCanvasContext {
  const selected = allNodes.filter((n) => n.selected && n.type !== 'group');
  let scopeUsed: AgentScope = requestedScope;

  let chosenNodes: StrategyNode[];
  if (requestedScope === 'selected' && selected.length > 0) {
    chosenNodes = selected;
  } else if (requestedScope === 'cluster' && selected.length > 0) {
    const idSet = new Set(selected.map((n) => n.id));
    for (const e of allEdges) {
      if (idSet.has(e.source)) idSet.add(e.target);
      if (idSet.has(e.target)) idSet.add(e.source);
    }
    chosenNodes = allNodes.filter((n) => idSet.has(n.id) && n.type !== 'group');
  } else {
    scopeUsed = 'board';
    chosenNodes = allNodes.filter((n) => n.type !== 'group');
  }

  const ids = new Set(chosenNodes.map((n) => n.id));
  const chosenEdges = allEdges.filter((e) => ids.has(e.source) && ids.has(e.target));

  const compactNodes = chosenNodes.map((n) => {
    const d = n.data;
    if (d.kind === 'sticky') {
      return {
        id: n.id,
        kind: 'sticky',
        category: d.category,
        subtype: d.subtype,
        title: d.title,
        body: d.body,
      };
    }
    if (d.kind === 'framework') {
      return {
        id: n.id,
        kind: 'framework',
        templateId: d.templateId,
        title: d.title,
        sections: d.sections.map((s) => ({
          label: s.label,
          content: s.content || '(empty)',
        })),
      };
    }
    if (d.kind === 'source') {
      return {
        id: n.id,
        kind: 'source',
        sourceType: d.sourceType,
        title: d.title,
        url: d.url,
        content: d.content,
      };
    }
    return { id: n.id, kind: 'group', title: d.title };
  });

  const compactEdges = chosenEdges.map((e) => ({
    source: e.source,
    target: e.target,
    label: e.data?.label ?? '',
  }));

  return {
    nodes: chosenNodes,
    edges: chosenEdges,
    scopeUsed,
    serialised: JSON.stringify({ nodes: compactNodes, edges: compactEdges }, null, 2),
  };
}
