import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const distDir = path.resolve(__dirname, '..', 'dist');
const rootDir = path.resolve(__dirname, '..', '..');

if (!fs.existsSync(distDir)) {
  throw new Error(`dist directory not found at ${distDir}`);
}

// 1. 清理根目录上一次同步的构建产物，严格保留 CNAME / 01..05 / ROADMAP / README / subscriptions / xray-cloady / ai-usage.json / assets / vendor / site-src
const managedDirs = ['site-assets', 'models'];
for (const dir of managedDirs) {
  const target = path.join(rootDir, dir);
  if (fs.existsSync(target)) {
    fs.rmSync(target, { recursive: true, force: true });
  }
  const src = path.join(distDir, dir);
  if (fs.existsSync(src)) {
    fs.cpSync(src, target, { recursive: true });
  }
}

// 2. 同步两个入口与图标
for (const file of ['index.html', 'favicon.svg', 'express.html', 'express.svg']) {
  const src = path.join(distDir, file);
  const target = path.join(rootDir, file);
  if (fs.existsSync(src)) {
    fs.copyFileSync(src, target);
  }
}

console.log('[sync-root] Synced Vite build from', distDir, 'to', rootDir);
