import type { SimEntity } from "$lib/rcrs/types";
import { derived, writable } from "svelte/store";

export type Mode = "idle" | "ws" | "file";

export interface CommMessage {
  senderId: number;
  channel: number;
  count: number;
}

export interface AgentAction {
  urn: number;
  target?: number;
  destX?: number;
  destY?: number;
  path?: number[];
}

export type SimEventType = "rescue_start" | "rescue_end" | "carry_start" | "carry_end";

export interface SimEvent {
  step: number;
  type: SimEventType;
  agentId: number;
  targetId: number;
}

export type ActivityPhase = "approach" | "working";//向かってるのか作業中か

export type ActivityKind = "rescue" | "carry";

export interface ActivityEpisode {
  agentId: number;
  kind: ActivityKind;     // rescue = 消防隊の救助、carry = 救急隊の搬送
  approachStart: number;  // 向かい始めのステップ
  taskStart: number;      // タスクが始まるステップ
  end: number;            // タスクが終わるステップ
  targetId: number;       // 対象（市民など）
}

export const activityEpisodes = writable<ActivityEpisode[]>([]);

// 市民の今の段階
export type CivilianStage = "carried" | "refuge" | "dead" | "buried" | "waiting" | "free";
// 各段階に初めてなったステップ（その段階にならなければ undefined）
export type CivilianStory = Partial<Record<CivilianStage | "rescueStart", number>>;
// 市民のID → その市民の経過
export const civilianStories = writable<Map<number, CivilianStory>>(new Map());

// ── Source state ──────────────────────────────────────────────────────────────

export const mode = writable<Mode>("idle");
export const connected = writable(false);
export const loading = writable(false);
export const downloadProgress = writable<number | null>(null);
export const downloadSize = writable<number | null>(null);
export const parseProgress = writable<number | null>(null);
export const extractProgress = writable<number | null>(null);
export const errorMsg = writable<string | null>(null);

// ── Simulation stores ─────────────────────────────────────────────────────────

export const entities = writable<Map<number, SimEntity>>(new Map());
export const animatedEntities = writable<Map<number, SimEntity>>(new Map());
export const currentStep = writable(0);
export const maxStep = writable(0);
export const maxBuriedness = writable<number>(0);


const _selectedId = writable<number | null>(null);

type SelectRoute = (id: number | null) => boolean;
let selectRoute: SelectRoute | null = null;
export function setSelectRoute(route: SelectRoute | null) {
  selectRoute = route;
}

export const selectedId = {
  subscribe: _selectedId.subscribe,
  set(id: number | null) {
    if (selectRoute?.(id)) return;
    _selectedId.set(id);
  },
  setLocal(id: number | null) {
    _selectedId.set(id);
  },
};
export const kernelConfig = writable<Record<string, string>>({});
export const focusPoint = writable<{ x: number; y: number } | null>(null);
export const agentActions = writable<Map<number, AgentAction>>(new Map());
export const currentSpeakStats = writable<Map<number, { count: number; bytes: number }>>(new Map());
export const hiddenChannels = writable<Set<number>>(new Set());
export type LayerCategory = |"civilian" | "ambulance" | "fire" | "police" | "building" | "blockade" | "refuge" | "path" | "rescueTargets";

export const hiddenLayers = writable<Set<LayerCategory>>(new Set());

// 後から足した表示の、オン・オフ（オフにすると、その分は、元の SimScope の画面になる）
export type ViewFeature = "burial" | "bubble" | "waiting" | "carryLine" | "result" | "flowBar" | "related" | "legend" | "intro" | "refugeMark";
const VIEW_FEATURE_KEYS: ViewFeature[] = ["burial", "bubble", "waiting", "carryLine", "result", "flowBar", "related", "legend", "intro", "refugeMark"];
export const viewFeatures = writable<Record<ViewFeature, boolean>>(
  Object.fromEntries(VIEW_FEATURE_KEYS.map((k) => [k, true])) as Record<ViewFeature, boolean>,
);
// 全部まとめて、オン・オフ
export function setAllViewFeatures(on: boolean) {
  viewFeatures.set(Object.fromEntries(VIEW_FEATURE_KEYS.map((k) => [k, on])) as Record<ViewFeature, boolean>);
}
// 1つだけ、オン・オフ
export function toggleViewFeature(key: ViewFeature) {
  viewFeatures.update((v) => ({ ...v, [key]: !v[key] }));
}

// 元からあるパネルの、表示・非表示（一般の人には要らないものを隠せる）。「すべてオン／オフ」とは別
export type PanelKey = "civilianStatus" | "channel" | "idleAgents";
export const visiblePanels = writable<Record<PanelKey, boolean>>({
  civilianStatus: true,
  channel: true,
  idleAgents: true,
});
export function togglePanel(key: PanelKey) {
  visiblePanels.update((v) => ({ ...v, [key]: !v[key] }));
}

//export const layerPanelOpen = writable(false);
export const multiLogMode = writable(false);
export const multiLogSync = writable(true);

export const agentCommStats = writable<Map<number, { speak: number; bytes: number }>>(new Map());
export const agentSubscriptions = writable<Map<number, number[]>>(new Map());
export const initialBlockadeCost = writable(0);
export const detailViewport = writable<{ cx: number; cy: number; halfW: number; halfH: number } | null>(null);
export const mapViewport = writable<{ cx: number; cy: number; zoom: number } | null>(null);
export const remoteViewportCommand = writable<{ cx: number; cy: number; zoom: number } | null>(null);

export const selectedEntity = derived(
  [entities, selectedId],
  ([$entities, $selectedId]) =>
    $selectedId !== null ? ($entities.get($selectedId) ?? null) : null,
);

export const simEvents = writable<SimEvent[]>([]);
export const pinnedAgentId = writable<number | null>(null);

export const pinnedEntity = derived(
  [entities, pinnedAgentId],
  ([$entities, $pinnedAgentId]) =>
    $pinnedAgentId !== null ? ($entities.get($pinnedAgentId) ?? null) : null,
);

export const agentVisibleIds = writable<Set<number> | null>(null);
export const agentReceivedComms = writable<CommMessage[] | null>(null);
export const perceptionViewMode = writable(false);
export const agentDisplayMode = writable<"circle" | "emoji">("circle");
export const perceivedEntities = writable<Map<number, SimEntity>>(new Map());
export const inspectedId = writable<number | null>(null);

export const inspectedEntity = derived(
  [entities, perceivedEntities, perceptionViewMode, inspectedId],
  ([$entities, $perceivedEntities, $perceptionViewMode, $inspectedId]) => {
    if ($inspectedId === null) return null;
    const map = $perceptionViewMode ? $perceivedEntities : $entities;
    return map.get($inspectedId) ?? null;
  },
);
