import { toPng, toSvg } from 'html-to-image';
import type { BoardRecord, StrategyEdge, StrategyNode } from '../types/strategy';
import { CATEGORY_META } from '../constants/strategy';

export function downloadBlob(content: string | Blob, filename: string, mime = 'text/plain') {
  const blob = content instanceof Blob ? content : new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function slugify(name: string): string {
  return (
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'mattstrat-board'
  );
}

export function boardToMarkdown(
  board: Pick<BoardRecord, 'name' | 'description' | 'chat'>,
  nodes: StrategyNode[],
  edges: StrategyEdge[],
  selectedOnly = false
): string {
  const targetNodes = selectedOnly ? nodes.filter((n) => n.selected) : nodes;
  const nodeIds = new Set(targetNodes.map((n) => n.id));
  const targetEdges = edges.filter((e) => nodeIds.has(e.source) && nodeIds.has(e.target));
  const nodeTitle = (id: string) => {
    const found = nodes.find((n) => n.id === id);
    if (!found) return id;
    if ('title' in found.data && found.data.title) return found.data.title;
    return id;
  };

  const lines: string[] = [];
  lines.push(`# ${board.name}`);
  if (board.description) {
    lines.push('', `> ${board.description}`);
  }
  lines.push(
    '',
    `_Exported from MattStrat on ${new Date().toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    })}_`,
    ''
  );

  // Group stickies by category
  const stickies = targetNodes.filter((n) => n.data.kind === 'sticky');
  if (stickies.length > 0) {
    lines.push('## Strategic Cards', '');
    for (const n of stickies) {
      if (n.data.kind !== 'sticky') continue;
      const meta = CATEGORY_META[n.data.category];
      lines.push(`### [${n.data.subtype || meta.shortLabel}] ${n.data.title}`);
      if (n.data.body) lines.push(n.data.body);
      lines.push('');
    }
  }

  // Frameworks
  const frameworks = targetNodes.filter((n) => n.data.kind === 'framework');
  if (frameworks.length > 0) {
    lines.push('## Frameworks', '');
    for (const n of frameworks) {
      if (n.data.kind !== 'framework') continue;
      lines.push(`### ${n.data.title}`);
      if (n.data.subtitle) lines.push(`_${n.data.subtitle}_`, '');
      for (const s of n.data.sections) {
        lines.push(`- **${s.label}:** ${s.content.trim() || '_(to complete)_'}`);
      }
      lines.push('');
    }
  }

  // Sources
  const sources = targetNodes.filter((n) => n.data.kind === 'source');
  if (sources.length > 0) {
    lines.push('## Sources & Notes', '');
    for (const n of sources) {
      if (n.data.kind !== 'source') continue;
      lines.push(`### ${n.data.title}`);
      if (n.data.url) lines.push(`URL: ${n.data.url}`);
      if (n.data.fileName) lines.push(`File: ${n.data.fileName}`);
      if (n.data.content) lines.push('', n.data.content);
      lines.push('');
    }
  }

  // Relationships
  if (targetEdges.length > 0) {
    lines.push('## Connections', '');
    for (const e of targetEdges) {
      const lbl = e.data?.label ? ` — *${e.data.label}* → ` : ' → ';
      lines.push(`- **${nodeTitle(e.source)}**${lbl}**${nodeTitle(e.target)}**`);
    }
    lines.push('');
  }

  // Agent Highlights
  const assistantMsgs = board.chat.filter((m) => m.role === 'assistant');
  if (assistantMsgs.length > 0 && !selectedOnly) {
    lines.push('## MattStrat Agent Notes', '');
    for (const m of assistantMsgs.slice(-3)) {
      lines.push(`### ${m.mode.replace('_', ' ').toUpperCase()}`);
      lines.push(m.content);
      if (m.questions && m.questions.length > 0) {
        lines.push('', '**Key Pushback Questions:**');
        for (const q of m.questions) {
          lines.push(`- ${q}`);
        }
      }
      lines.push('');
    }
  }

  return lines.join('\n');
}

export async function exportCanvasAsPng(element: HTMLElement, name: string, isDark: boolean) {
  const dataUrl = await toPng(element, {
    backgroundColor: isDark ? '#020617' : '#f8fafc',
    pixelRatio: 2,
    filter: (node) => {
      if (node instanceof HTMLElement) {
        if (
          node.classList.contains('react-flow__controls') ||
          node.classList.contains('react-flow__minimap') ||
          node.classList.contains('no-export')
        ) {
          return false;
        }
      }
      return true;
    },
  });
  const a = document.createElement('a');
  a.href = dataUrl;
  a.download = `${slugify(name)}.png`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

export async function exportCanvasAsSvg(element: HTMLElement, name: string, isDark: boolean) {
  const dataUrl = await toSvg(element, {
    backgroundColor: isDark ? '#020617' : '#f8fafc',
    filter: (node) => {
      if (node instanceof HTMLElement) {
        if (
          node.classList.contains('react-flow__controls') ||
          node.classList.contains('react-flow__minimap') ||
          node.classList.contains('no-export')
        ) {
          return false;
        }
      }
      return true;
    },
  });
  const a = document.createElement('a');
  a.href = dataUrl;
  a.download = `${slugify(name)}.svg`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}
