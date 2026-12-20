import { memo, useState } from 'react';
import {
  BaseEdge,
  EdgeLabelRenderer,
  getBezierPath,
  getSmoothStepPath,
  getStraightPath,
  type EdgeProps,
} from '@xyflow/react';
import { X } from 'lucide-react';
import type { StrategyEdge } from '../../types/strategy';
import { EDGE_LABEL_PRESETS } from '../../constants/strategy';
import { useMattStratStore } from '../../store/useMattStratStore';

export const LabeledEdge = memo(function LabeledEdge({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  data,
  selected,
  markerEnd,
}: EdgeProps<StrategyEdge>) {
  const updateEdgeData = useMattStratStore((s) => s.updateEdgeData);
  const deleteEdgeById = useMattStratStore((s) => s.deleteEdgeById);
  const [editing, setEditing] = useState(false);

  const styleMode = data?.styleMode ?? 'bezier';
  const [edgePath, labelX, labelY] =
    styleMode === 'smoothstep'
      ? getSmoothStepPath({ sourceX, sourceY, sourcePosition, targetX, targetY, targetPosition, borderRadius: 14 })
      : styleMode === 'straight'
        ? getStraightPath({ sourceX, sourceY, targetX, targetY })
        : getBezierPath({ sourceX, sourceY, sourcePosition, targetX, targetY, targetPosition });

  const label = data?.label ?? '';

  return (
    <>
      <BaseEdge
        id={id}
        path={edgePath}
        markerEnd={markerEnd}
        style={{
          stroke: selected ? '#6366f1' : '#94a3b8',
          strokeWidth: selected ? 2.4 : 1.75,
        }}
      />
      <EdgeLabelRenderer>
        <div
          style={{
            position: 'absolute',
            transform: `translate(-50%, -50%) translate(${labelX}px,${labelY}px)`,
            pointerEvents: 'all',
            zIndex: selected ? 40 : 12,
          }}
          className="nodrag nopan"
        >
          {editing ? (
            <div className="flex flex-col gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-2 shadow-float">
              <input
                autoFocus
                type="text"
                value={label}
                onChange={(e) => updateEdgeData(id, { label: e.target.value })}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === 'Escape') {
                    setEditing(false);
                  }
                }}
                onBlur={() => setTimeout(() => setEditing(false), 120)}
                placeholder="Label…"
                className="w-28 rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2 py-1 text-[11px] text-slate-900 dark:text-slate-100 outline-none focus:border-indigo-500"
              />
              <div className="flex flex-wrap gap-1 max-w-[168px]">
                {EDGE_LABEL_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      updateEdgeData(id, { label: preset });
                      setEditing(false);
                    }}
                    className="rounded px-1.5 py-0.5 text-[10px] font-medium bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-indigo-100 hover:text-indigo-700 dark:hover:bg-indigo-900/60 dark:hover:text-indigo-300"
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="group/edge flex items-center gap-0.5">
              <button
                type="button"
                onClick={() => setEditing(true)}
                className={`rounded-full border px-2 py-0.5 text-[10px] font-medium transition-all shadow-sm ${
                  selected
                    ? 'border-indigo-400 bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-200'
                    : 'border-slate-200/90 dark:border-slate-700 bg-white/95 dark:bg-slate-900/95 text-slate-600 dark:text-slate-300 hover:border-indigo-400'
                }`}
              >
                {label || '+ label'}
              </button>
              {selected && (
                <button
                  type="button"
                  onClick={() => deleteEdgeById(id)}
                  title="Remove connection"
                  className="flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-white shadow-sm hover:bg-rose-600"
                >
                  <X className="h-2.5 w-2.5" />
                </button>
              )}
            </div>
          )}
        </div>
      </EdgeLabelRenderer>
    </>
  );
});
