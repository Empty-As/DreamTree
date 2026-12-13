import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildSearchUrl,
  mapVideoItem,
  rankVideosByPlay,
  toCourseQuery,
} from '../server/bilibili.mjs';

test('mapVideoItem 清洗标题、封面与统计字段', () => {
  const video = mapVideoItem({
    bvid: 'BV1rpWjevEip',
    title: '<em class="keyword">Python</em> &amp; 数据分析 教程',
    author: '某个 UP 主',
    pic: '//i2.hdslb.com/bfs/archive/example.jpg',
    duration: '12:34',
    play: 12345,
    pubdate: 1724338758,
  });

  assert.deepEqual(video, {
    bvid: 'BV1rpWjevEip',
    title: 'Python & 数据分析 教程',
    author: '某个 UP 主',
    cover: 'https://i2.hdslb.com/bfs/archive/example.jpg',
    duration: '12:34',
    play: 12345,
    pubdate: 1724338758,
    url: 'https://www.bilibili.com/video/BV1rpWjevEip',
  });
});

test('mapVideoItem 兼容 http 封面、缺失封面与异常计数', () => {
  const video = mapVideoItem({
    bvid: 'BV1rpWjevEip',
    title: '正常标题',
    author: '',
    pic: 'http://i0.hdslb.com/cover.jpg',
    duration: '',
    play: '--',
    pubdate: '1724338758',
  });
  assert.equal(video.cover, 'https://i0.hdslb.com/cover.jpg');
  assert.equal(video.author, '未知 UP 主');
  assert.equal(video.play, 0);
  assert.equal(video.pubdate, 1724338758);

  const noCover = mapVideoItem({
    bvid: 'BV1rpWjevEip',
    title: '无封面',
    pic: '',
  });
  assert.equal(noCover.cover, '');
});

test('mapVideoItem 过滤非法 bvid 与空标题', () => {
  assert.equal(mapVideoItem({ bvid: 'av123', title: '标题' }), null);
  assert.equal(mapVideoItem({ bvid: 'BV1', title: '标题' }), null);
  assert.equal(mapVideoItem({ bvid: 'BV1rpWjevEip', title: '<em></em>' }), null);
  assert.equal(mapVideoItem(null), null);
  assert.equal(mapVideoItem({}), null);
});

test('buildSearchUrl 正确编码中文关键词', () => {
  assert.equal(
    buildSearchUrl('Python 零基础 教程'),
    'https://search.bilibili.com/all?keyword=Python%20%E9%9B%B6%E5%9F%BA%E7%A1%80%20%E6%95%99%E7%A8%8B',
  );
});

test('rankVideosByPlay 按播放量降序并优先保留热门课程', () => {
  const videos = [
    { bvid: 'BV1', play: 500 },
    { bvid: 'BV2', play: 50_000 },
    { bvid: 'BV3', play: 20_000 },
    { bvid: 'BV4', play: 15_000 },
    { bvid: 'BV5', play: 12_000 },
  ];
  const ranked = rankVideosByPlay(videos, 3);
  assert.deepEqual(ranked.map((video) => video.bvid), ['BV2', 'BV3', 'BV4']);
});

test('rankVideosByPlay 在冷门领域自动放宽播放量门槛', () => {
  const videos = [
    { bvid: 'BV1', play: 900 },
    { bvid: 'BV2', play: 300 },
  ];
  const ranked = rankVideosByPlay(videos, 2);
  assert.deepEqual(ranked.map((video) => video.bvid), ['BV1', 'BV2']);
});

test('toCourseQuery 会补充教程关键词且不重复', () => {
  assert.equal(toCourseQuery('游戏设计 入门'), '游戏设计 入门 教程');
  assert.equal(toCourseQuery('Python 零基础 教程'), 'Python 零基础 教程');
  assert.equal(toCourseQuery('产品经理 课程'), '产品经理 课程');
});

test('rankVideosByPlay 优先课程标题而不是纯娱乐高播放视频', () => {
  const videos = [
    { bvid: 'ENTERTAIN', title: '游戏实况：全网最搞笑的一局', play: 9_000_000 },
    { bvid: 'COURSE1', title: '游戏设计入门教程：从核心循环开始', play: 50_000 },
    { bvid: 'COURSE2', title: 'Unity 系统课程 第一季', play: 20_000 },
    { bvid: 'COURSE3', title: '零基础学习关卡设计', play: 15_000 },
    { bvid: 'COURSE4', title: '游戏策划公开课', play: 12_000 },
  ];
  const ranked = rankVideosByPlay(videos, 3);
  assert.deepEqual(
    ranked.map((video) => video.bvid),
    ['COURSE1', 'COURSE2', 'COURSE3'],
  );
});

test('rankVideosByPlay 用核心词进一步排除跑偏的课程', () => {
  const videos = [
    { bvid: 'MODELING', title: 'ZBrush 游戏建模 入门教程', play: 800_000 },
    { bvid: 'DESIGN1', title: '游戏设计入门：核心循环与目标', play: 50_000 },
    { bvid: 'DESIGN2', title: '游戏设计教程：从创意到原型', play: 30_000 },
  ];
  const ranked = rankVideosByPlay(videos, 3, '游戏设计 入门');
  assert.deepEqual(
    ranked.map((video) => video.bvid),
    ['DESIGN1', 'DESIGN2'],
  );
});
