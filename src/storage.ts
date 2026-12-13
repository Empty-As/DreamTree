import type { AgentClientConfig, HistoryEntry, ProgressMap } from './types';

const HISTORY_KEY = 'dreamtree:forest:v2';
const PROGRESS_PREFIX = 'dreamtree:progress:';
const AGENT_CONFIG_KEY = 'dreamtree:agent-config';
const MAX_HISTORY = 24;

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown): boolean {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function hashGoal(goal: string): string {
  let hash = 0x811c9dc5;
  const normalized = goal.trim().toLowerCase();
  for (let index = 0; index < normalized.length; index += 1) {
    hash ^= normalized.charCodeAt(index);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(36);
}

export function progressKey(goal: string): string {
  return `${PROGRESS_PREFIX}${hashGoal(goal)}`;
}

function parseHistoryEntry(value: unknown): HistoryEntry | null {
  if (!value || typeof value !== 'object') return null;
  const entry = value as Partial<HistoryEntry>;
  const valid =
    typeof entry.id === 'string' &&
    typeof entry.goal === 'string' &&
    typeof entry.createdAt === 'number' &&
    Boolean(entry.tree) &&
    Array.isArray(entry.tree?.nodes) &&
    Array.isArray(entry.tree?.stages);
  if (!valid) return null;
  return {
    id: entry.id as string,
    goal: entry.goal as string,
    motivation:
      typeof entry.motivation === 'string' && entry.motivation.trim()
        ? entry.motivation.trim()
        : undefined,
    createdAt: entry.createdAt as number,
    updatedAt: typeof entry.updatedAt === 'number' ? entry.updatedAt : entry.createdAt as number,
    source: entry.source === 'ai' ? 'ai' : 'local',
    model: typeof entry.model === 'string' ? entry.model : undefined,
    tree: entry.tree as HistoryEntry['tree'],
  };
}

export function loadHistory(): HistoryEntry[] {
  const stored = readJson<unknown>(HISTORY_KEY, []);
  if (!Array.isArray(stored)) return [];
  return stored
    .map(parseHistoryEntry)
    .filter((entry): entry is HistoryEntry => entry !== null)
    .slice(0, MAX_HISTORY);
}

export function makeHistoryId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function addHistory(entry: HistoryEntry): {
  history: HistoryEntry[];
  saved: boolean;
} {
  const existing = loadHistory().filter(
    (item) => item.goal.trim().toLowerCase() !== entry.goal.trim().toLowerCase(),
  );
  const history = [entry, ...existing].slice(0, MAX_HISTORY);
  return { history, saved: writeJson(HISTORY_KEY, history) };
}

export function removeHistoryEntry(id: string): {
  history: HistoryEntry[];
  saved: boolean;
} {
  const history = loadHistory().filter((item) => item.id !== id);
  return { history, saved: writeJson(HISTORY_KEY, history) };
}

export function clearHistory(): { history: HistoryEntry[]; saved: boolean } {
  return { history: [], saved: writeJson(HISTORY_KEY, []) };
}

export function loadProgress(goal: string): ProgressMap {
  const stored = readJson<unknown>(progressKey(goal), {});
  if (!stored || typeof stored !== 'object' || Array.isArray(stored)) return {};
  const progress: ProgressMap = {};
  for (const [id, value] of Object.entries(stored)) {
    if (value === true) progress[id] = true;
  }
  return progress;
}

export function persistProgress(
  goal: string,
  completed: ReadonlySet<string>,
): boolean {
  const progress: ProgressMap = {};
  for (const id of completed) progress[id] = true;
  return writeJson(progressKey(goal), progress);
}

export function countCompletedForTree(
  goal: string,
  nodeIds: readonly string[],
): number {
  const progress = loadProgress(goal);
  let count = 0;
  for (const id of nodeIds) {
    if (progress[id]) count += 1;
  }
  return count;
}

export function touchHistoryEntry(goal: string): HistoryEntry[] {
  const normalized = goal.trim().toLowerCase();
  const current = loadHistory();
  const index = current.findIndex(
    (item) => item.goal.trim().toLowerCase() === normalized,
  );
  if (index === -1) return current;
  const updated: HistoryEntry = {
    ...current[index],
    updatedAt: Date.now(),
  };
  const next = [updated, ...current.filter((_, idx) => idx !== index)];
  writeJson(HISTORY_KEY, next);
  return next;
}

export function updateTreeMotivation(
  goal: string,
  motivation: string,
): HistoryEntry[] {
  const normalized = goal.trim().toLowerCase();
  const trimmed = motivation.trim().slice(0, 200);
  const current = loadHistory();
  const next = current.map((item) =>
    item.goal.trim().toLowerCase() === normalized
      ? {
          ...item,
          motivation: trimmed || undefined,
          updatedAt: Date.now(),
        }
      : item,
  );
  writeJson(HISTORY_KEY, next);
  return next;
}

export function loadAgentConfig(): AgentClientConfig | null {
  const stored = readJson<unknown>(AGENT_CONFIG_KEY, null);
  if (!stored || typeof stored !== 'object') return null;
  const candidate = stored as Partial<AgentClientConfig>;
  const baseUrl = typeof candidate.baseUrl === 'string' ? candidate.baseUrl.trim() : '';
  const model = typeof candidate.model === 'string' ? candidate.model.trim() : '';
  const apiKey = typeof candidate.apiKey === 'string' ? candidate.apiKey.trim() : '';
  const provider =
    typeof candidate.provider === 'string' ? candidate.provider.trim() : 'custom';
  const styleSkill =
    candidate.styleSkill === 'caveman-bluf' ||
    candidate.styleSkill === 'caveman-ultra' ||
    candidate.styleSkill === 'bluf-human' ||
    candidate.styleSkill === 'standard'
      ? candidate.styleSkill
      : undefined;
  if (!baseUrl && !model && !apiKey && !styleSkill) return null;
  return { provider, baseUrl, model, apiKey, styleSkill };
}

export function saveAgentConfig(config: AgentClientConfig): boolean {
  return writeJson(AGENT_CONFIG_KEY, {
    provider: config.provider.trim() || 'custom',
    baseUrl: config.baseUrl.trim(),
    model: config.model.trim(),
    apiKey: config.apiKey.trim(),
    styleSkill: config.styleSkill || 'caveman-bluf',
  });
}

export function clearAgentConfig(): boolean {
  try {
    window.localStorage.removeItem(AGENT_CONFIG_KEY);
    return true;
  } catch {
    return false;
  }
}
