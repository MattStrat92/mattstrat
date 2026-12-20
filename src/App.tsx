import { useEffect, useMemo, useRef, useState } from 'react';
import { ReactFlowProvider } from '@xyflow/react';
import {
  FolderKanban,
  Map as MapIcon,
  Moon,
  PanelLeft,
  PanelRight,
  Search,
  Settings,
  Sparkles,
  Sun,
  WifiOff,
} from 'lucide-react';
import { useMattStratStore } from './store/useMattStratStore';
import { WorkspaceSidebar } from './components/sidebar/WorkspaceSidebar';
import { StrategyCanvas } from './components/canvas/StrategyCanvas';
import { AgentDrawer } from './components/agent/AgentDrawer';
import { SettingsModal } from './components/modals/SettingsModal';
import { CommandPalette } from './components/modals/CommandPalette';
import { PrintBriefView } from './components/print/PrintBriefView';

export default function App() {
  const boards = useMattStratStore((s) => s.boards);
  const activeBoardId = useMattStratStore((s) => s.activeBoardId);
  const darkMode = useMattStratStore((s) => s.darkMode);
  const leftSidebarOpen = useMattStratStore((s) => s.leftSidebarOpen);
  const rightDrawerOpen = useMattStratStore((s) => s.rightDrawerOpen);
  const toast = useMattStratStore((s) => s.toast);
  const mobileTab = useMattStratStore((s) => s.mobileTab);

  const toggleDarkMode = useMattStratStore((s) => s.toggleDarkMode);
  const setLeftSidebarOpen = useMattStratStore((s) => s.setLeftSidebarOpen);
  const setRightDrawerOpen = useMattStratStore((s) => s.setRightDrawerOpen);
  const setSettingsOpen = useMattStratStore((s) => s.setSettingsOpen);
  const setCommandOpen = useMattStratStore((s) => s.setCommandOpen);
  const setMobileTab = useMattStratStore((s) => s.setMobileTab);
  const renameBoard = useMattStratStore((s) => s.renameBoard);
  const addStickyNode = useMattStratStore((s) => s.addStickyNode);
  const duplicateSelected = useMattStratStore((s) => s.duplicateSelected);
  const undo = useMattStratStore((s) => s.undo);
  const redo = useMattStratStore((s) => s.redo);
  const snapToGrid = useMattStratStore((s) => s.snapToGrid);
  const setSnapToGrid = useMattStratStore((s) => s.setSnapToGrid);

  const fitViewFnRef = useRef<() => void>(() => {});
  const [externalPrompt, setExternalPrompt] = useState<string | null>(null);
  const [offline, setOffline] = useState(!navigator.onLine);

  const activeBoard = useMemo(
    () => boards.find((b) => b.id === activeBoardId) ?? boards[0],
    [boards, activeBoardId]
  );

  // Sync dark mode class onto <html>
  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
  }, [darkMode]);

  // Offline indicator
  useEffect(() => {
    const onOnline = () => setOffline(false);
    const onOffline = () => setOffline(true);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  // Global keyboard shortcuts
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      // Cmd/Ctrl + K opens Command Palette everywhere
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandOpen(!useMattStratStore.getState().commandOpen);
        return;
      }

      if (isTyping) return;

      // Cmd/Ctrl + Z / Shift+Z
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) redo();
        else undo();
        return;
      }

      // Cmd/Ctrl + D duplicate selected
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'd') {
        e.preventDefault();
        duplicateSelected();
        return;
      }

      // N = new sticky card
      if (!e.metaKey && !e.ctrlKey && !e.altKey && e.key.toLowerCase() === 'n') {
        e.preventDefault();
        addStickyNode({ category: 'insight' });
        return;
      }

      // G = toggle snap-to-grid
      if (!e.metaKey && !e.ctrlKey && !e.altKey && e.key.toLowerCase() === 'g') {
        e.preventDefault();
        setSnapToGrid(!snapToGrid);
        return;
      }

      // Shift + 1 = fit view
      if (e.shiftKey && e.code === 'Digit1') {
        e.preventDefault();
        fitViewFnRef.current();
      }
    };

    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [addStickyNode, duplicateSelected, undo, redo, setCommandOpen, snapToGrid, setSnapToGrid]);

  return (
    <ReactFlowProvider>
      <div className="no-print flex h-screen w-screen flex-col overflow-hidden bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
        {/* Top App Bar */}
        <header className="pt-safe flex h-12 shrink-0 items-center justify-between gap-3 border-b border-slate-200/80 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 px-3 backdrop-blur-md z-30">
          <div className="flex items-center gap-2 min-w-0 flex-1">
            {/* Desktop left toggle */}
            <button
              type="button"
              onClick={() => setLeftSidebarOpen(!leftSidebarOpen)}
              title="Toggle boards sidebar"
              className={`hidden md:inline-flex rounded-lg p-1.5 transition-colors ${
                leftSidebarOpen
                  ? 'bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-slate-100'
                  : 'text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800'
              }`}
            >
              <PanelLeft className="h-4 w-4" />
            </button>

            {/* Brand mark */}
            <div className="flex items-center gap-2 shrink-0">
              <img
                src="/icon.svg"
                alt="MattStrat"
                className="h-6 w-6 rounded-md shadow-sm"
              />
              <span className="hidden sm:inline text-[13px] font-bold tracking-tight">
                MattStrat
              </span>
            </div>

            <span className="hidden sm:inline text-slate-300 dark:text-slate-700">/</span>

            {/* Inline editable board title */}
            <input
              type="text"
              value={activeBoard.name}
              onChange={(e) => renameBoard(activeBoard.id, e.target.value)}
              aria-label="Board name"
              className="min-w-0 flex-1 max-w-xs truncate rounded-md bg-transparent px-1.5 py-1 text-[13px] font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 focus:bg-slate-100 dark:focus:bg-slate-800 outline-none transition-colors"
            />

            {offline && (
              <span className="hidden lg:inline-flex items-center gap-1 rounded-full bg-amber-100 dark:bg-amber-950/60 px-2 py-0.5 text-[10px] font-semibold text-amber-800 dark:text-amber-300">
                <WifiOff className="h-3 w-3" /> Offline-ready
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {/* Quick Command Palette Trigger */}
            <button
              type="button"
              onClick={() => setCommandOpen(true)}
              className="flex items-center gap-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 px-2.5 py-1.5 text-[11.5px] text-slate-500 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-600 transition-colors"
              title="Open Command Palette (Cmd/Ctrl+K)"
            >
              <Search className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Command</span>
              <kbd className="hidden lg:inline rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 px-1 py-0.5 text-[9.5px] font-mono">
                ⌘K
              </kbd>
            </button>

            <button
              type="button"
              onClick={toggleDarkMode}
              title={darkMode ? 'Light mode' : 'Dark mode'}
              className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100 transition-colors"
            >
              {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              title="AI settings & rules"
              className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100 transition-colors"
            >
              <Settings className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => setRightDrawerOpen(!rightDrawerOpen)}
              title="Toggle MattStrat Agent drawer"
              className={`hidden md:inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11.5px] font-medium transition-colors ${
                rightDrawerOpen
                  ? 'bg-indigo-600 text-white hover:bg-indigo-500'
                  : 'border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span className="hidden lg:inline">Agent</span>
              <PanelRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </header>

        {/* Main 3-Pane Workspace (Desktop) / Tabbed View (Mobile) */}
        <div className="relative flex flex-1 overflow-hidden">
          {/* Left Sidebar */}
          <div
            className={`${
              mobileTab === 'boards' ? 'flex w-full' : 'hidden'
            } md:flex md:shrink-0 transition-all duration-200 ${
              leftSidebarOpen ? 'md:w-[260px]' : 'md:w-0 md:overflow-hidden'
            }`}
          >
            <WorkspaceSidebar />
          </div>

          {/* Central Canvas */}
          <main
            className={`${
              mobileTab === 'canvas' ? 'flex' : 'hidden'
            } md:flex relative flex-1 min-w-0 h-full`}
          >
            <StrategyCanvas
              onFitViewRef={(fn) => {
                fitViewFnRef.current = fn;
              }}
            />
          </main>

          {/* Right Agent Drawer */}
          <div
            className={`${
              mobileTab === 'agent' ? 'flex w-full' : 'hidden'
            } md:flex md:shrink-0 transition-all duration-200 ${
              rightDrawerOpen ? 'md:w-[348px] lg:w-[372px]' : 'md:w-0 md:overflow-hidden'
            }`}
          >
            <AgentDrawer
              externalPrompt={externalPrompt}
              onConsumeExternalPrompt={() => setExternalPrompt(null)}
              onFocusCanvas={() => fitViewFnRef.current()}
            />
          </div>
        </div>

        {/* Mobile Bottom Tab Bar */}
        <nav className="md:hidden pb-safe flex shrink-0 items-center justify-around border-t border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md">
          {[
            { id: 'boards' as const, label: 'Boards', icon: FolderKanban },
            { id: 'canvas' as const, label: 'Canvas', icon: MapIcon },
            { id: 'agent' as const, label: 'Agent', icon: Sparkles },
          ].map((item) => {
            const Icon = item.icon;
            const active = mobileTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setMobileTab(item.id)}
                className={`flex flex-1 flex-col items-center gap-0.5 py-2 text-[10.5px] font-medium transition-colors ${
                  active
                    ? 'text-indigo-600 dark:text-indigo-400'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Modals & Overlays */}
        <SettingsModal />
        <CommandPalette
          onFitView={() => fitViewFnRef.current()}
          onRunAgentPrompt={(prompt) => setExternalPrompt(prompt)}
        />

        {/* Toast Notification */}
        {toast && (
          <div className="fixed left-1/2 top-14 z-50 -translate-x-1/2 animate-fade-in pointer-events-none">
            <div
              className={`rounded-full px-3.5 py-1.5 text-[12px] font-medium shadow-float border ${
                toast.tone === 'success'
                  ? 'bg-emerald-900 text-emerald-50 border-emerald-700'
                  : toast.tone === 'warn'
                    ? 'bg-amber-900 text-amber-50 border-amber-700'
                    : 'bg-slate-900 text-slate-50 border-slate-700 dark:bg-slate-100 dark:text-slate-900'
              }`}
            >
              {toast.message}
            </div>
          </div>
        )}
      </div>

      {/* Print-ready PDF Brief */}
      <PrintBriefView />
    </ReactFlowProvider>
  );
}
