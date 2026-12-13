import test from 'node:test';
import assert from 'node:assert/strict';
import { buildLearningResources } from '../shared/learning-resources.js';

test('编程类资源包含官方文档与高校平台', () => {
  const resources = buildLearningResources('前端 入门', 'code');
  assert.equal(resources.length, 4);
  assert.equal(new Set(resources.map((item) => item.id)).size, resources.length);
  assert.ok(resources.some((item) => item.id === 'mdn'));
  assert.ok(resources.some((item) => item.id === 'mooc'));
  assert.ok(resources.every((item) => item.url.startsWith('https://')));
  assert.ok(decodeURIComponent(resources[0].url).includes('前端 入门'));
});

test('语言类资源会根据语言选择平台', () => {
  const japanese = buildLearningResources('日语 N2', 'language');
  assert.ok(japanese.some((item) => item.id === 'nhk'));
  const english = buildLearningResources('英语口语', 'language');
  assert.ok(english.some((item) => item.id === 'bbc'));
});

test('游戏开发和设计类资源包含对应平台', () => {
  assert.ok(
    buildLearningResources('Unity 游戏开发', 'tool').some(
      (item) => item.id === 'unity',
    ),
  );
  assert.ok(
    buildLearningResources('UI 设计', 'design').some((item) => item.id === 'figma'),
  );
});

test('URL 中的搜索词会被正确编码', () => {
  const resources = buildLearningResources('Python 零基础', 'code');
  assert.ok(resources.every((item) => !item.url.includes(' ')));
});
