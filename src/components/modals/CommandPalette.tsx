import { useMemo, useState } from 'react';
import {
  LayoutGrid,
  Maximize2,
  Moon,
  Search,
  Sparkles,
  StickyNote,
  Sun,
  Wand2,
} from 'lucide-react';
import { useMattStratStore } from '../../store/useMattStratStore';
import { FRAMEWORK_TEMPLATES } from '../../constants/frameworks';
import { CATEGORY_META, CATEGORY_ORDER } from '../../constants/strategy';

interface CommandPaletteProps {
  onFitView: () => void;
  onRunAgentPrompt: (prompt: string) => void;
}

export function CommandPalette({ onFitView, onRunAgentPrompt }: CommandPaletteProps) {
  const open = useMattStratStore((s) => s.commandOpen);
  const setOpen = useMattStratStore((s) => s.setCommandOpen);
  const addStickyNode = useMattStratStore((s) => s.addStickyNode);
  const addFrameworkNode = useMattStratStore((s) => s.addFrameworkNode);
  const cleanUpLayout = useMattStratStore((s) => s.cleanUpLayout);
  const toggleDarkMode = useMattStratStore((s) => s.toggleDarkMode);
  const darkMode = useMattStratStore((s) => s.darkMode);
  const setRightDrawerOpen = useMattStratStore((s) => s.setRightDrawerOpen);
  const setMobileTab = useMattStratStore((s) => s.setMobileTab);

  const [query, setQuery] = useState('');

  const actions = useMemo(() => {
    const list: {
      id: string;
      group: string;
      label: string;
      hint: string;
      icon: React.ReactNode;
      run: () => void;
    }[] = [
      ...CATEGORY_ORDER.map((cat) => ({
        id: `sticky-${cat}`,
        group: 'Create Card',
        label: `New ${CATEGORY_META[cat].shortLabel} Card`,
        hint: CATEGORY_META[cat].label,
        icon: <StickyNote className="h-3.5 w-3.5" style={{ color: CATEGORY_META[cat].hex }} />,
        run: () => addStickyNode({ category: cat }),
      })),
      {
        id: 'action-cleanup',
        group: 'Canvas',
        label: 'Clean Up Layout',
        hint: 'Auto-align connected nodes',
        icon: <Wand2 className="h-3.5 w-3.5 text-indigo-500" />,
        run: () => {
          cleanUpLayout();
          setTimeout(onFitView, 80);
        },
      },
      {
        id: 'action-fit',
        group: 'Canvas',
        label: 'Fit Canvas to View',
        hint: 'Shift + 1',
        icon: <Maximize2 className="h-3.5 w-3.5 text-slate-500" />,
        run: onFitView,
      },
      {
        id: 'action-theme',
        group: 'Preferences',
        label: darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode',
        hint: 'Theme',
        icon: darkMode ? (
          <Sun className="h-3.5 w-3.5 text-amber-500" />
        ) : (
          <Moon className="h-3.5 w-3.5 text-slate-600" />
        ),
        run: toggleDarkMode,
      },
      ...FRAMEWORK_TEMPLATES.map((tpl) => ({
        id: `fw-${tpl.id}`,
        group: 'Insert Framework',
        label: tpl.name,
        hint: tpl.shortDesc,
        icon: <LayoutGrid className="h-3.5 w-3.5 text-indigo-500" />,
        run: () => addFrameworkNode(tpl.id),
      })),
    ];

    const q = query.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (a) =>
        a.label.toLowerCase().includes(q) ||
        a.hint.toLowerCase().includes(q) ||
        a.group.toLowerCase().includes(q)
    );
  }, [query, darkMode, addStickyNode, addFrameworkNode, cleanUpLayout, onFitView, toggleDarkMode]);

  if (!open) return null;

  const close = () => {
    setOpen(false);
    setQuery('');
  };

  const handleAskAgent = () => {
    const prompt = query.trim() || 'Pressure-test this board for weak assumptions and ROI gaps';
    setRightDrawerOpen(true);
    setMobileTab('agent');
    onRunAgentPrompt(prompt);
    close();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/40 pt-[14vh] px-4 backdrop-blur-sm animate-fade-in"
      onClick={close}
    >
      <div
        className="w-full max-w-lg rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-float overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2.5 border-b border-slate-200/80 dark:border-slate-800 px-4 py-3">
          <Search className="h-4 w-4 text-slate-400" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') close();
              if (e.key === 'Enter' && query.trim() && actions.length === 0) {
                handleAskAgent();
              } else if (e.key === 'Enter' && actions.length > 0 && !query.trim()) {
                actions[0].run();
                close();
              }
            }}
            placeholder="Run a command, drop a framework or ask MattStrat Agent…"
            className="w-full bg-transparent text-[13px] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 outline-none"
          />
          <kbd className="rounded border border-slate-200 dark:border-slate-700 px-1.5 py-0.5 text-[10px] font-mono text-slate-400">
            ESC
          </kbd>
        </div>

        <div className="max-h-80 overflow-y-auto p-1.5 space-y-1">
          {/* Always offer Ask Agent */}
          <button
            type="button"
            onClick={handleAskAgent}
            className="flex w-full items-center gap-2.5 rounded-xl bg-indigo-50/70 dark:bg-indigo-950/40 border border-indigo-200/60 dark:border-indigo-800/60 px-3 py-2 text-left hover:bg-indigo-100/80 dark:hover:bg-indigo-900/50 transition-colors"
          >
            <Sparkles className="h-4 w-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
            <div className="min-w-0 flex-1">
              <div className="text-[12.5px] font-semibold text-indigo-950 dark:text-indigo-100 truncate">
                {query.trim() ? `Ask MattStrat: “${query.trim()}”` : 'Open MattStrat Strategy Agent'}
              </div>
              <div className="text-[10.5px] text-indigo-600/80 dark:text-indigo-300/80">
                Runs grounded in your live canvas state
              </div>
            </div>
          </button>

          {actions.map((a) => (
            <button
              key={a.id}
              type="button"
              onClick={() => {
                a.run();
                close();
              }}
              className="flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2 text-left hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="shrink-0">{a.icon}</span>
                <div className="min-w-0">
                  <div className="text-[12.5px] font-medium text-slate-800 dark:text-slate-100 truncate">
                    {a.label}
                  </div>
                  <div className="text-[10.5px] text-slate-500 dark:text-slate-400 truncate">
                    {a.hint}
                  </div>
                </div>
              </div>
              <span className="shrink-0 text-[10px] font-medium text-slate-400">{a.group}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
