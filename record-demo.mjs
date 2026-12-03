// Record a real interaction pass of the specimen: autoplay, scrub, ease swap.
// Uses CDP screencast so the video is the page's actual pixels at run time.
import { createRequire } from 'module';
import fs from 'fs';
import path from 'path';
const require = createRequire(import.meta.url);
const NODE = '/opt/data/integrations/node/node_modules';
const { chromium } = require(path.join(NODE, 'playwright'));

const CHROME = process.env.STUDIO_QA_CHROME || '/opt/data/.cache/ms-playwright/chromium-1247/chrome-linux64/chrome';
const OUT = '/opt/data/projects/anime-specimen/demo-frames';
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch({
  executablePath: CHROME,
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--hide-scrollbars', '--force-color-profile=srgb'],
});
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
await page.goto('http://127.0.0.1:8795/index.html', { waitUntil: 'networkidle' });
await page.waitForFunction(() => window.__specimenReady === true, null, { timeout: 20000 });

const client = await page.context().newCDPSession(page);
let n = 0;
client.on('Page.screencastFrame', async (f) => {
  fs.writeFileSync(path.join(OUT, `f${String(n++).padStart(5, '0')}.png`), Buffer.from(f.data, 'base64'));
  try { await client.send('Page.screencastFrameAck', { sessionId: f.sessionId }); } catch {}
});
await client.send('Page.startScreencast', { format: 'png', maxWidth: 1440, maxHeight: 900, everyNthFrame: 1 });

const wait = (ms) => page.waitForTimeout(ms);
const track = page.locator('#track');
const box = await track.boundingBox();
const xAt = (p) => box.x + box.width * Math.min(1, Math.max(0, p));
const yMid = box.y + box.height * 0.45;

const st = () => page.evaluate(() => window.__state());
// 1. let one full pass play
await wait(3700);
console.log('after autoplay', await st());

// 2. pause, then scrub forward slowly and back
await page.locator('#play').click();
await wait(350);
console.log('after pause', await st());
await page.mouse.move(xAt(0.02), yMid);
await page.mouse.down();
for (let p = 0.02; p <= 1.0; p += 0.02) { await page.mouse.move(xAt(p), yMid); await wait(45); }
for (let p = 1.0; p >= 0.34; p -= 0.03) { await page.mouse.move(xAt(p), yMid); await wait(35); }
await page.mouse.up();
await wait(450);

// 3. swap easing and play the elastic pass
await page.locator('#ease').click();
await wait(250);
console.log('after ease', await st());
await page.locator('#play').click();
await wait(600);
console.log('playing?', await st());
await wait(3000);
console.log('late', await st());
await page.locator('#play').click();
await wait(700);
console.log('end', await st());

await client.send('Page.stopScreencast');
await browser.close();
console.log('frames', n);
