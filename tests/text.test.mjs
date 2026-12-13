import test from 'node:test';
import assert from 'node:assert/strict';
import {
  cleanText,
  normalizeGoal,
  normalizeVideoQuery,
} from '../server/normalize.mjs';

test('cleanText 去掉 HTML 标签并解码实体', () => {
  assert.equal(
    cleanText('<em class="keyword">Python</em> &amp; 数据分析&nbsp;入门'),
    'Python & 数据分析 入门',
  );
  assert.equal(cleanText('<script>alert(1)</script>安全'), '安全');
  assert.equal(Array.from(cleanText('一二三四五六', 4)).length, 4);
});

test('normalizeGoal 校验长度与类型', () => {
  assert.deepEqual(normalizeGoal('  成为独立开发者  '), {
    ok: true,
    goal: '成为独立开发者',
  });
  assert.equal(normalizeGoal('').ok, false);
  assert.equal(normalizeGoal('a').ok, false);
  assert.equal(normalizeGoal('x'.repeat(121)).ok, false);
  assert.equal(normalizeGoal(null).ok, false);
});

test('normalizeVideoQuery 清理搜索关键词', () => {
  assert.deepEqual(normalizeVideoQuery('  Python  教程 '), {
    ok: true,
    value: 'Python 教程',
  });
  assert.equal(normalizeVideoQuery('   ').ok, false);
  assert.equal(normalizeVideoQuery(null).ok, false);
});
