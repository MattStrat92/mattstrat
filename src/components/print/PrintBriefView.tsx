import { useMemo } from 'react';
import { useMattStratStore } from '../../store/useMattStratStore';
import { CATEGORY_META } from '../../constants/strategy';

export function PrintBriefView() {
  const boards = useMattStratStore((s) => s.boards);
  const activeBoardId = useMattStratStore((s) => s.activeBoardId);
  const nodes = useMattStratStore((s) => s.nodes);
  const edges = useMattStratStore((s) => s.edges);

  const board = useMemo(
    () => boards.find((b) => b.id === activeBoardId) ?? boards[0],
    [boards, activeBoardId]
  );

  const nodeTitle = (id: string) => {
    const found = nodes.find((n) => n.id === id);
    if (!found || !('title' in found.data)) return id;
    return found.data.title || id;
  };

  return (
    <div className="print-only p-10 font-sans text-slate-900">
      <header className="border-b border-slate-300 pb-4 mb-6">
        <div className="text-xs font-semibold uppercase tracking-widest text-indigo-600">
          MattStrat Strategy Brief
        </div>
        <h1 className="text-2xl font-bold mt-1">{board.name}</h1>
        {board.description && <p className="text-sm text-slate-600 mt-1">{board.description}</p>}
        <p className="text-xs text-slate-400 mt-2">
          Generated {new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}
        </p>
      </header>

      <section className="mb-6">
        <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500 mb-3">
          Strategic Cards
        </h2>
        <div className="grid grid-cols-2 gap-3">
          {nodes
            .filter((n) => n.data.kind === 'sticky')
            .map((n) => {
              if (n.data.kind !== 'sticky') return null;
              const meta = CATEGORY_META[n.data.category];
              return (
                <div key={n.id} className="rounded-lg border border-slate-200 p-3 break-inside-avoid">
                  <div className="text-[10px] font-bold uppercase tracking-wider" style={{ color: meta.hex }}>
                    {n.data.subtype}
                  </div>
                  <div className="font-semibold text-sm mt-0.5">{n.data.title}</div>
                  <p className="text-xs text-slate-700 mt-1">{n.data.body}</p>
                </div>
              );
            })}
        </div>
      </section>

      {nodes.some((n) => n.data.kind === 'framework') && (
        <section className="mb-6">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500 mb-3">
            Frameworks
          </h2>
          {nodes
            .filter((n) => n.data.kind === 'framework')
            .map((n) => {
              if (n.data.kind !== 'framework') return null;
              return (
                <div key={n.id} className="rounded-lg border border-slate-200 p-4 mb-4 break-inside-avoid">
                  <h3 className="font-bold text-base">{n.data.title}</h3>
                  <p className="text-xs text-slate-500 mb-3">{n.data.subtitle}</p>
                  <div className="grid grid-cols-2 gap-3">
                    {n.data.sections.map((s) => (
                      <div key={s.id} className="border-l-2 border-slate-300 pl-2.5">
                        <div className="text-xs font-semibold uppercase text-slate-600">{s.label}</div>
                        <p className="text-xs text-slate-800 mt-0.5">{s.content || '—'}</p>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
        </section>
      )}

      {edges.length > 0 && (
        <section>
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500 mb-2">
            Key Connections
          </h2>
          <ul className="space-y-1 text-xs">
            {edges.map((e) => (
              <li key={e.id}>
                <strong>{nodeTitle(e.source)}</strong> →{' '}
                <em>{e.data?.label || 'links to'}</em> → <strong>{nodeTitle(e.target)}</strong>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
