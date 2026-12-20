import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import {
  applyNodeChanges,
  applyEdgeChanges,
  addEdge,
  type NodeChange,
  type EdgeChange,
  type Connection,
} from '@xyflow/react';
import type {
  AIConfig,
  AgentMessage,
  AgentMode,
  AgentScope,
  BoardRecord,
  CanvasMutations,
  EdgeStyleMode,
  FrameworkTemplateId,
  HistorySnapshot,
  NodeCategory,
  StickySubtype,
  StrategyEdge,
  StrategyNode,
} from '../types/strategy';
import { createSeedBoards } from '../constants/seeds';
import { createFrameworkNodeData } from '../constants/frameworks';
import { CATEGORY_META, DEFAULT_SYSTEM_RULES } from '../constants/strategy';
import { idbStorage } from '../utils/storage';
import { uid } from '../utils/uid';
import { computeAutoLayout, findOpenSpawnOrigin } from '../utils/layout';

const MAX_HISTORY = 40;

export interface WorkspaceSlice {
  boards: BoardRecord[];
  activeBoardId: string;
  createBoard: (name: string, description?: string) => string;
  switchBoard: (boardId: string) => void;
  renameBoard: (boardId: string, name: string) => void;
  updateBoardDescription: (boardId: string, description: string) => void;
  duplicateBoard: (boardId: string) => string;
  deleteBoard: (boardId: string) => void;
  importBoardJson: (jsonText: string) => { ok: boolean; message: string };
}

export interface CanvasSlice {
  nodes: StrategyNode[];
  edges: StrategyEdge[];
  snapToGrid: boolean;
  edgeStyle: EdgeStyleMode;
  showMinimap: boolean;
  past: HistorySnapshot[];
  future: HistorySnapshot[];
  onNodesChange: (changes: NodeChange<StrategyNode>[]) => void;
  onEdgesChange: (changes: EdgeChange<StrategyEdge>[]) => void;
  onConnect: (connection: Connection) => void;
  pushHistory: () => void;
  undo: () => void;
  redo: () => void;
  addStickyNode: (opts?: {
    category?: NodeCategory;
    subtype?: StickySubtype;
    title?: string;
    body?: string;
    position?: { x: number; y: number };
    createdBy?: 'user' | 'agent';
  }) => string;
  addFrameworkNode: (
    templateId: FrameworkTemplateId,
    position?: { x: number; y: number },
    prefill?: Record<string, string>
  ) => string;
  addSourceNode: (opts?: {
    title?: string;
    sourceType?: 'url' | 'note' | 'image' | 'file';
    url?: string;
    fileName?: string;
    mediaDataUrl?: string;
    content?: string;
    position?: { x: number; y: number };
  }) => string;
  addGroupNode: (title?: string, accent?: NodeCategory) => string;
  updateNodeData: (nodeId: string, patch: Record<string, unknown>) => void;
  updateFrameworkSection: (nodeId: string, sectionId: string, content: string) => void;
  updateEdgeData: (edgeId: string, patch: { label?: string; styleMode?: EdgeStyleMode; animated?: boolean }) => void;
  deleteSelected: () => void;
  duplicateSelected: () => void;
  deleteNodeById: (nodeId: string) => void;
  deleteEdgeById: (edgeId: string) => void;
  setSnapToGrid: (snap: boolean) => void;
  setEdgeStyle: (style: EdgeStyleMode) => void;
  setShowMinimap: (show: boolean) => void;
  cleanUpLayout: () => void;
  applyMutations: (mutations: CanvasMutations) => { createdNodeIds: string[] };
}

export interface AgentSlice {
  activeMode: AgentMode;
  activeScope: AgentScope;
  isGenerating: boolean;
  aiConfig: AIConfig;
  setActiveMode: (mode: AgentMode) => void;
  setActiveScope: (scope: AgentScope) => void;
  setIsGenerating: (val: boolean) => void;
  updateAIConfig: (patch: Partial<AIConfig>) => void;
  appendMessage: (msg: AgentMessage) => void;
  markMutationApplied: (messageId: string) => void;
  clearChat: () => void;
}

export interface UISlice {
  darkMode: boolean;
  leftSidebarOpen: boolean;
  rightDrawerOpen: boolean;
  settingsOpen: boolean;
  commandOpen: boolean;
  toast: { id: number; message: string; tone?: 'default' | 'success' | 'warn' } | null;
  mobileTab: 'boards' | 'canvas' | 'agent';
  toggleDarkMode: () => void;
  setLeftSidebarOpen: (open: boolean) => void;
  setRightDrawerOpen: (open: boolean) => void;
  setSettingsOpen: (open: boolean) => void;
  setCommandOpen: (open: boolean) => void;
  setMobileTab: (tab: 'boards' | 'canvas' | 'agent') => void;
  showToast: (message: string, tone?: 'default' | 'success' | 'warn') => void;
  clearToast: () => void;
}

export type MattStratState = WorkspaceSlice & CanvasSlice & AgentSlice & UISlice;

function syncActiveBoard(
  boards: BoardRecord[],
  activeBoardId: string,
  nodes: StrategyNode[],
  edges: StrategyEdge[],
  chat?: AgentMessage[]
): BoardRecord[] {
  const now = Date.now();
  return boards.map((b) =>
    b.id === activeBoardId
      ? {
          ...b,
          nodes,
          edges,
          chat: chat ?? b.chat,
          updatedAt: now,
        }
      : b
  );
}

const seedBoards = createSeedBoards();
const initialBoard = seedBoards[0];

export const useMattStratStore = create<MattStratState>()(
  persist(
    (set, get) => ({
      // Workspace
      boards: seedBoards,
      activeBoardId: initialBoard.id,

      // Canvas (mirror of active board for crisp React Flow reactivity)
      nodes: initialBoard.nodes,
      edges: initialBoard.edges,
      snapToGrid: true,
      edgeStyle: 'bezier',
      showMinimap: true,
      past: [],
      future: [],

      // Agent
      activeMode: 'stress_test',
      activeScope: 'board',
      isGenerating: false,
      aiConfig: {
        apiKey: '',
        model: 'gemini-2.0-flash',
        proxyUrl: '',
        customRules: DEFAULT_SYSTEM_RULES,
      },

      // UI
      darkMode: false,
      leftSidebarOpen: true,
      rightDrawerOpen: true,
      settingsOpen: false,
      commandOpen: false,
      toast: null,
      mobileTab: 'canvas',

      // ---------------- Workspace Actions ----------------
      createBoard: (name, description = '') => {
        const id = uid('board');
        const now = Date.now();
        const freshNodes: StrategyNode[] = [
          {
            id: uid('n'),
            type: 'sticky',
            position: { x: 100, y: 120 },
            data: {
              kind: 'sticky',
              title: 'Core Brief / Context',
              body: 'Capture the commercial challenge, target market or question to solve.',
              category: 'context',
              subtype: 'Context',
            },
          },
        ];
        const newBoard: BoardRecord = {
          id,
          name: name.trim() || 'Untitled Strategy Board',
          description,
          nodes: freshNodes,
          edges: [],
          chat: [],
          createdAt: now,
          updatedAt: now,
        };
        set((state) => {
          const savedBoards = syncActiveBoard(
            state.boards,
            state.activeBoardId,
            state.nodes,
            state.edges
          );
          return {
            boards: [newBoard, ...savedBoards],
            activeBoardId: id,
            nodes: freshNodes,
            edges: [],
            past: [],
            future: [],
          };
        });
        get().showToast(`Created "${newBoard.name}"`, 'success');
        return id;
      },

      switchBoard: (boardId) => {
        const state = get();
        if (boardId === state.activeBoardId) return;
        const target = state.boards.find((b) => b.id === boardId);
        if (!target) return;
        const savedBoards = syncActiveBoard(
          state.boards,
          state.activeBoardId,
          state.nodes,
          state.edges
        );
        set({
          boards: savedBoards,
          activeBoardId: target.id,
          nodes: target.nodes,
          edges: target.edges,
          past: [],
          future: [],
          mobileTab: 'canvas',
        });
      },

      renameBoard: (boardId, name) => {
        const trimmed = name.trim();
        if (!trimmed) return;
        set((state) => ({
          boards: state.boards.map((b) =>
            b.id === boardId ? { ...b, name: trimmed, updatedAt: Date.now() } : b
          ),
        }));
      },

      updateBoardDescription: (boardId, description) => {
        set((state) => ({
          boards: state.boards.map((b) =>
            b.id === boardId ? { ...b, description, updatedAt: Date.now() } : b
          ),
        }));
      },

      duplicateBoard: (boardId) => {
        const state = get();
        const savedBoards = syncActiveBoard(
          state.boards,
          state.activeBoardId,
          state.nodes,
          state.edges
        );
        const orig = savedBoards.find((b) => b.id === boardId);
        if (!orig) return state.activeBoardId;
        const id = uid('board');
        const now = Date.now();
        const clone: BoardRecord = {
          ...JSON.parse(JSON.stringify(orig)),
          id,
          name: `${orig.name} (Copy)`,
          createdAt: now,
          updatedAt: now,
        };
        set({
          boards: [clone, ...savedBoards],
          activeBoardId: id,
          nodes: clone.nodes,
          edges: clone.edges,
          past: [],
          future: [],
        });
        get().showToast(`Duplicated "${orig.name}"`, 'success');
        return id;
      },

      deleteBoard: (boardId) => {
        const state = get();
        if (state.boards.length <= 1) {
          get().showToast('At least one board must remain in the workspace.', 'warn');
          return;
        }
        const remaining = state.boards.filter((b) => b.id !== boardId);
        if (boardId === state.activeBoardId) {
          const next = remaining[0];
          set({
            boards: remaining,
            activeBoardId: next.id,
            nodes: next.nodes,
            edges: next.edges,
            past: [],
            future: [],
          });
        } else {
          set({ boards: remaining });
        }
        get().showToast('Board removed');
      },

      importBoardJson: (jsonText) => {
        try {
          const parsed = JSON.parse(jsonText);
          if (!parsed || !Array.isArray(parsed.nodes) || !Array.isArray(parsed.edges)) {
            return { ok: false, message: 'Invalid board JSON — missing nodes or edges.' };
          }
          const id = uid('board');
          const now = Date.now();
          const imported: BoardRecord = {
            id,
            name: typeof parsed.name === 'string' ? parsed.name : 'Imported Board',
            description: typeof parsed.description === 'string' ? parsed.description : '',
            nodes: parsed.nodes,
            edges: parsed.edges,
            chat: Array.isArray(parsed.chat) ? parsed.chat : [],
            createdAt: now,
            updatedAt: now,
          };
          set((state) => {
            const savedBoards = syncActiveBoard(
              state.boards,
              state.activeBoardId,
              state.nodes,
              state.edges
            );
            return {
              boards: [imported, ...savedBoards],
              activeBoardId: id,
              nodes: imported.nodes,
              edges: imported.edges,
              past: [],
              future: [],
            };
          });
          get().showToast(`Imported "${imported.name}"`, 'success');
          return { ok: true, message: `Imported "${imported.name}"` };
        } catch {
          return { ok: false, message: 'Could not parse JSON file.' };
        }
      },

      // ---------------- Canvas Actions ----------------
      pushHistory: () => {
        set((state) => {
          const snapshot: HistorySnapshot = {
            nodes: state.nodes,
            edges: state.edges,
          };
          const past = [...state.past.slice(-(MAX_HISTORY - 1)), snapshot];
          return { past, future: [] };
        });
      },

      undo: () => {
        const { past, nodes, edges, boards, activeBoardId } = get();
        if (past.length === 0) return;
        const previous = past[past.length - 1];
        const nextPast = past.slice(0, -1);
        set({
          nodes: previous.nodes,
          edges: previous.edges,
          past: nextPast,
          future: [{ nodes, edges }, ...get().future.slice(0, MAX_HISTORY - 1)],
          boards: syncActiveBoard(boards, activeBoardId, previous.nodes, previous.edges),
        });
        get().showToast('Undid last change');
      },

      redo: () => {
        const { future, nodes, edges, boards, activeBoardId } = get();
        if (future.length === 0) return;
        const next = future[0];
        const nextFuture = future.slice(1);
        set({
          nodes: next.nodes,
          edges: next.edges,
          past: [...get().past.slice(-(MAX_HISTORY - 1)), { nodes, edges }],
          future: nextFuture,
          boards: syncActiveBoard(boards, activeBoardId, next.nodes, next.edges),
        });
        get().showToast('Redid change');
      },

      onNodesChange: (changes) => {
        const hasRemove = changes.some((c) => c.type === 'remove');
        if (hasRemove) get().pushHistory();
        set((state) => {
          const nextNodes = applyNodeChanges(changes, state.nodes);
          return {
            nodes: nextNodes,
            boards: syncActiveBoard(state.boards, state.activeBoardId, nextNodes, state.edges),
          };
        });
      },

      onEdgesChange: (changes) => {
        const hasRemove = changes.some((c) => c.type === 'remove');
        if (hasRemove) get().pushHistory();
        set((state) => {
          const nextEdges = applyEdgeChanges(changes, state.edges);
          return {
            edges: nextEdges,
            boards: syncActiveBoard(state.boards, state.activeBoardId, state.nodes, nextEdges),
          };
        });
      },

      onConnect: (connection) => {
        get().pushHistory();
        set((state) => {
          const nextEdges = addEdge(
            {
              ...connection,
              id: uid('e'),
              type: 'labeled',
              data: { label: 'drives', styleMode: state.edgeStyle },
            },
            state.edges
          ) as StrategyEdge[];
          return {
            edges: nextEdges,
            boards: syncActiveBoard(state.boards, state.activeBoardId, state.nodes, nextEdges),
          };
        });
      },

      addStickyNode: (opts = {}) => {
        get().pushHistory();
        const category = opts.category ?? 'insight';
        const meta = CATEGORY_META[category];
        const id = uid('n');
        const state = get();
        const offset = (state.nodes.length % 6) * 24;
        const pos = opts.position ?? { x: 180 + offset, y: 140 + offset };
        const newNode: StrategyNode = {
          id,
          type: 'sticky',
          position: pos,
          selected: true,
          data: {
            kind: 'sticky',
            title: opts.title ?? `New ${opts.subtype ?? meta.defaultSubtype}`,
            body: opts.body ?? '',
            category,
            subtype: opts.subtype ?? meta.defaultSubtype,
            createdBy: opts.createdBy ?? 'user',
          },
        };
        set((s) => {
          const nextNodes = [...s.nodes.map((n) => ({ ...n, selected: false })), newNode];
          return {
            nodes: nextNodes,
            boards: syncActiveBoard(s.boards, s.activeBoardId, nextNodes, s.edges),
          };
        });
        return id;
      },

      addFrameworkNode: (templateId, position, prefill) => {
        get().pushHistory();
        const id = uid('fw');
        const origin = position ?? findOpenSpawnOrigin(get().nodes);
        const newNode: StrategyNode = {
          id,
          type: 'framework',
          position: origin,
          selected: true,
          data: createFrameworkNodeData(templateId, prefill),
        };
        set((s) => {
          const nextNodes = [...s.nodes.map((n) => ({ ...n, selected: false })), newNode];
          return {
            nodes: nextNodes,
            boards: syncActiveBoard(s.boards, s.activeBoardId, nextNodes, s.edges),
          };
        });
        get().showToast(`Added ${newNode.data.kind === 'framework' ? newNode.data.title : 'Framework'}`, 'success');
        return id;
      },

      addSourceNode: (opts = {}) => {
        get().pushHistory();
        const id = uid('src');
        const state = get();
        const origin = opts.position ?? {
          x: 240 + (state.nodes.length % 5) * 24,
          y: 180 + (state.nodes.length % 5) * 24,
        };
        const newNode: StrategyNode = {
          id,
          type: 'source',
          position: origin,
          selected: true,
          data: {
            kind: 'source',
            title: opts.title ?? 'Source Note',
            sourceType: opts.sourceType ?? (opts.url ? 'url' : opts.mediaDataUrl ? 'image' : 'note'),
            url: opts.url,
            fileName: opts.fileName,
            mediaDataUrl: opts.mediaDataUrl,
            content: opts.content ?? '',
            category: 'context',
          },
        };
        set((s) => {
          const nextNodes = [...s.nodes.map((n) => ({ ...n, selected: false })), newNode];
          return {
            nodes: nextNodes,
            boards: syncActiveBoard(s.boards, s.activeBoardId, nextNodes, s.edges),
          };
        });
        return id;
      },

      addGroupNode: (title = 'Strategic Frame', accent = 'context') => {
        get().pushHistory();
        const id = uid('grp');
        const newNode: StrategyNode = {
          id,
          type: 'group',
          position: { x: 80, y: 60 },
          style: { width: 640, height: 320 },
          zIndex: -1,
          selected: true,
          data: {
            kind: 'group',
            title,
            accent,
          },
        };
        set((s) => {
          // Put groups at start so they render behind regular nodes
          const nextNodes = [newNode, ...s.nodes.map((n) => ({ ...n, selected: false }))];
          return {
            nodes: nextNodes,
            boards: syncActiveBoard(s.boards, s.activeBoardId, nextNodes, s.edges),
          };
        });
        return id;
      },

      updateNodeData: (nodeId, patch) => {
        set((s) => {
          const nextNodes = s.nodes.map((n) =>
            n.id === nodeId
              ? ({
                  ...n,
                  data: {
                    ...n.data,
                    ...patch,
                  },
                } as StrategyNode)
              : n
          );
          return {
            nodes: nextNodes,
            boards: syncActiveBoard(s.boards, s.activeBoardId, nextNodes, s.edges),
          };
        });
      },

      updateFrameworkSection: (nodeId, sectionId, content) => {
        set((s) => {
          const nextNodes = s.nodes.map((n) => {
            if (n.id !== nodeId || n.data.kind !== 'framework') return n;
            return {
              ...n,
              data: {
                ...n.data,
                sections: n.data.sections.map((sec) =>
                  sec.id === sectionId ? { ...sec, content } : sec
                ),
              },
            };
          });
          return {
            nodes: nextNodes,
            boards: syncActiveBoard(s.boards, s.activeBoardId, nextNodes, s.edges),
          };
        });
      },

      updateEdgeData: (edgeId, patch) => {
        set((s) => {
          const nextEdges = s.edges.map((e) =>
            e.id === edgeId
              ? {
                  ...e,
                  data: {
                    ...e.data,
                    ...patch,
                  },
                }
              : e
          );
          return {
            edges: nextEdges,
            boards: syncActiveBoard(s.boards, s.activeBoardId, s.nodes, nextEdges),
          };
        });
      },

      deleteSelected: () => {
        const { nodes, edges } = get();
        const selectedNodeIds = new Set(nodes.filter((n) => n.selected).map((n) => n.id));
        const selectedEdgeIds = new Set(edges.filter((e) => e.selected).map((e) => e.id));
        if (selectedNodeIds.size === 0 && selectedEdgeIds.size === 0) return;
        get().pushHistory();
        set((s) => {
          const nextNodes = s.nodes.filter((n) => !selectedNodeIds.has(n.id));
          const nextEdges = s.edges.filter(
            (e) =>
              !selectedEdgeIds.has(e.id) &&
              !selectedNodeIds.has(e.source) &&
              !selectedNodeIds.has(e.target)
          );
          return {
            nodes: nextNodes,
            edges: nextEdges,
            boards: syncActiveBoard(s.boards, s.activeBoardId, nextNodes, nextEdges),
          };
        });
      },

      duplicateSelected: () => {
        const selected = get().nodes.filter((n) => n.selected);
        if (selected.length === 0) return;
        get().pushHistory();
        const clones: StrategyNode[] = selected.map((n) => ({
          ...JSON.parse(JSON.stringify(n)),
          id: uid(n.type === 'framework' ? 'fw' : 'n'),
          position: { x: n.position.x + 36, y: n.position.y + 36 },
          selected: true,
        }));
        set((s) => {
          const nextNodes = [...s.nodes.map((n) => ({ ...n, selected: false })), ...clones];
          return {
            nodes: nextNodes,
            boards: syncActiveBoard(s.boards, s.activeBoardId, nextNodes, s.edges),
          };
        });
        get().showToast(`Duplicated ${clones.length} card${clones.length === 1 ? '' : 's'}`);
      },

      deleteNodeById: (nodeId) => {
        get().pushHistory();
        set((s) => {
          const nextNodes = s.nodes.filter((n) => n.id !== nodeId);
          const nextEdges = s.edges.filter((e) => e.source !== nodeId && e.target !== nodeId);
          return {
            nodes: nextNodes,
            edges: nextEdges,
            boards: syncActiveBoard(s.boards, s.activeBoardId, nextNodes, nextEdges),
          };
        });
      },

      deleteEdgeById: (edgeId) => {
        get().pushHistory();
        set((s) => {
          const nextEdges = s.edges.filter((e) => e.id !== edgeId);
          return {
            edges: nextEdges,
            boards: syncActiveBoard(s.boards, s.activeBoardId, s.nodes, nextEdges),
          };
        });
      },

      setSnapToGrid: (snap) => set({ snapToGrid: snap }),

      setEdgeStyle: (style) => {
        set((s) => {
          const nextEdges = s.edges.map((e) => ({
            ...e,
            data: { ...e.data, styleMode: style },
          }));
          return {
            edgeStyle: style,
            edges: nextEdges,
            boards: syncActiveBoard(s.boards, s.activeBoardId, s.nodes, nextEdges),
          };
        });
      },

      setShowMinimap: (show) => set({ showMinimap: show }),

      cleanUpLayout: () => {
        get().pushHistory();
        set((s) => {
          const laidOut = computeAutoLayout(s.nodes, s.edges);
          return {
            nodes: laidOut,
            boards: syncActiveBoard(s.boards, s.activeBoardId, laidOut, s.edges),
          };
        });
        get().showToast('Canvas tidied and aligned', 'success');
      },

      applyMutations: (mutations) => {
        get().pushHistory();
        const origin = findOpenSpawnOrigin(get().nodes);
        const idMap = new Map<string, string>();
        const newNodes: StrategyNode[] = [];
        const createdNodeIds: string[] = [];

        mutations.createNodes.forEach((cn, idx) => {
          const realId = uid(cn.kind === 'framework' ? 'fw' : 'ai');
          idMap.set(cn.tempId, realId);
          createdNodeIds.push(realId);

          const col = cn.relativeColumn ?? idx % 4;
          const row = cn.relativeRow ?? Math.floor(idx / 4);
          const pos = {
            x: origin.x + col * 350,
            y: origin.y + row * 210,
          };

          if (cn.kind === 'framework' && cn.templateId) {
            newNodes.push({
              id: realId,
              type: 'framework',
              position: pos,
              selected: true,
              data: createFrameworkNodeData(cn.templateId),
            });
          } else {
            const cat = cn.category ?? 'insight';
            const meta = CATEGORY_META[cat];
            newNodes.push({
              id: realId,
              type: 'sticky',
              position: pos,
              selected: true,
              data: {
                kind: 'sticky',
                title: cn.title,
                body: cn.body,
                category: cat,
                subtype: cn.subtype ?? meta.defaultSubtype,
                createdBy: 'agent',
              },
            });
          }
        });

        const existingIds = new Set(get().nodes.map((n) => n.id));
        const newEdges: StrategyEdge[] = [];
        for (const ce of mutations.createEdges) {
          const source = idMap.get(ce.sourceTempId) ?? (existingIds.has(ce.sourceTempId) ? ce.sourceTempId : null);
          const target = idMap.get(ce.targetTempId) ?? (existingIds.has(ce.targetTempId) ? ce.targetTempId : null);
          if (source && target && source !== target) {
            newEdges.push({
              id: uid('e'),
              source,
              target,
              type: 'labeled',
              data: { label: ce.label ?? 'drives', styleMode: get().edgeStyle },
            });
          }
        }

        set((s) => {
          let nextNodes: StrategyNode[] = s.nodes.map((n) => ({ ...n, selected: false }));
          if (mutations.updateNodes && mutations.updateNodes.length > 0) {
            const updMap = new Map(mutations.updateNodes.map((u) => [u.nodeId, u]));
            nextNodes = nextNodes.map((n) => {
              const upd = updMap.get(n.id);
              if (!upd || n.data.kind !== 'sticky') return n;
              return {
                ...n,
                data: {
                  ...n.data,
                  title: upd.title ?? n.data.title,
                  body: upd.body ?? n.data.body,
                  category: upd.category ?? n.data.category,
                },
              };
            });
          }
          nextNodes = [...nextNodes, ...newNodes];
          const nextEdges = [...s.edges, ...newEdges];
          return {
            nodes: nextNodes,
            edges: nextEdges,
            boards: syncActiveBoard(s.boards, s.activeBoardId, nextNodes, nextEdges),
          };
        });

        get().showToast(
          `Added ${newNodes.length} node${newNodes.length === 1 ? '' : 's'} & ${newEdges.length} link${newEdges.length === 1 ? '' : 's'} to canvas`,
          'success'
        );
        return { createdNodeIds };
      },

      // ---------------- Agent Actions ----------------
      setActiveMode: (mode) => set({ activeMode: mode }),
      setActiveScope: (scope) => set({ activeScope: scope }),
      setIsGenerating: (val) => set({ isGenerating: val }),
      updateAIConfig: (patch) =>
        set((s) => ({
          aiConfig: {
            ...s.aiConfig,
            ...patch,
          },
        })),

      appendMessage: (msg) => {
        set((s) => {
          const boards = s.boards.map((b) =>
            b.id === s.activeBoardId
              ? { ...b, chat: [...b.chat, msg], updatedAt: Date.now() }
              : b
          );
          return { boards };
        });
      },

      markMutationApplied: (messageId) => {
        set((s) => {
          const boards = s.boards.map((b) => {
            if (b.id !== s.activeBoardId) return b;
            return {
              ...b,
              chat: b.chat.map((m) =>
                m.id === messageId && m.mutations
                  ? { ...m, mutations: { ...m.mutations, applied: true } }
                  : m
              ),
            };
          });
          return { boards };
        });
      },

      clearChat: () => {
        set((s) => ({
          boards: s.boards.map((b) =>
            b.id === s.activeBoardId ? { ...b, chat: [], updatedAt: Date.now() } : b
          ),
        }));
      },

      // ---------------- UI Actions ----------------
      toggleDarkMode: () => set((s) => ({ darkMode: !s.darkMode })),
      setLeftSidebarOpen: (open) => set({ leftSidebarOpen: open }),
      setRightDrawerOpen: (open) => set({ rightDrawerOpen: open }),
      setSettingsOpen: (open) => set({ settingsOpen: open }),
      setCommandOpen: (open) => set({ commandOpen: open }),
      setMobileTab: (tab) => set({ mobileTab: tab }),
      showToast: (message, tone = 'default') => {
        const id = Date.now();
        set({ toast: { id, message, tone } });
        setTimeout(() => {
          if (get().toast?.id === id) {
            set({ toast: null });
          }
        }, 2800);
      },
      clearToast: () => set({ toast: null }),
    }),
    {
      name: 'mattstrat-workspace-v1',
      storage: createJSONStorage(() => idbStorage),
      partialize: (state) => ({
        boards: state.boards,
        activeBoardId: state.activeBoardId,
        nodes: state.nodes,
        edges: state.edges,
        snapToGrid: state.snapToGrid,
        edgeStyle: state.edgeStyle,
        showMinimap: state.showMinimap,
        aiConfig: state.aiConfig,
        darkMode: state.darkMode,
      }),
    }
  )
);
