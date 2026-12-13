export type Category =
  | 'code'
  | 'design'
  | 'content'
  | 'business'
  | 'language'
  | 'body'
  | 'mind'
  | 'tool'
  | 'other';

export type SkillTier = 'foundation' | 'core' | 'advanced';

export type StyleSkillId =
  | 'caveman-bluf'
  | 'caveman-ultra'
  | 'bluf-human'
  | 'standard';

export interface StyleSkillOption {
  id: StyleSkillId;
  name: string;
  badge: string;
  source: string;
  description: string;
}

export interface RecommendedResource {
  id: string;
  title: string;
  platform: string;
  type: string;
  reason?: string;
  url: string;
  searchQuery?: string;
  linkKind: 'direct' | 'search';
  verified?: boolean;
}

export interface SkillAnalysis {
  domain: string;
  approach: string;
  targetOutcome?: string;
  keyPillars: string[];
}

export interface SkillStage {
  id: string;
  name: string;
  goal: string;
  tier?: SkillTier;
}

export interface SkillNode {
  id: string;
  name: string;
  stageId: string;
  tier?: SkillTier;
  order?: number;
  category: Category;
  level: number;
  description: string;
  outcomes: string[];
  hours: number;
  prerequisites: string[];
  keywords: string[];
  starter: string;
  recommendedResources?: RecommendedResource[];
}

export interface SkillTree {
  title: string;
  summary: string;
  difficulty: number;
  totalHours: number;
  analysis?: SkillAnalysis;
  stages: SkillStage[];
  nodes: SkillNode[];
}

export interface GenerateMeta {
  source: 'ai' | 'local';
  model: string;
  styleSkill?: StyleSkillId;
  styleSkillBadge?: string;
  personalized?: boolean;
  agentMode?: boolean;
  notice?: string;
  cached?: boolean;
  generatedAt: string;
}

export interface AgentStep {
  id: string;
  label: string;
  status: 'pending' | 'running' | 'done';
  detail?: string;
}

export interface AgentClientConfig {
  provider: string;
  baseUrl: string;
  model: string;
  apiKey: string;
  styleSkill?: StyleSkillId;
}

export interface AgentHealth {
  ok: boolean;
  mode: 'agent' | 'local';
  model: string;
  baseUrl: string;
  styleSkill: StyleSkillId;
  styleSkillBadge: string;
  availableStyleSkills?: StyleSkillOption[];
  aiEnabled: boolean;
  serverConfigured: boolean;
  configSource: 'client' | 'server';
}

export interface SkillResourcesData {
  studyGuide: string;
  keyConcepts: string[];
  links: RecommendedResource[];
}

export interface VideoItem {
  bvid: string;
  title: string;
  author: string;
  cover: string;
  duration: string;
  play: number;
  pubdate: number;
  url: string;
}

export interface VideoResult {
  ok: boolean;
  items: VideoItem[];
  fallbackUrl: string;
  message?: string;
}

export interface InspirationItem {
  id: string;
  kind: 'masterpiece' | 'spark' | 'milestone';
  title: string;
  creator: string;
  message: string;
  takeaway?: string;
  platform: string;
  exploreLabel: string;
  exploreUrl: string;
}

export interface HistoryEntry {
  id: string;
  goal: string;
  motivation?: string;
  createdAt: number;
  updatedAt?: number;
  source: 'ai' | 'local';
  model?: string;
  tree: SkillTree;
}

export type ProgressMap = Record<string, boolean>;
