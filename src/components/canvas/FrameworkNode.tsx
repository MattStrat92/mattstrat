import { memo } from 'react';
import { Handle, Position, type NodeProps } from '@xyflow/react';
import { LayoutGrid, Trash2 } from 'lucide-react';
import type { FrameworkNodeData, StrategyNode } from '../../types/strategy';
import { CATEGORY_META } from '../../constants/strategy';
import { useMattStratStore } from '../../store/useMattStratStore';

export const FrameworkNode = memo(function FrameworkNode({
  id,
  data,
  selected,
}: NodeProps<StrategyNode>) {
  const fw = data as FrameworkNodeData;
  const updateNodeData = useMattStratStore((s) => s.updateNodeData);
  const updateFrameworkSection = useMattStratStore((s) => s.updateFrameworkSection);
  const deleteNodeById = useMattStratStore((s) => s.deleteNodeById);

  const gridClass =
    fw.layout === 'matrix'
      ? 'grid grid-cols-2 gap-2.5'
      : fw.layout === 'stack'
        ? 'flex flex-col gap-2'
        : fw.sections.length === 5
          ? 'grid grid-cols-5 gap-2'
          : fw.sections.length === 3
            ? 'grid grid-cols-3 gap-2.5'
            : 'grid grid-cols-4 gap-2.5';

  const widthClass =
    fw.layout === 'stack'
      ? 'w-[500px]'
      : fw.layout === 'matrix'
        ? 'w-[600px]'
        : fw.sections.length === 5
          ? 'w-[940px]'
          : fw.sections.length === 3
            ? 'w-[760px]'
            : 'w-[860px]';

  return (
    <div
      className={`group relative rounded-2xl border bg-white/95 dark:bg-slate-900/95 backdrop-blur-md transition-all ${widthClass} ${
        selected
          ? 'border-indigo-500 ring-2 ring-indigo-500/40 shadow-float'
          : 'border-slate-200/90 dark:border-slate-700/80 shadow-card hover:shadow-card-hover'
      }`}
    >
      <Handle type="target" position={Position.Left} id="left" />
      <Handle type="target" position={Position.Top} id="top" />
      <Handle type="source" position={Position.Right} id="right" />
      <Handle type="source" position={Position.Bottom} id="bottom" />

      {/* Header */}
      <div className="flex items-center justify-between gap-3 border-b border-slate-200/75 dark:border-slate-800 px-4 py-3">
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-900 text-white dark:bg-indigo-500">
            <LayoutGrid className="h-3.5 w-3.5" />
          </div>
          <div className="min-w-0 flex-1">
            <input
              type="text"
              value={fw.title}
              onChange={(e) => updateNodeData(id, { title: e.target.value })}
              className="nodrag w-full bg-transparent text-[13px] font-semibold text-slate-900 dark:text-slate-100 outline-none truncate"
            />
            <input
              type="text"
              value={fw.subtitle}
              onChange={(e) => updateNodeData(id, { subtitle: e.target.value })}
              className="nodrag w-full bg-transparent text-[11px] text-slate-500 dark:text-slate-400 outline-none truncate"
            />
          </div>
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            deleteNodeById(id);
          }}
          title="Delete framework"
          className="nodrag rounded-lg p-1.5 text-slate-400 opacity-0 group-hover:opacity-100 focus:opacity-100 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/50 dark:hover:text-rose-400 transition-all"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Sections Grid */}
      <div className={`p-3.5 ${gridClass}`}>
        {fw.sections.map((section) => {
          const accent = CATEGORY_META[section.accent ?? 'context'];
          return (
            <div
              key={section.id}
              className="flex flex-col rounded-xl border border-slate-200/80 dark:border-slate-700/70 bg-slate-50/70 dark:bg-slate-800/50 p-2.5 transition-colors focus-within:border-indigo-400 dark:focus-within:border-indigo-500"
            >
              <div className="mb-1.5 flex items-center gap-1.5">
                <span className={`h-2 w-2 shrink-0 rounded-full ${accent.dotColor}`} />
                <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-700 dark:text-slate-200 truncate">
                  {section.label}
                </span>
              </div>
              <textarea
                value={section.content}
                onChange={(e) => updateFrameworkSection(id, section.id, e.target.value)}
                placeholder={section.placeholder}
                rows={fw.layout === 'stack' ? 2 : 4}
                className="nodrag nowheel w-full resize-none bg-transparent text-[11.5px] leading-relaxed text-slate-700 dark:text-slate-200 placeholder:text-slate-400 outline-none"
              />
            </div>
          );
        })}
      </div>
    </div>
  );
});
