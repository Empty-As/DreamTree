import type { Category, SkillTree } from './types';

export type TreeMotif =
  | 'star-code'
  | 'game-crystal'
  | 'sakura-art'
  | 'music-note'
  | 'feather-book'
  | 'amber-brew'
  | 'emerald-wind'
  | 'gold-beacon'
  | 'dream-star';

export interface DreamTreeTheme {
  id: TreeMotif;
  species: string;
  tagline: string;
  trunkStart: string;
  trunkEnd: string;
  canopyDeep: string;
  canopyMid: string;
  canopyLight: string;
  haloColor: string;
  accentColor: string;
  blossomColor: string;
  groundStart: string;
  groundEnd: string;
}

const THEMES: Record<TreeMotif, DreamTreeTheme> = {
  'star-code': {
    id: 'star-code',
    species: '星码晶树',
    tagline: '每一行代码，都是一枚点亮枝头的星晶',
    trunkStart: '#6380a8',
    trunkEnd: '#3b5882',
    canopyDeep: '#5c9cf5',
    canopyMid: '#8ec8ff',
    canopyLight: '#dcf3ff',
    haloColor: 'rgba(110, 182, 255, 0.45)',
    accentColor: '#7be0ff',
    blossomColor: '#fff4c8',
    groundStart: '#dbeeff',
    groundEnd: '#c3e0ff',
  },
  'game-crystal': {
    id: 'game-crystal',
    species: '秘境星云树',
    tagline: '在云端搭出你的奇幻世界',
    trunkStart: '#6f73ad',
    trunkEnd: '#464a80',
    canopyDeep: '#7688f2',
    canopyMid: '#a7b4ff',
    canopyLight: '#e5eaff',
    haloColor: 'rgba(146, 152, 255, 0.46)',
    accentColor: '#ffd98a',
    blossomColor: '#ffe7ad',
    groundStart: '#e1e8ff',
    groundEnd: '#cbd7ff',
  },
  'sakura-art': {
    id: 'sakura-art',
    species: '樱云彩绘树',
    tagline: '笔触与光影在枝叶间轻轻绽放',
    trunkStart: '#8f7087',
    trunkEnd: '#5f465c',
    canopyDeep: '#e595be',
    canopyMid: '#f7bfd9',
    canopyLight: '#fff0f7',
    haloColor: 'rgba(244, 178, 212, 0.48)',
    accentColor: '#ffd998',
    blossomColor: '#fff7e2',
    groundStart: '#f5e7f3',
    groundEnd: '#e6d7f5',
  },
  'music-note': {
    id: 'music-note',
    species: '月光音律树',
    tagline: '微风拂过，每片树叶都哼着旋律',
    trunkStart: '#5a7e96',
    trunkEnd: '#39576e',
    canopyDeep: '#59b5c9',
    canopyMid: '#94dce8',
    canopyLight: '#e3f9fc',
    haloColor: 'rgba(120, 212, 226, 0.46)',
    accentColor: '#ffe099',
    blossomColor: '#fff4cc',
    groundStart: '#d8f3f7',
    groundEnd: '#c3e6f2',
  },
  'feather-book': {
    id: 'feather-book',
    species: '星语纸羽树',
    tagline: '每个词句，都是飞向远方的纸鹤',
    trunkStart: '#6b859e',
    trunkEnd: '#455e78',
    canopyDeep: '#6aa9e8',
    canopyMid: '#a5d1f7',
    canopyLight: '#edf7ff',
    haloColor: 'rgba(136, 196, 250, 0.44)',
    accentColor: '#f6d594',
    blossomColor: '#fff9e6',
    groundStart: '#dfeffe',
    groundEnd: '#cbe4fc',
  },
  'amber-brew': {
    id: 'amber-brew',
    species: '暖阳琥珀树',
    tagline: '在慢下来的时光里，酿出温柔风味',
    trunkStart: '#8f6f58',
    trunkEnd: '#634836',
    canopyDeep: '#e3a668',
    canopyMid: '#f6cb96',
    canopyLight: '#fff4e3',
    haloColor: 'rgba(245, 200, 142, 0.48)',
    accentColor: '#fff0c2',
    blossomColor: '#fffaf0',
    groundStart: '#f5eadc',
    groundEnd: '#e9dbc8',
  },
  'emerald-wind': {
    id: 'emerald-wind',
    species: '晨露青风树',
    tagline: '每一次呼吸与奔跑，都在悄悄扎根',
    trunkStart: '#608074',
    trunkEnd: '#3d5c52',
    canopyDeep: '#4eb89a',
    canopyMid: '#8adbc0',
    canopyLight: '#e0faef',
    haloColor: 'rgba(116, 216, 184, 0.45)',
    accentColor: '#ffe599',
    blossomColor: '#fffbe6',
    groundStart: '#d7f4ea',
    groundEnd: '#c0eadb',
  },
  'gold-beacon': {
    id: 'gold-beacon',
    species: '金穗灯塔树',
    tagline: '把每一个想法，照亮成远方的风景',
    trunkStart: '#7d7463',
    trunkEnd: '#524b3f',
    canopyDeep: '#6c9ee8',
    canopyMid: '#a2c6f7',
    canopyLight: '#fff2d1',
    haloColor: 'rgba(240, 204, 132, 0.46)',
    accentColor: '#ffd479',
    blossomColor: '#fff6d6',
    groundStart: '#e3effd',
    groundEnd: '#d5e4fa',
  },
  'dream-star': {
    id: 'dream-star',
    species: '云境星愿树',
    tagline: '每一朵被点亮的云，都让梦想更近一步',
    trunkStart: '#6a82a6',
    trunkEnd: '#465d80',
    canopyDeep: '#69a6f5',
    canopyMid: '#a3d0ff',
    canopyLight: '#ebf7ff',
    haloColor: 'rgba(130, 192, 255, 0.46)',
    accentColor: '#ffe19c',
    blossomColor: '#fff6da',
    groundStart: '#dceeff',
    groundEnd: '#c7e2ff',
  },
};

function dominantCategory(tree: SkillTree): Category {
  const counts = new Map<Category, number>();
  for (const node of tree.nodes) {
    counts.set(node.category, (counts.get(node.category) ?? 0) + 1);
  }
  let best: Category = 'other';
  let max = 0;
  for (const [cat, count] of counts.entries()) {
    if (count > max) {
      max = count;
      best = cat;
    }
  }
  return best;
}

export function resolveDreamTreeTheme(goal: string, tree: SkillTree): DreamTreeTheme {
  const text = `${goal} ${tree.title} ${tree.analysis?.domain ?? ''}`.toLowerCase();

  if (/音乐|吉他|钢琴|声乐|作曲|编曲|小提琴|尤克里里|唱歌|music|guitar|piano/i.test(text)) {
    return THEMES['music-note'];
  }
  if (/游戏|unity|godot|unreal|pixel|rpg|独立开发|game/i.test(text)) {
    return THEMES['game-crystal'];
  }
  if (/咖啡|烘焙|做饭|料理|茶道|调酒|美食|甜品|coffee|cook|bak/i.test(text)) {
    return THEMES['amber-brew'];
  }
  if (/设计|插画|画画|板绘|摄影|视频|剪辑|美术|ui|ux|figma|blender|电影|短片|art|design|photo/i.test(text)) {
    return THEMES['sakura-art'];
  }
  if (/编程|前端|后端|全栈|算法|python|rust|java|typescript|react|ai|agent|大模型|机器学习|开发|code|dev|ml/i.test(text)) {
    return THEMES['star-code'];
  }
  if (/日语|英语|法语|德语|韩语|西语|语言|写作|小说|文学|阅读|口语|雅思|托福|language|write/i.test(text)) {
    return THEMES['feather-book'];
  }
  if (/健身|减脂|增肌|跑步|瑜伽|游泳|体态|运动|马拉松|冥想|fitness|run|yoga/i.test(text)) {
    return THEMES['emerald-wind'];
  }
  if (/创业|商业|副业|运营|营销|电商|金融|投资|理财|产品经理|cfa|business|finance|product/i.test(text)) {
    return THEMES['gold-beacon'];
  }

  const cat = dominantCategory(tree);
  if (cat === 'code' || cat === 'tool') return THEMES['star-code'];
  if (cat === 'design' || cat === 'content') return THEMES['sakura-art'];
  if (cat === 'language') return THEMES['feather-book'];
  if (cat === 'body') return THEMES['emerald-wind'];
  if (cat === 'business') return THEMES['gold-beacon'];
  return THEMES['dream-star'];
}

export interface GrowthStageInfo {
  stage: 0 | 1 | 2 | 3 | 4;
  label: string;
  hint: string;
}

export function resolveGrowthStage(
  completedCount: number,
  totalCount: number,
): GrowthStageInfo {
  const ratio = totalCount > 0 ? completedCount / totalCount : 0;
  if (completedCount === 0 || ratio <= 0) {
    return {
      stage: 0,
      label: '梦想幼苗',
      hint: '点亮第一朵云，让小树苗开始抽芽',
    };
  }
  if (ratio < 0.3) {
    return {
      stage: 1,
      label: '破土萌芽',
      hint: '嫩枝正在向上舒展，继续点亮云朵',
    };
  }
  if (ratio < 0.65) {
    return {
      stage: 2,
      label: '枝繁叶茂',
      hint: '树冠越来越丰盈，微光在枝叶间聚集',
    };
  }
  if (ratio < 1) {
    return {
      stage: 3,
      label: '含苞生辉',
      hint: '梦想之花已悄悄点亮，离盛放只差几步',
    };
  }
  return {
    stage: 4,
    label: '繁茂盛放',
    hint: '这棵梦想树已完整绽放，闪耀着你的光芒',
  };
}
