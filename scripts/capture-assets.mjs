import { mkdir, writeFile } from 'node:fs/promises';
import { chromium } from '@playwright/test';

await mkdir('extension/icons', { recursive: true });
await mkdir('store/assets', { recursive: true });
const browser = await chromium.launch({ channel: 'chromium' });
try {
  const page = await browser.newPage();
  for (const size of [16, 32, 48, 128]) {
    const png = await page.evaluate((size) => {
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = size;
      const ctx = canvas.getContext('2d');
      ctx.scale(size / 128, size / 128);
      ctx.fillStyle = '#172d4c';
      ctx.beginPath();
      ctx.roundRect(0, 0, 128, 128, 27);
      ctx.fill();
      ctx.strokeStyle = '#aee8fb';
      ctx.lineWidth = 8;
      ctx.lineCap = ctx.lineJoin = 'round';
      for (const side of [-1, 1]) {
        ctx.save();
        ctx.translate(64, 0);
        ctx.scale(side, 1);
        ctx.beginPath();
        ctx.moveTo(33, 33);
        ctx.quadraticCurveTo(20, 32, 20, 47);
        ctx.quadraticCurveTo(20, 63, 10, 64);
        ctx.quadraticCurveTo(20, 65, 20, 81);
        ctx.quadraticCurveTo(20, 96, 33, 95);
        ctx.stroke();
        ctx.restore();
      }
      ctx.fillStyle = '#6de0b6';
      ctx.beginPath();
      ctx.arc(64, 64, 5, 0, Math.PI * 2);
      ctx.fill();
      return canvas.toDataURL().split(',')[1];
    }, size);
    await writeFile(`extension/icons/${size}.png`, Buffer.from(png, 'base64'));
  }
  for (const [width, height, name] of [[440, 280, 'promo-small'], [1400, 560, 'promo-marquee']]) {
    await page.setViewportSize({ width, height });
    const compact = width === 440;
    await page.setContent(`<body style="margin:0;background:#172d4c;color:#fff;font:600 ${compact ? 39 : 87}px system-ui;display:grid;align-content:center;gap:${compact ? 16 : 32}px;padding:0 ${compact ? 30 : 120}px;height:100vh"><div style="display:flex;align-items:center;gap:.3em"><b style="color:#aee8fb;font-family:monospace">{·}</b> JSONRevive</div><div style="font-weight:450;font-size:.49em;color:#d8e8ff">JSON Formatter &amp; Viewer</div><div style="font:500 .35em ui-monospace,monospace;color:#91e9c8">$[&quot;response&quot;][&quot;data&quot;]</div></body>`);
    await page.screenshot({ path: `store/assets/${name}.jpg`, type: 'jpeg', quality: 96 });
  }
} finally {
  await browser.close();
}
