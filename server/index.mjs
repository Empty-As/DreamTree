import http from 'node:http';
import path from 'node:path';
import { existsSync } from 'node:fs';
import express from 'express';
import { config } from './config.mjs';
import { createApp, errorHandler } from './app.mjs';

const { app } = createApp({ config });
const server = http.createServer(app);

/** @type {import('vite').ViteDevServer | undefined} */
let vite;

if (config.isProd) {
  const distDir = path.join(config.rootDir, 'dist');
  if (!existsSync(path.join(distDir, 'index.html'))) {
    console.error('找不到 dist/index.html，请先运行 npm run build');
    process.exit(1);
  }
  app.use(express.static(distDir, { index: false, maxAge: '1h' }));
  app.use((req, res, next) => {
    if (req.method !== 'GET' || req.path.startsWith('/api/')) {
      next();
      return;
    }
    res.setHeader('Cache-Control', 'no-cache');
    res.sendFile(path.join(distDir, 'index.html'), (error) => {
      if (error) next(error);
    });
  });
} else {
  const { createServer } = await import('vite');
  vite = await createServer({
    root: config.rootDir,
    appType: 'spa',
    server: {
      middlewareMode: true,
      hmr: { server },
    },
  });
  app.use(vite.middlewares);
}

app.use(errorHandler);

server.on('error', (error) => {
  if (error?.code === 'EADDRINUSE') {
    console.error(
      `端口 ${config.port} 已被占用，请在 .env.local 里修改 PORT 后重试。`,
    );
  } else {
    console.error('[dreamtree] 服务启动失败:', error);
  }
  process.exit(1);
});

server.listen(config.port, config.host, () => {
  const displayHost = config.host === '0.0.0.0' ? '127.0.0.1' : config.host;
  console.log('');
  console.log('  DreamTree · 梦想技能树');
  console.log(`  本机地址: http://${displayHost}:${config.port}`);
  if (config.aiEnabled) {
    console.log(`  生成模式: Model Agent（${config.model} · 插件 ${config.styleSkill}）`);
  } else {
    console.log(`  生成模式: 本地模板（插件已预装 ${config.styleSkill}，可在右上角「配置 Agent」接入模型）`);
  }
  console.log('');
});

let closing = false;
async function shutdown() {
  if (closing) return;
  closing = true;
  try {
    await vite?.close();
  } catch {
    /* 忽略关闭时的错误 */
  }
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(0), 1_500).unref();
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
