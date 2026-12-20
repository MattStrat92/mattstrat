import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Background,
  BackgroundVariant,
  Controls,
  MarkerType,
  MiniMap,
  ReactFlow,
  SelectionMode,
  useReactFlow,
  type EdgeTypes,
  type NodeTypes,
} from '@xyflow/react';
import {
  Download,
  FileCode2,
  FileImage,
  FileText,
  Frame,
  Grid3X3,
  LayoutGrid,
  Link2,
  List,
  Map as MapIcon,
  Plus,
  Printer,
  Redo2,
  Sparkles,
  StickyNote,
  Undo2,
  Wand2,
} from 'lucide-react';
import { useMattStratStore } from '../../store/useMattStratStore';
import { CATEGORY_META, CATEGORY_ORDER } from '../../constants/strategy';
import { FRAMEWORK_TEMPLATES } from '../../constants/frameworks';
import type {
  EdgeStyleMode,
  FrameworkTemplateId,
  NodeCategory,
  StrategyEdge,
  StrategyNode,
} from '../../types/strategy';
import { StickyNode } from './StickyNode';
import { FrameworkNode } from './FrameworkNode';
import { SourceNode } from './SourceNode';
import { GroupNode } from './GroupNode';
import { LabeledEdge } from './LabeledEdge';
import {
  boardToMarkdown,
  downloadBlob,
  exportCanvasAsPng,
  exportCanvasAsSvg,
  slugify,
} from '../../utils/export';

const nodeTypes: NodeTypes = {
  sticky: StickyNode,
  framework: FrameworkNode,
  source: SourceNode,
  group: GroupNode,
};

const edgeTypes: EdgeTypes = {
  labeled: LabeledEdge,
};

interface StrategyCanvasProps {
  onFitViewRef?: (fn: () => void) => void;
}

export function StrategyCanvas({ onFitViewRef }: StrategyCanvasProps) {
  const nodes = useMattStratStore((s) => s.nodes);
  const edges = useMattStratStore((s) => s.edges);
  const boards = useMattStratStore((s) => s.boards);
  const activeBoardId = useMattStratStore((s) => s.activeBoardId);
  const snapToGrid = useMattStratStore((s) => s.snapToGrid);
  const edgeStyle = useMattStratStore((s) => s.edgeStyle);
  const showMinimap = useMattStratStore((s) => s.showMinimap);
  const darkMode = useMattStratStore((s) => s.darkMode);
  const pastLen = useMattStratStore((s) => s.past.length);
  const futureLen = useMattStratStore((s) => s.future.length);

  const onNodesChange = useMattStratStore((s) => s.onNodesChange);
  const onEdgesChange = useMattStratStore((s) => s.onEdgesChange);
  const onConnect = useMattStratStore((s) => s.onConnect);
  const addStickyNode = useMattStratStore((s) => s.addStickyNode);
  const addFrameworkNode = useMattStratStore((s) => s.addFrameworkNode);
  const addSourceNode = useMattStratStore((s) => s.addSourceNode);
  const addGroupNode = useMattStratStore((s) => s.addGroupNode);
  const updateNodeData = useMattStratStore((s) => s.updateNodeData);
  const setSnapToGrid = useMattStratStore((s) => s.setSnapToGrid);
  const setEdgeStyle = useMattStratStore((s) => s.setEdgeStyle);
  const setShowMinimap = useMattStratStore((s) => s.setShowMinimap);
  const cleanUpLayout = useMattStratStore((s) => s.cleanUpLayout);
  const undo = useMattStratStore((s) => s.undo);
  const redo = useMattStratStore((s) => s.redo);
  const pushHistory = useMattStratStore((s) => s.pushHistory);
  const showToast = useMattStratStore((s) => s.showToast);

  const { fitView, screenToFlowPosition } = useReactFlow();
  const canvasWrapRef = useRef<HTMLDivElement>(null);

  const [stickyMenuOpen, setStickyMenuOpen] = useState(false);
  const [fwMenuOpen, setFwMenuOpen] = useState(false);
  const [exportMenuOpen, setExportMenuOpen] = useState(false);
  const [mobileListView, setMobileListView] = useState(false);

  const activeBoard = useMemo(
    () => boards.find((b) => b.id === activeBoardId) ?? boards[0],
    [boards, activeBoardId]
  );

  const selectedCount = useMemo(
    () => nodes.filter((n) => n.selected && n.type !== 'group').length,
    [nodes]
  );

  useEffect(() => {
    if (onFitViewRef) {
      onFitViewRef(() => fitView({ padding: 0.2, duration: 280 }));
    }
  }, [fitView, onFitViewRef]);

  // Fit view when switching boards
  useEffect(() => {
    const t = setTimeout(() => {
      fitView({ padding: 0.2, duration: 220 });
    }, 60);
    return () => clearTimeout(t);
  }, [activeBoardId, fitView]);

  const closeMenus = () => {
    setStickyMenuOpen(false);
    setFwMenuOpen(false);
    setExportMenuOpen(false);
  };

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      const flowPos = screenToFlowPosition({ x: e.clientX, y: e.clientY });

      // Dropped framework template from left sidebar
      const templateId = e.dataTransfer.getData('application/mattstrat-framework') as FrameworkTemplateId;
      if (templateId) {
        addFrameworkNode(templateId, flowPos);
        return;
      }

      // Dropped sticky category from left sidebar
      const stickyCat = e.dataTransfer.getData('application/mattstrat-sticky') as NodeCategory;
      if (stickyCat) {
        addStickyNode({ category: stickyCat, position: flowPos });
        return;
      }

      // Dropped URL text
      const textUrl = e.dataTransfer.getData('text/uri-list') || e.dataTransfer.getData('text/plain');
      if (textUrl && /^https?:\/\//i.test(textUrl.trim())) {
        addSourceNode({
          title: 'Web Source',
          sourceType: 'url',
          url: textUrl.trim(),
          position: flowPos,
        });
        return;
      }

      // Dropped external file
      const file = e.dataTransfer.files?.[0];
      if (!file) return;
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = () => {
          addSourceNode({
            title: file.name,
            sourceType: 'image',
            fileName: file.name,
            mediaDataUrl: typeof reader.result === 'string' ? reader.result : undefined,
            position: flowPos,
          });
        };
        reader.readAsDataURL(file);
      } else if (
        file.type.startsWith('text/') ||
        file.name.endsWith('.md') ||
        file.name.endsWith('.txt')
      ) {
        const reader = new FileReader();
        reader.onload = () => {
          addSourceNode({
            title: file.name,
            sourceType: 'file',
            fileName: file.name,
            content: typeof reader.result === 'string' ? reader.result.slice(0, 2400) : '',
            position: flowPos,
          });
        };
        reader.readAsText(file);
      } else {
        addSourceNode({
          title: file.name,
          sourceType: 'file',
          fileName: file.name,
          content: `Attached ${file.name} (${Math.max(1, Math.round(file.size / 1024))} KB).`,
          position: flowPos,
        });
      }
    },
    [screenToFlowPosition, addFrameworkNode, addStickyNode, addSourceNode]
  );

  const styledEdges = useMemo<StrategyEdge[]>(
    () =>
      edges.map((e) => ({
        ...e,
        type: 'labeled',
        markerEnd: {
          type: MarkerType.ArrowClosed,
          width: 16,
          height: 16,
          color: e.selected ? '#6366f1' : '#94a3b8',
        },
      })),
    [edges]
  );

  const handleCycleEdgeStyle = () => {
    const order: EdgeStyleMode[] = ['bezier', 'smoothstep', 'straight'];
    const next = order[(order.indexOf(edgeStyle) + 1) % order.length];
    setEdgeStyle(next);
    showToast(
      `Connector style: ${next === 'smoothstep' ? 'Orthogonal' : next === 'bezier' ? 'Bezier' : 'Straight'}`
    );
  };

  const handleExportPng = async () => {
    closeMenus();
    if (!canvasWrapRef.current) return;
    try {
      await exportCanvasAsPng(canvasWrapRef.current, activeBoard.name, darkMode);
      showToast('Exported canvas as PNG', 'success');
    } catch {
      showToast('Could not export PNG — try zooming out or use SVG/Markdown.', 'warn');
    }
  };

  const handleExportSvg = async () => {
    closeMenus();
    if (!canvasWrapRef.current) return;
    try {
      await exportCanvasAsSvg(canvasWrapRef.current, activeBoard.name, darkMode);
      showToast('Exported canvas as SVG', 'success');
    } catch {
      showToast('Could not export SVG.', 'warn');
    }
  };

  const handleExportMarkdown = (selectedOnly = false) => {
    closeMenus();
    const md = boardToMarkdown(activeBoard, nodes, edges, selectedOnly);
    downloadBlob(md, `${slugify(activeBoard.name)}.md`, 'text/markdown');
    showToast(selectedOnly ? 'Exported selection as Markdown' : 'Exported brief as Markdown', 'success');
  };

  const handleExportJson = () => {
    closeMenus();
    const payload = JSON.stringify(
      { ...activeBoard, nodes, edges, exportedAt: new Date().toISOString() },
      null,
      2
    );
    downloadBlob(payload, `${slugify(activeBoard.name)}.mattstrat.json`, 'application/json');
    showToast('Downloaded JSON backup', 'success');
  };

  const handlePrintPdf = () => {
    closeMenus();
    window.print();
  };

  const handleAddCenterSticky = (category: NodeCategory) => {
    closeMenus();
    const center = canvasWrapRef.current
      ? screenToFlowPosition({
          x: window.innerWidth * 0.45,
          y: window.innerHeight * 0.42,
        })
      : { x: 200, y: 160 };
    addStickyNode({ category, position: center });
  };

  const handleCleanUp = () => {
    cleanUpLayout();
    setTimeout(() => fitView({ padding: 0.18, duration: 300 }), 80);
  };

  return (
    <div
      ref={canvasWrapRef}
      className="relative h-full w-full bg-slate-50 dark:bg-slate-950 overflow-hidden"
      onClick={closeMenus}
    >
      {/* Mobile View Mode Toggle */}
      <div className="no-export md:hidden absolute right-3 top-3 z-20 flex items-center rounded-lg border border-slate-200 dark:border-slate-700 bg-white/90 dark:bg-slate-900/90 p-0.5 shadow-card backdrop-blur">
        <button
          type="button"
          onClick={() => setMobileListView(false)}
          className={`flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium ${
            !mobileListView
              ? 'bg-slate-900 text-white dark:bg-indigo-500'
              : 'text-slate-600 dark:text-slate-300'
          }`}
        >
          <MapIcon className="h-3 w-3" /> Canvas
        </button>
        <button
          type="button"
          onClick={() => setMobileListView(true)}
          className={`flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium ${
            mobileListView
              ? 'bg-slate-900 text-white dark:bg-indigo-500'
              : 'text-slate-600 dark:text-slate-300'
          }`}
        >
          <List className="h-3 w-3" /> Cards
        </button>
      </div>

      {/* Streamlined Mobile Card View */}
      {mobileListView ? (
        <div className="md:hidden h-full overflow-y-auto px-4 pb-28 pt-14 space-y-3">
          <div className="flex flex-wrap gap-1.5 pb-1">
            {CATEGORY_ORDER.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => addStickyNode({ category: cat })}
                className="flex items-center gap-1.5 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1 text-[11px] font-medium text-slate-700 dark:text-slate-200 shadow-sm"
              >
                <span className={`h-2 w-2 rounded-full ${CATEGORY_META[cat].dotColor}`} />
                + {CATEGORY_META[cat].shortLabel}
              </button>
            ))}
          </div>

          {nodes
            .filter((n) => n.data.kind !== 'group')
            .map((node) => {
              if (node.data.kind === 'sticky') {
                const meta = CATEGORY_META[node.data.category];
                return (
                  <div
                    key={node.id}
                    className={`rounded-xl border p-3.5 shadow-card ${meta.cardBg} ${meta.cardBorder}`}
                  >
                    <div className="mb-1.5 flex items-center gap-1.5">
                      <span className={`h-2 w-2 rounded-full ${meta.dotColor}`} />
                      <span className={`text-[10px] font-semibold uppercase tracking-wider ${meta.badgeText}`}>
                        {node.data.subtype}
                      </span>
                    </div>
                    <input
                      type="text"
                      value={node.data.title}
                      onChange={(e) => updateNodeData(node.id, { title: e.target.value })}
                      className="w-full bg-transparent text-[14px] font-semibold text-slate-900 dark:text-slate-100 outline-none"
                    />
                    <textarea
                      value={node.data.body}
                      onChange={(e) => updateNodeData(node.id, { body: e.target.value })}
                      rows={2}
                      placeholder="Add detail…"
                      className="mt-1 w-full resize-none bg-transparent text-[12.5px] text-slate-600 dark:text-slate-300 outline-none"
                    />
                  </div>
                );
              }
              if (node.data.kind === 'framework') {
                return (
                  <div
                    key={node.id}
                    className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-3.5 shadow-card space-y-2"
                  >
                    <div className="flex items-center gap-2">
                      <LayoutGrid className="h-4 w-4 text-indigo-500" />
                      <span className="text-[13px] font-semibold">{node.data.title}</span>
                    </div>
                    {node.data.sections.map((sec) => (
                      <div key={sec.id} className="rounded-lg bg-slate-50 dark:bg-slate-800/60 p-2">
                        <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                          {sec.label}
                        </div>
                        <p className="mt-0.5 text-[12px] text-slate-700 dark:text-slate-200">
                          {sec.content || sec.placeholder}
                        </p>
                      </div>
                    ))}
                  </div>
                );
              }
              return null;
            })}
        </div>
      ) : (
        <ReactFlow<StrategyNode, StrategyEdge>
          nodes={nodes}
          edges={styledEdges}
          nodeTypes={nodeTypes}
          edgeTypes={edgeTypes}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          onNodeDragStart={() => pushHistory()}
          onDrop={handleDrop}
          onDragOver={(e) => e.preventDefault()}
          snapToGrid={snapToGrid}
          snapGrid={[20, 20]}
          selectionMode={SelectionMode.Partial}
          panOnScroll
          panOnDrag={[1, 2]}
          selectionOnDrag
          minZoom={0.2}
          maxZoom={2}
          deleteKeyCode={['Backspace', 'Delete']}
          fitView
          fitViewOptions={{ padding: 0.2 }}
          proOptions={{ hideAttribution: true }}
          colorMode={darkMode ? 'dark' : 'light'}
        >
          <Background
            variant={BackgroundVariant.Dots}
            gap={20}
            size={1.25}
            color={darkMode ? '#293548' : '#cbd5e1'}
          />
          <Controls
            position="bottom-left"
            showInteractive={false}
            className="hidden md:flex !mb-20 !ml-4"
          />
          {showMinimap && (
            <MiniMap
              position="bottom-right"
              className="hidden lg:block !mb-20 !mr-4"
              pannable
              zoomable
              nodeColor={(n) => {
                const d = n.data as StrategyNode['data'];
                if (d.kind === 'framework') return '#6366f1';
                if (d.kind === 'group') return 'rgba(148,163,184,0.25)';
                if (d.kind === 'sticky' || d.kind === 'source') {
                  return CATEGORY_META[d.category]?.hex ?? '#64748b';
                }
                return '#64748b';
              }}
            />
          )}
        </ReactFlow>
      )}

      {/* Subtle Selection Pill */}
      {selectedCount > 0 && !mobileListView && (
        <div className="no-export absolute left-1/2 top-3 z-20 -translate-x-1/2 animate-fade-in">
          <div className="flex items-center gap-2 rounded-full border border-indigo-200 dark:border-indigo-800 bg-white/95 dark:bg-slate-900/95 px-3 py-1 text-[11px] font-medium text-indigo-700 dark:text-indigo-300 shadow-card backdrop-blur">
            <Sparkles className="h-3 w-3" />
            <span>{selectedCount} selected</span>
            <span className="text-slate-300 dark:text-slate-600">|</span>
            <button
              type="button"
              onClick={() => handleExportMarkdown(true)}
              className="hover:underline"
            >
              Export MD
            </button>
          </div>
        </div>
      )}

      {/* Floating Bottom Tactical Toolbar */}
      <div className="no-export absolute bottom-4 left-1/2 z-30 -translate-x-1/2 max-w-[96vw]">
        <div
          onClick={(e) => e.stopPropagation()}
          className="flex items-center gap-1 rounded-2xl border border-slate-200/90 dark:border-slate-700/80 bg-white/95 dark:bg-slate-900/95 p-1.5 shadow-float backdrop-blur-md"
        >
          {/* Add Sticky Node + Category Picker */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setStickyMenuOpen((v) => !v);
                setFwMenuOpen(false);
                setExportMenuOpen(false);
              }}
              className="flex items-center gap-1.5 rounded-xl bg-slate-900 px-3 py-2 text-[12px] font-medium text-white hover:bg-slate-800 dark:bg-indigo-600 dark:hover:bg-indigo-500 transition-colors"
              title="Add Thought Card (N)"
            >
              <StickyNote className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Card</span>
              <Plus className="h-3 w-3 opacity-75" />
            </button>

            {stickyMenuOpen && (
              <div className="absolute bottom-12 left-0 w-56 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-1.5 shadow-float animate-fade-in">
                <div className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  Add Colour-Coded Card
                </div>
                {CATEGORY_ORDER.map((cat) => {
                  const meta = CATEGORY_META[cat];
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => handleAddCenterSticky(cat)}
                      className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-[12px] hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                    >
                      <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${meta.dotColor}`} />
                      <div className="min-w-0">
                        <div className="font-medium text-slate-800 dark:text-slate-100 truncate">
                          {meta.shortLabel}
                        </div>
                        <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                          {meta.label}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Add Framework Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setFwMenuOpen((v) => !v);
                setStickyMenuOpen(false);
                setExportMenuOpen(false);
              }}
              className="flex items-center gap-1.5 rounded-xl px-2.5 py-2 text-[12px] font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              title="Drop Strategic Framework"
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Framework</span>
            </button>

            {fwMenuOpen && (
              <div className="absolute bottom-12 left-0 w-72 max-h-80 overflow-y-auto rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-1.5 shadow-float animate-fade-in">
                <div className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  Strategic Framework Templates
                </div>
                {FRAMEWORK_TEMPLATES.map((tpl) => (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => {
                      addFrameworkNode(tpl.id);
                      closeMenus();
                    }}
                    className="flex w-full flex-col rounded-lg px-2.5 py-2 text-left hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                  >
                    <span className="text-[12px] font-medium text-slate-800 dark:text-slate-100">
                      {tpl.name}
                    </span>
                    <span className="text-[10.5px] text-slate-500 dark:text-slate-400">
                      {tpl.shortDesc}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Add Source & Frame */}
          <button
            type="button"
            onClick={() => addSourceNode({ title: 'Source Note', sourceType: 'note' })}
            className="flex items-center gap-1.5 rounded-xl px-2.5 py-2 text-[12px] font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            title="Add Source / URL / File Node"
          >
            <Link2 className="h-3.5 w-3.5" />
            <span className="hidden md:inline">Source</span>
          </button>

          <button
            type="button"
            onClick={() => addGroupNode('Strategic Frame', 'insight')}
            className="hidden sm:flex items-center gap-1.5 rounded-xl px-2.5 py-2 text-[12px] font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            title="Add Frame / Section Group"
          >
            <Frame className="h-3.5 w-3.5" />
            <span className="hidden lg:inline">Frame</span>
          </button>

          <div className="mx-0.5 h-5 w-px bg-slate-200 dark:bg-slate-700" />

          {/* Layout & Visual Toggles */}
          <button
            type="button"
            onClick={handleCleanUp}
            className="rounded-xl p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
            title="Clean Up (auto-layout)"
          >
            <Wand2 className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={() => setSnapToGrid(!snapToGrid)}
            className={`hidden sm:inline-flex rounded-xl p-2 transition-colors ${
              snapToGrid
                ? 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/70 dark:text-indigo-400'
                : 'text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800'
            }`}
            title="Toggle Snap-to-Grid (G)"
          >
            <Grid3X3 className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={handleCycleEdgeStyle}
            className="hidden md:inline-flex rounded-xl px-2 py-1.5 text-[11px] font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            title="Switch connector line style"
          >
            {edgeStyle === 'bezier' ? 'Curve' : edgeStyle === 'smoothstep' ? 'Ortho' : 'Line'}
          </button>

          <button
            type="button"
            onClick={() => setShowMinimap(!showMinimap)}
            className={`hidden lg:inline-flex rounded-xl p-2 transition-colors ${
              showMinimap
                ? 'bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-slate-100'
                : 'text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
            title="Toggle Minimap"
          >
            <MapIcon className="h-3.5 w-3.5" />
          </button>

          <div className="mx-0.5 h-5 w-px bg-slate-200 dark:bg-slate-700" />

          {/* Undo / Redo */}
          <button
            type="button"
            onClick={undo}
            disabled={pastLen === 0}
            className="rounded-xl p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30 transition-colors"
            title="Undo (Cmd/Ctrl+Z)"
          >
            <Undo2 className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={redo}
            disabled={futureLen === 0}
            className="rounded-xl p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30 transition-colors"
            title="Redo (Cmd/Ctrl+Shift+Z)"
          >
            <Redo2 className="h-3.5 w-3.5" />
          </button>

          {/* Export Menu */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setExportMenuOpen((v) => !v);
                setStickyMenuOpen(false);
                setFwMenuOpen(false);
              }}
              className="flex items-center gap-1.5 rounded-xl px-2.5 py-2 text-[12px] font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              title="Export board"
            >
              <Download className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Export</span>
            </button>

            {exportMenuOpen && (
              <div className="absolute bottom-12 right-0 w-52 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-1.5 shadow-float animate-fade-in">
                <button
                  type="button"
                  onClick={handleExportPng}
                  className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-[12px] text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <FileImage className="h-3.5 w-3.5 text-slate-500" /> Export as PNG
                </button>
                <button
                  type="button"
                  onClick={handleExportSvg}
                  className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-[12px] text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <FileCode2 className="h-3.5 w-3.5 text-slate-500" /> Export as SVG
                </button>
                <button
                  type="button"
                  onClick={() => handleExportMarkdown(false)}
                  className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-[12px] text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <FileText className="h-3.5 w-3.5 text-slate-500" /> Brief as Markdown
                </button>
                <button
                  type="button"
                  onClick={handlePrintPdf}
                  className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-[12px] text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <Printer className="h-3.5 w-3.5 text-slate-500" /> Print-Ready PDF
                </button>
                <div className="my-1 h-px bg-slate-100 dark:bg-slate-800" />
                <button
                  type="button"
                  onClick={handleExportJson}
                  className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-[12px] text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <Download className="h-3.5 w-3.5 text-slate-500" /> JSON Backup
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
