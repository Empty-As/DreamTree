import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildLearningResources,
  resolvePlatformSearch,
} from '../shared/learning-resources.js';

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

test('resolvePlatformSearch 保证平台标签与真实跳转域名一致，不再把 Official Docs 错跳到 B站', () => {
  const musicDoc = resolvePlatformSearch('Official Docs', '多利亚调式乐理基础', '官方文档');
  assert.ok(musicDoc.url.startsWith('https://zh.wikipedia.org/'));
  assert.equal(musicDoc.platform, '维基百科');
  assert.equal(musicDoc.type, '概念百科');

  const ueDoc = resolvePlatformSearch('Official Docs', 'UE5 Level Editor', '官方文档');
  assert.ok(ueDoc.url.startsWith('https://dev.epicgames.com/'));
  assert.equal(ueDoc.platform, 'Epic 官方文档');

  const webDoc = resolvePlatformSearch('Official Docs', 'JavaScript Promise', '官方文档');
  assert.ok(webDoc.url.startsWith('https://developer.mozilla.org/'));
  assert.equal(webDoc.platform, 'MDN');

  const unknownPlatform = resolvePlatformSearch('某未知视频站', '手冲咖啡', '视频教程');
  assert.ok(unknownPlatform.url.startsWith('https://search.bilibili.com/'));
  assert.equal(unknownPlatform.platform, '哔哩哔哩');
  assert.equal(unknownPlatform.type, '视频教程');
});
