import { memo, useRef } from 'react';
import { Handle, Position, type NodeProps } from '@xyflow/react';
import { ExternalLink, FileText, Image as ImageIcon, Link2, Trash2, Upload } from 'lucide-react';
import type { SourceNodeData, StrategyNode } from '../../types/strategy';
import { useMattStratStore } from '../../store/useMattStratStore';

export const SourceNode = memo(function SourceNode({
  id,
  data,
  selected,
}: NodeProps<StrategyNode>) {
  const src = data as SourceNodeData;
  const updateNodeData = useMattStratStore((s) => s.updateNodeData);
  const deleteNodeById = useMattStratStore((s) => s.deleteNodeById);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = (file: File) => {
    const isImg = file.type.startsWith('image/');
    if (isImg) {
      const reader = new FileReader();
      reader.onload = () => {
        updateNodeData(id, {
          sourceType: 'image',
          fileName: file.name,
          mediaDataUrl: typeof reader.result === 'string' ? reader.result : undefined,
          title: src.title === 'Source Note' ? file.name : src.title,
        });
      };
      reader.readAsDataURL(file);
    } else if (
      file.type.startsWith('text/') ||
      file.name.endsWith('.md') ||
      file.name.endsWith('.txt') ||
      file.name.endsWith('.csv')
    ) {
      const reader = new FileReader();
      reader.onload = () => {
        updateNodeData(id, {
          sourceType: 'file',
          fileName: file.name,
          content: typeof reader.result === 'string' ? reader.result.slice(0, 2400) : '',
          title: src.title === 'Source Note' ? file.name : src.title,
        });
      };
      reader.readAsText(file);
    } else {
      updateNodeData(id, {
        sourceType: 'file',
        fileName: file.name,
        title: src.title === 'Source Note' ? file.name : src.title,
        content:
          src.content ||
          `Attached ${file.name} (${Math.max(1, Math.round(file.size / 1024))} KB). Summarise key takeaways here for the agent.`,
      });
    }
  };

  const Icon =
    src.sourceType === 'url'
      ? Link2
      : src.sourceType === 'image'
        ? ImageIcon
        : FileText;

  return (
    <div
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        e.stopPropagation();
        const file = e.dataTransfer.files?.[0];
        if (file) handleFile(file);
      }}
      className={`group relative w-[276px] rounded-xl border bg-white dark:bg-slate-900 transition-all ${
        selected
          ? 'border-blue-500 ring-2 ring-blue-500/40 shadow-card-hover'
          : 'border-slate-200 dark:border-slate-700 shadow-card hover:shadow-card-hover'
      }`}
    >
      <Handle type="target" position={Position.Left} id="left" />
      <Handle type="target" position={Position.Top} id="top" />
      <Handle type="source" position={Position.Right} id="right" />
      <Handle type="source" position={Position.Bottom} id="bottom" />

      {/* Header */}
      <div className="flex items-center justify-between gap-2 rounded-t-[11px] border-b border-slate-100 dark:border-slate-800 bg-slate-50/90 dark:bg-slate-800/60 px-3 py-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <Icon className="h-3.5 w-3.5 shrink-0 text-blue-600 dark:text-blue-400" />
          <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
            Source · {src.sourceType}
          </span>
        </div>
        <div className="flex items-center gap-0.5">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              fileInputRef.current?.click();
            }}
            title="Attach image, markdown or PDF note"
            className="nodrag rounded p-1 text-slate-400 hover:bg-slate-200/60 hover:text-slate-700 dark:hover:bg-slate-700 dark:hover:text-slate-200"
          >
            <Upload className="h-3 w-3" />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              deleteNodeById(id);
            }}
            title="Delete source"
            className="nodrag rounded p-1 text-slate-400 opacity-0 group-hover:opacity-100 focus:opacity-100 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/50 dark:hover:text-rose-400"
          >
            <Trash2 className="h-3 w-3" />
          </button>
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*,.md,.txt,.csv,.pdf"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) handleFile(f);
            e.target.value = '';
          }}
        />
      </div>

      {/* Body */}
      <div className="p-3 space-y-2">
        <input
          type="text"
          value={src.title}
          onChange={(e) => updateNodeData(id, { title: e.target.value })}
          placeholder="Source title…"
          className="nodrag w-full bg-transparent text-[13px] font-semibold text-slate-900 dark:text-slate-100 outline-none"
        />

        {/* URL bar */}
        <div className="flex items-center gap-1.5 rounded-lg border border-slate-200/80 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/50 px-2 py-1">
          <Link2 className="h-3 w-3 shrink-0 text-slate-400" />
          <input
            type="url"
            value={src.url ?? ''}
            onChange={(e) =>
              updateNodeData(id, {
                url: e.target.value,
                sourceType: e.target.value ? 'url' : src.sourceType,
              })
            }
            placeholder="Paste URL (optional)…"
            className="nodrag w-full bg-transparent text-[11px] text-slate-600 dark:text-slate-300 placeholder:text-slate-400 outline-none"
          />
          {src.url && /^https?:\/\//i.test(src.url) && (
            <a
              href={src.url}
              target="_blank"
              rel="noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="nodrag shrink-0 text-blue-600 hover:text-blue-700 dark:text-blue-400"
              title="Open link"
            >
              <ExternalLink className="h-3 w-3" />
            </a>
          )}
        </div>

        {/* Image preview */}
        {src.mediaDataUrl && (
          <div className="overflow-hidden rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800">
            <img
              src={src.mediaDataUrl}
              alt={src.fileName ?? src.title}
              className="max-h-36 w-full object-cover"
            />
          </div>
        )}

        {src.fileName && (
          <div className="truncate rounded bg-blue-50 dark:bg-blue-950/50 px-2 py-1 text-[10px] font-medium text-blue-700 dark:text-blue-300">
            {src.fileName}
          </div>
        )}

        <textarea
          value={src.content}
          onChange={(e) => updateNodeData(id, { content: e.target.value })}
          placeholder="Drop a file, paste research excerpts or add key notes…"
          rows={3}
          className="nodrag nowheel w-full resize-none bg-transparent text-[11.5px] leading-relaxed text-slate-600 dark:text-slate-300 placeholder:text-slate-400 outline-none"
        />
      </div>
    </div>
  );
});
