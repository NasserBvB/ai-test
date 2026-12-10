#!/usr/bin/env node
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { readFileSync, mkdirSync, writeFileSync, copyFileSync, existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, '..');
const previewHtml = readFileSync(join(__dirname, 'store-screenshot-preview.html'));

const apps = [
  { dir: 'focus-utility', productPath: 'config/product.json' },
  { dir: 'spice-pour', productPath: 'config/product.json' },
  { dir: 'timber-clear', productPath: 'config/product.json' },
  { dir: 'shelf-reset', productPath: 'config/product.json' },
  { dir: 'numberlane-daily', productPath: 'config/product.json' },
  { dir: 'crate-drop', productPath: 'Assets/StreamingAssets/product.json' },
];

const shots = ['hero', 'gameplay', 'progress'];

function serve() {
  return new Promise((resolveServer) => {
    const server = createServer((req, res) => {
      if (req.url?.startsWith('/preview')) {
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end(previewHtml);
        return;
      }
      res.writeHead(404);
      res.end('not found');
    });
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      resolveServer({ server, port });
    });
  });
}

async function ensurePlaywright() {
  try {
    await import('playwright');
  } catch {
    await new Promise((res, rej) => {
      const p = spawn('npm', ['install', '--no-save', 'playwright@1.49.1'], {
        cwd: root,
        stdio: 'inherit',
      });
      p.on('exit', (code) => (code === 0 ? res() : rej(new Error('npm install playwright failed'))));
    });
  }
}

async function main() {
  await ensurePlaywright();
  const { chromium: cr } = await import('playwright');
  const { server, port } = await serve();
  const artifactRoot = '/opt/cursor/artifacts/store-screenshots';
  mkdirSync(artifactRoot, { recursive: true });

  const browser = await cr.launch({
    executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome-stable',
    headless: true,
    args: ['--no-sandbox', '--disable-dev-shm-usage'],
  });
  const page = await browser.newPage({
    viewport: { width: 1290, height: 2796 },
    deviceScaleFactor: 1,
  });

  const index = [];

  for (const app of apps) {
    const product = JSON.parse(
      readFileSync(join(root, 'apps', app.dir, app.productPath), 'utf8'),
    );
    const outDir = join(root, 'apps', app.dir, 'store', 'screenshots');
    mkdirSync(outDir, { recursive: true });
    const artDir = join(artifactRoot, app.dir);
    mkdirSync(artDir, { recursive: true });

    for (const shot of shots) {
      const encoded = encodeURIComponent(JSON.stringify(product));
      const url = `http://127.0.0.1:${port}/preview?shot=${shot}&p=${encoded}`;
      await page.goto(url, { waitUntil: 'networkidle' });
      await page.waitForTimeout(250);
      const fileName = `${shot}-1290x2796.png`;
      const dest = join(outDir, fileName);
      await page.locator('#stage').screenshot({ path: dest, type: 'png' });
      copyFileSync(dest, join(artDir, fileName));
      index.push({
        app: app.dir,
        productId: product.productId,
        name: product.brand?.name,
        shot,
        path: `apps/${app.dir}/store/screenshots/${fileName}`,
        artifact: `${artDir}/${fileName}`,
      });
      console.log('captured', app.dir, shot);
    }

    // Feature graphic 1024x500
    await page.setViewportSize({ width: 1024, height: 500 });
    const encoded = encodeURIComponent(JSON.stringify(product));
    await page.goto(
      `http://127.0.0.1:${port}/preview?shot=hero&p=${encoded}`,
      { waitUntil: 'networkidle' },
    );
    // Scale stage down visually by screenshotting and relying on CSS — simpler: capture cropped area
    await page.evaluate(() => {
      const stage = document.getElementById('stage');
      stage.style.width = '1024px';
      stage.style.height = '500px';
      stage.style.padding = '48px 56px';
      stage.querySelector('.phone')?.remove();
      stage.querySelector('h1').style.fontSize = '56px';
      stage.querySelector('.tag').style.fontSize = '24px';
      stage.querySelector('.brand').style.fontSize = '22px';
    });
    const featurePath = join(root, 'apps', app.dir, 'store', 'feature-graphic.png');
    await page.locator('#stage').screenshot({ path: featurePath, type: 'png' });
    copyFileSync(featurePath, join(artDir, 'feature-graphic.png'));
    await page.setViewportSize({ width: 1290, height: 2796 });
    console.log('captured feature', app.dir);
  }

  writeFileSync(
    join(artifactRoot, 'index.json'),
    JSON.stringify({ generatedAt: new Date().toISOString(), screenshots: index }, null, 2),
  );
  writeFileSync(
    join(root, 'apps', 'STORE_ASSETS.md'),
    `# Store assets

Generated phone screenshots (1290×2796) and Play feature graphics live under each app's \`store/\` folder.

| App | Screenshots | Metadata |
| --- | --- | --- |
${apps
  .map(
    (a) =>
      `| ${a.dir} | \`apps/${a.dir}/store/screenshots/\` | \`apps/${a.dir}/store/LISTING.md\` |`,
  )
  .join('\n')}

Artifact copies: \`/opt/cursor/artifacts/store-screenshots/\`.
`,
  );

  await browser.close();
  server.close();
  console.log('done', index.length, 'screenshots');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
