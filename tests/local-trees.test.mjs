import test from 'node:test';
import assert from 'node:assert/strict';
import { createLocalTree } from '../shared/local-trees.js';

const CATEGORIES = new Set([
  'code',
  'design',
  'content',
  'business',
  'language',
  'body',
  'mind',
  'tool',
  'other',
]);

const GOALS = [
  '成为一名独立游戏开发者',
  '零基础转行做前端',
  '学做 UI 设计',
  '想学插画',
  '半年内通过日语 N2',
  '想减脂十斤',
  '学会摄影',
  '做短视频',
  '做小红书副业',
  '考研上岸',
  '学吉他',
  '学会做饭',
  '环游世界',
];

function assertValidTree(tree, goal) {
  assert.equal(tree.title, goal.slice(0, 24));
  assert.ok(tree.summary.length > 0 && Array.from(tree.summary).length <= 90);
  assert.ok(tree.stages.length >= 2 && tree.stages.length <= 4);
  assert.ok(tree.nodes.length >= 5 && tree.nodes.length <= 16);

  const stageIds = new Set(tree.stages.map((stage) => stage.id));
  const nodeIds = new Set(tree.nodes.map((node) => node.id));
  assert.equal(nodeIds.size, tree.nodes.length, '技能 id 必须唯一');

  for (const node of tree.nodes) {
    assert.ok(stageIds.has(node.stageId), `未知阶段：${node.stageId}`);
    assert.ok(CATEGORIES.has(node.category), `未知类别：${node.category}`);
    assert.ok(node.level >= 1 && node.level <= 5);
    assert.ok(node.hours > 0);
    assert.ok(node.outcomes.length >= 1);
    assert.ok(node.keywords.length >= 1 && node.keywords.length <= 3);
    assert.ok(node.starter.length > 0);
    assert.ok(node.description.length > 0);
    for (const prerequisite of node.prerequisites) {
      assert.ok(nodeIds.has(prerequisite), `未知前置技能：${prerequisite}`);
    }
  }

  assert.equal(
    tree.totalHours,
    tree.nodes.reduce((sum, node) => sum + node.hours, 0),
  );
}

test('常见目标都能匹配到对应领域模板', () => {
  for (const goal of GOALS) {
    assertValidTree(createLocalTree(goal), goal);
  }

  assert.equal(createLocalTree('成为一名独立游戏开发者').stages[0].id, 'idea');
  assert.equal(createLocalTree('零基础转行做前端').stages[0].id, 'foundation');
  assert.equal(createLocalTree('学会摄影').stages[0].id, 'sense');
  assert.equal(createLocalTree('半年内通过日语 N2').stages[0].id, 'start');
});

test('未知目标回退到通用路径且仍然完整', () => {
  const tree = createLocalTree('写一本自己的小说');
  assertValidTree(tree, '写一本自己的小说');
  assert.equal(tree.stages[0].id, 'map');
  assert.ok(tree.nodes.some((node) => node.keywords.some((keyword) => keyword.includes('小说'))));
});

test('每次生成返回独立对象，不共享模板引用', () => {
  const first = createLocalTree('学会摄影');
  const second = createLocalTree('学会摄影');
  first.nodes[0].name = '被修改了';
  assert.notEqual(second.nodes[0].name, '被修改了');
});
