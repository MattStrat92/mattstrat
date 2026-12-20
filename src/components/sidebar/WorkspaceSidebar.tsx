import { useRef, useState } from 'react';
import {
  Copy,
  FileJson,
  FolderKanban,
  LayoutGrid,
  Pencil,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { useMattStratStore } from '../../store/useMattStratStore';
import { FRAMEWORK_TEMPLATES } from '../../constants/frameworks';
import { CATEGORY_META, CATEGORY_ORDER } from '../../constants/strategy';

export function WorkspaceSidebar() {
  const boards = useMattStratStore((s) => s.boards);
  const activeBoardId = useMattStratStore((s) => s.activeBoardId);
  const createBoard = useMattStratStore((s) => s.createBoard);
  const switchBoard = useMattStratStore((s) => s.switchBoard);
  const renameBoard = useMattStratStore((s) => s.renameBoard);
  const duplicateBoard = useMattStratStore((s) => s.duplicateBoard);
  const deleteBoard = useMattStratStore((s) => s.deleteBoard);
  const importBoardJson = useMattStratStore((s) => s.importBoardJson);
  const addFrameworkNode = useMattStratStore((s) => s.addFrameworkNode);
  const addStickyNode = useMattStratStore((s) => s.addStickyNode);
  const setLeftSidebarOpen = useMattStratStore((s) => s.setLeftSidebarOpen);
  const setMobileTab = useMattStratStore((s) => s.setMobileTab);
  const showToast = useMattStratStore((s) => s.showToast);

  const [tab, setTab] = useState<'boards' | 'templates'>('boards');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleNewBoard = () => {
    createBoard(`Strategy Board ${boards.length + 1}`, 'New visual strategy session.');
    setMobileTab('canvas');
  };

  const startRename = (id: string, name: string) => {
    setEditingId(id);
    setEditingName(name);
  };

  const commitRename = (id: string) => {
    if (editingName.trim()) {
      renameBoard(id, editingName.trim());
    }
    setEditingId(null);
  };

  const handleImportJson = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      const res = importBoardJson(typeof reader.result === 'string' ? reader.result : '');
      if (!res.ok) showToast(res.message, 'warn');
    };
    reader.readAsText(file);
  };

  return (
    <aside className="flex h-full w-full flex-col bg-white dark:bg-slate-900 border-r border-slate-200/80 dark:border-slate-800">
      {/* Sidebar Header */}
      <div className="flex items-center justify-between border-b border-slate-200/75 dark:border-slate-800 px-3 py-2.5">
        <div className="flex items-center rounded-lg bg-slate-100 dark:bg-slate-800 p-0.5 flex-1">
          <button
            type="button"
            onClick={() => setTab('boards')}
            className={`flex flex-1 items-center justify-center gap-1.5 rounded-md px-2 py-1 text-[11.5px] font-medium transition-colors ${
              tab === 'boards'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <FolderKanban className="h-3.5 w-3.5" />
            Boards
          </button>
          <button
            type="button"
            onClick={() => setTab('templates')}
            className={`flex flex-1 items-center justify-center gap-1.5 rounded-md px-2 py-1 text-[11.5px] font-medium transition-colors ${
              tab === 'templates'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <LayoutGrid className="h-3.5 w-3.5" />
            Templates
          </button>
        </div>

        <button
          type="button"
          onClick={() => setLeftSidebarOpen(false)}
          title="Collapse sidebar"
          className="hidden md:inline-flex ml-1.5 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Tab Body */}
      {tab === 'boards' ? (
        <div className="flex flex-1 flex-col overflow-hidden">
          <div className="flex items-center gap-1.5 px-3 py-2.5">
            <button
              type="button"
              onClick={handleNewBoard}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-slate-900 dark:bg-indigo-600 px-3 py-1.5 text-[12px] font-medium text-white hover:bg-slate-800 dark:hover:bg-indigo-500 transition-colors"
            >
              <Plus className="h-3.5 w-3.5" />
              New Board
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              title="Import JSON backup"
              className="rounded-lg border border-slate-200 dark:border-slate-700 p-1.5 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <FileJson className="h-3.5 w-3.5" />
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleImportJson(f);
                e.target.value = '';
              }}
            />
          </div>

          <div className="flex-1 overflow-y-auto px-2 pb-4 space-y-1">
            {boards.map((b) => {
              const active = b.id === activeBoardId;
              const cardCount = b.nodes.filter((n) => n.type !== 'group').length;
              return (
                <div
                  key={b.id}
                  onClick={() => {
                    if (editingId !== b.id) switchBoard(b.id);
                  }}
                  className={`group rounded-xl border px-2.5 py-2 cursor-pointer transition-all ${
                    active
                      ? 'border-indigo-200 dark:border-indigo-800/80 bg-indigo-50/60 dark:bg-indigo-950/35'
                      : 'border-transparent hover:bg-slate-100/80 dark:hover:bg-slate-800/60'
                  }`}
                >
                  <div className="flex items-start justify-between gap-1.5">
                    {editingId === b.id ? (
                      <input
                        autoFocus
                        value={editingName}
                        onChange={(e) => setEditingName(e.target.value)}
                        onClick={(e) => e.stopPropagation()}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') commitRename(b.id);
                          if (e.key === 'Escape') setEditingId(null);
                        }}
                        onBlur={() => commitRename(b.id)}
                        className="w-full rounded border border-indigo-400 bg-white dark:bg-slate-900 px-1.5 py-0.5 text-[12.5px] font-medium outline-none"
                      />
                    ) : (
                      <div className="min-w-0 flex-1">
                        <div
                          className={`truncate text-[12.5px] font-semibold ${
                            active
                              ? 'text-indigo-950 dark:text-indigo-100'
                              : 'text-slate-800 dark:text-slate-200'
                          }`}
                        >
                          {b.name}
                        </div>
                        <div className="mt-0.5 flex items-center gap-1.5 text-[10.5px] text-slate-500 dark:text-slate-400">
                          <span>{cardCount} nodes</span>
                          <span>·</span>
                          <span>
                            {new Date(b.updatedAt).toLocaleDateString('en-GB', {
                              day: 'numeric',
                              month: 'short',
                            })}
                          </span>
                        </div>
                      </div>
                    )}

                    {editingId !== b.id && (
                      <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            startRename(b.id, b.name);
                          }}
                          title="Rename"
                          className="rounded p-1 text-slate-400 hover:bg-white dark:hover:bg-slate-700 hover:text-slate-700 dark:hover:text-slate-200"
                        >
                          <Pencil className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            duplicateBoard(b.id);
                          }}
                          title="Duplicate"
                          className="rounded p-1 text-slate-400 hover:bg-white dark:hover:bg-slate-700 hover:text-slate-700 dark:hover:text-slate-200"
                        >
                          <Copy className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            deleteBoard(b.id);
                          }}
                          title="Delete"
                          className="rounded p-1 text-slate-400 hover:bg-rose-50 dark:hover:bg-rose-950/60 hover:text-rose-600"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Local-first Badge + Colour Legend */}
          <div className="border-t border-slate-100 dark:border-slate-800 px-3 py-3 space-y-2">
            <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              Card Legend (drag to add)
            </div>
            <div className="space-y-1">
              {CATEGORY_ORDER.map((cat) => {
                const meta = CATEGORY_META[cat];
                return (
                  <div
                    key={cat}
                    draggable
                    onDragStart={(e) => e.dataTransfer.setData('application/mattstrat-sticky', cat)}
                    onClick={() => {
                      addStickyNode({ category: cat });
                      setMobileTab('canvas');
                    }}
                    className="flex items-center gap-2 rounded-lg px-2 py-1 text-[11px] text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-grab active:cursor-grabbing transition-colors"
                  >
                    <span className={`h-2 w-2 shrink-0 rounded-full ${meta.dotColor}`} />
                    <span className="truncate">{meta.label}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto px-2.5 py-3 space-y-1.5">
          <div className="px-1 pb-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
            Click or Drag onto Canvas
          </div>
          {FRAMEWORK_TEMPLATES.map((tpl) => (
            <button
              key={tpl.id}
              type="button"
              draggable
              onDragStart={(e) => e.dataTransfer.setData('application/mattstrat-framework', tpl.id)}
              onClick={() => {
                addFrameworkNode(tpl.id);
                setMobileTab('canvas');
              }}
              className="group w-full rounded-xl border border-slate-200/80 dark:border-slate-700/70 bg-slate-50/60 dark:bg-slate-800/40 p-2.5 text-left hover:border-indigo-400 dark:hover:border-indigo-500 hover:bg-indigo-50/40 dark:hover:bg-indigo-950/30 transition-all cursor-grab active:cursor-grabbing"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[12px] font-semibold text-slate-800 dark:text-slate-100">
                  {tpl.name}
                </span>
                <Plus className="h-3.5 w-3.5 shrink-0 text-slate-400 group-hover:text-indigo-500" />
              </div>
              <p className="mt-0.5 text-[11px] leading-snug text-slate-500 dark:text-slate-400">
                {tpl.shortDesc}
              </p>
            </button>
          ))}
        </div>
      )}
    </aside>
  );
}
