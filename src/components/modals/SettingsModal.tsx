import { RotateCcw, Sparkles, X } from 'lucide-react';
import { useMattStratStore } from '../../store/useMattStratStore';
import { DEFAULT_SYSTEM_RULES } from '../../constants/strategy';

export function SettingsModal() {
  const open = useMattStratStore((s) => s.settingsOpen);
  const setOpen = useMattStratStore((s) => s.setSettingsOpen);
  const aiConfig = useMattStratStore((s) => s.aiConfig);
  const updateAIConfig = useMattStratStore((s) => s.updateAIConfig);
  const showToast = useMattStratStore((s) => s.showToast);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-sm animate-fade-in"
      onClick={() => setOpen(false)}
    >
      <div
        className="w-full max-w-lg rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-float overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-200/80 dark:border-slate-800 px-5 py-3.5">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-indigo-500" />
            <h2 className="text-[14px] font-semibold text-slate-900 dark:text-slate-100">
              MattStrat AI & Tone Settings
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[75vh] overflow-y-auto p-5 space-y-4">
          <div className="rounded-xl border border-slate-200/80 dark:border-slate-700/70 bg-slate-50/70 dark:bg-slate-800/50 p-3 text-[11.5px] leading-relaxed text-slate-600 dark:text-slate-300">
            Keys and custom rules are stored strictly locally in your browser via IndexedDB. Without an API key, MattStrat runs its built-in <strong>Local Strategist</strong> analyser offline so every canvas action keeps working.
          </div>

          <div className="space-y-1.5">
            <label className="text-[11.5px] font-semibold text-slate-700 dark:text-slate-200">
              Gemini API Key
            </label>
            <input
              type="password"
              value={aiConfig.apiKey}
              onChange={(e) => updateAIConfig({ apiKey: e.target.value })}
              placeholder="AIza… (or set VITE_GEMINI_API_KEY at build time)"
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-[12.5px] outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-[11.5px] font-semibold text-slate-700 dark:text-slate-200">
                Gemini Model
              </label>
              <select
                value={aiConfig.model}
                onChange={(e) => updateAIConfig({ model: e.target.value })}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-[12.5px] outline-none focus:border-indigo-500"
              >
                <option value="gemini-2.0-flash">gemini-2.0-flash (fast)</option>
                <option value="gemini-2.5-flash">gemini-2.5-flash</option>
                <option value="gemini-2.5-pro">gemini-2.5-pro (deep rigour)</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-[11.5px] font-semibold text-slate-700 dark:text-slate-200">
                Optional Proxy Endpoint
              </label>
              <input
                type="url"
                value={aiConfig.proxyUrl}
                onChange={(e) => updateAIConfig({ proxyUrl: e.target.value })}
                placeholder="https://your-worker/api/strat"
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-[12.5px] outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-[11.5px] font-semibold text-slate-700 dark:text-slate-200">
                System Tone & Editorial Rules
              </label>
              <button
                type="button"
                onClick={() => updateAIConfig({ customRules: DEFAULT_SYSTEM_RULES })}
                className="inline-flex items-center gap-1 text-[11px] font-medium text-indigo-600 hover:text-indigo-700 dark:text-indigo-400"
              >
                <RotateCcw className="h-3 w-3" /> Reset default
              </button>
            </div>
            <textarea
              value={aiConfig.customRules}
              onChange={(e) => updateAIConfig({ customRules: e.target.value })}
              rows={6}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 p-3 text-[11.5px] leading-relaxed font-mono outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          <div className="border-t border-slate-100 dark:border-slate-800 pt-3">
            <div className="mb-2 text-[10.5px] font-semibold uppercase tracking-wider text-slate-400">
              Keyboard Shortcuts
            </div>
            <div className="grid grid-cols-2 gap-1.5 text-[11.5px] text-slate-600 dark:text-slate-300">
              {[
                ['N', 'New card'],
                ['⌘/Ctrl + K', 'Command / AI prompt'],
                ['Shift + 1', 'Fit canvas view'],
                ['G', 'Toggle snap-to-grid'],
                ['Backspace', 'Delete selected'],
                ['⌘/Ctrl + Z', 'Undo / Shift+Z redo'],
              ].map(([key, label]) => (
                <div key={key} className="flex items-center justify-between gap-2 rounded-lg bg-slate-50 dark:bg-slate-800/50 px-2.5 py-1.5">
                  <span>{label}</span>
                  <kbd className="rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-1.5 py-0.5 text-[10px] font-mono font-semibold text-slate-700 dark:text-slate-200">
                    {key}
                  </kbd>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-slate-200/80 dark:border-slate-800 px-5 py-3">
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              showToast('Settings saved locally', 'success');
            }}
            className="rounded-xl bg-slate-900 dark:bg-indigo-600 px-4 py-2 text-[12px] font-semibold text-white hover:bg-slate-800 dark:hover:bg-indigo-500 transition-colors"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
