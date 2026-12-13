import test from 'node:test';
import assert from 'node:assert/strict';
import { createLocalTree } from '../shared/local-trees.js';
import { personalizeTree, PersonalizeError } from '../server/personalize.mjs';

const config = {
  apiKey: 'test-key',
  baseUrl: 'http://mock-ai.local',
  model: 'deepseek-chat',
  aiTimeoutMs: 2_000,
};

function responseWith(content) {
  return new Response(
    JSON.stringify({ choices: [{ message: { content } }] }),
    { status: 200, headers: { 'Content-Type': 'application/json' } },
  );
}

function personalizedPayload(tree) {
  return {
    summary: '围绕你的目标，从基础到作品逐步推进。',
    nodes: tree.nodes.map((node, index) => ({
      id: node.id,
      name: `定制模块 ${index + 1}`,
      description: `针对你的目标练习第 ${index + 1} 个模块，学完能独立完成一个小任务。`,
      keywords: [`定制 搜索 ${index + 1}`, '专项 练习'],
    })),
  };
}

test('个性化保持结构、id 和阶段不变，并合并标题', async (t) => {
  const originalFetch = globalThis.fetch;
  const tree = createLocalTree('零基础转行做前端');
  let requestBody;
  globalThis.fetch = async (url, init) => {
    requestBody = JSON.parse(init.body);
    return responseWith(JSON.stringify(personalizedPayload(tree)));
  };
  t.after(() => {
    globalThis.fetch = originalFetch;
  });

  const result = await personalizeTree('零基础转行做前端', tree, config);

  assert.equal(result.updated, tree.nodes.length);
  assert.equal(result.tree.nodes.length, tree.nodes.length);
  assert.equal(result.tree.stages.length, tree.stages.length);
  assert.deepEqual(
    result.tree.nodes.map((node) => node.id),
    tree.nodes.map((node) => node.id),
  );
  assert.deepEqual(
    result.tree.nodes.map((node) => node.stageId),
    tree.nodes.map((node) => node.stageId),
  );
  assert.ok(result.tree.nodes.every((node) => node.name.startsWith('定制模块')));
  assert.ok(result.tree.summary.includes('目标'));
  assert.equal(requestBody.model, 'deepseek-chat');
  assert.equal(requestBody.response_format.type, 'json_object');
  assert.ok(requestBody.messages[1].content.includes('零基础转行做前端'));
});

test('只返回少量模块时判定个性化失败', async (t) => {
  const originalFetch = globalThis.fetch;
  const tree = createLocalTree('学会摄影');
  globalThis.fetch = async () =>
    responseWith(
      JSON.stringify({
        summary: '不完整',
        nodes: [
          {
            id: tree.nodes[0].id,
            name: '只有一个模块',
            description: '这段个性化不完整，应回退到本地模板。',
            keywords: ['搜索'],
          },
        ],
      }),
    );
  t.after(() => {
    globalThis.fetch = originalFetch;
  });

  await assert.rejects(
    () => personalizeTree('学会摄影', tree, config),
    PersonalizeError,
  );
});

test('模型返回非法 JSON 时抛错，交给上层回退', async (t) => {
  const originalFetch = globalThis.fetch;
  const tree = createLocalTree('想减脂十斤');
  globalThis.fetch = async () => responseWith('不是 JSON');
  t.after(() => {
    globalThis.fetch = originalFetch;
  });

  await assert.rejects(
    () => personalizeTree('想减脂十斤', tree, config),
    PersonalizeError,
  );
});
