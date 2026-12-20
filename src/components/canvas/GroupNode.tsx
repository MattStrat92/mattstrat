import { memo } from 'react';
import { NodeResizer, type NodeProps } from '@xyflow/react';
import { Trash2 } from 'lucide-react';
import type { GroupNodeData, StrategyNode } from '../../types/strategy';
import { CATEGORY_META } from '../../constants/strategy';
import { useMattStratStore } from '../../store/useMattStratStore';

export const GroupNode = memo(function GroupNode({
  id,
  data,
  selected,
}: NodeProps<StrategyNode>) {
  const grp = data as GroupNodeData;
  const accent = CATEGORY_META[grp.accent ?? 'context'];
  const updateNodeData = useMattStratStore((s) => s.updateNodeData);
  const deleteNodeById = useMattStratStore((s) => s.deleteNodeById);

  return (
    <div
      className={`group relative h-full w-full rounded-2xl border-2 border-dashed transition-colors ${
        selected
          ? 'border-indigo-400/90 bg-indigo-50/25 dark:bg-indigo-950/15'
          : 'border-slate-300/80 dark:border-slate-700/80 bg-slate-100/35 dark:bg-slate-900/25'
      }`}
    >
      <NodeResizer
        minWidth={280}
        minHeight={180}
        isVisible={selected}
        lineClassName="border-indigo-400"
        handleClassName="!h-2.5 !w-2.5 !rounded-sm !bg-indigo-500 !border-white"
      />

      <div className="flex items-center justify-between gap-2 px-3.5 py-2">
        <div className="flex items-center gap-2 min-w-0 flex-1">
          <span className={`h-2.5 w-2.5 shrink-0 rounded-sm ${accent.dotColor}`} />
          <input
            type="text"
            value={grp.title}
            onChange={(e) => updateNodeData(id, { title: e.target.value })}
            className="nodrag w-full bg-transparent text-[11.5px] font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 outline-none"
          />
        </div>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            deleteNodeById(id);
          }}
          title="Delete frame"
          className="nodrag rounded p-1 text-slate-400 opacity-0 group-hover:opacity-100 focus:opacity-100 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/50 dark:hover:text-rose-400"
        >
          <Trash2 className="h-3 w-3" />
        </button>
      </div>
    </div>
  );
});
