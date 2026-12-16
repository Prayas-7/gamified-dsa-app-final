import { chromium } from 'playwright';
import fs from 'node:fs';

const BASE = 'http://localhost:3000';
fs.mkdirSync('shots', { recursive: true });
const log = [];
const browser = await chromium.launch();
const context = await browser.newContext({
  viewport: { width: 1280, height: 800 }, colorScheme: 'dark',
  recordVideo: { dir: 'video', size: { width: 1280, height: 800 } },
});
const page = await context.newPage();
page.on('pageerror', (e) => log.push(`PAGE ERROR ${e.message}`));
page.on('console', (m) => m.type() === 'error' && log.push(`CONSOLE ${m.text()}`));
page.setDefaultTimeout(15000);

const pause = (ms = 900) => page.waitForTimeout(ms);
const shot = async (name) => { await pause(); await page.screenshot({ path: `shots/${name}.png` }); };
const button = (name) => page.getByRole('button', { name, exact: true });
const click = async (name) => { await button(name).click(); await pause(); };
const answer = async (option) => { await click(option); await page.getByRole('button', { name: /Confirm Answer/ }).click(); await pause(1800); };
const step = async (name, fn) => {
  try { await fn(); log.push(`OK   ${name}`); }
  catch (e) { log.push(`FAIL ${name}: ${e.message.split('\n')[0]}`); await shot(`fail-${name.replace(/\W+/g, '-')}`).catch(() => {}); }
};

await step('landing', async () => { await page.goto(BASE); await shot('01-landing'); });
await step('signup', async () => {
  await page.goto(`${BASE}/signup`);
  await page.getByPlaceholder('AlgoMaster99').fill('PreviewPlayer');
  await page.getByPlaceholder('you@example.com').fill('preview@example.com');
  const pw = page.locator('input[type=password]');
  await pw.nth(0).fill('preview-pass-1');
  await pw.nth(1).fill('preview-pass-1');
  await click('Create Account');
  await page.waitForURL('**/dashboard');
  await page.getByText('Up Next').waitFor();
  await shot('02-dashboard');
});
await step('course map', async () => { await page.goto(`${BASE}/dashboard/course`); await shot('03-course-map'); });
await step('locked level', async () => {
  await page.goto(`${BASE}/play/graphs`);
  await page.getByText('Level locked').waitFor();
  await shot('04-locked-level');
});
await step('arrays level', async () => {
  await page.goto(`${BASE}/play/arrays`);
  await click('Begin Level');
  await shot('05-arrays-puzzle');
  await page.getByRole('button', { name: '🍇' }).click();
  await pause(1800);
  await answer('4');
  await page.getByText('Level Complete!').waitFor();
  await shot('06-arrays-complete');
});
// unlock the topics in between through the real API
for (const levelId of ['linear-search', 'binary-search', 'bubble-sort', 'selection-sort', 'linked-lists', 'stacks']) {
  await step(`unlock ${levelId}`, async () => {
    const res = await page.request.post(`${BASE}/api/game/progress`, { data: { levelId } });
    if (!res.ok()) throw new Error(`status ${res.status()}`);
  });
}
await step('hash tables level', async () => {
  await page.goto(`${BASE}/play/hash-tables`);
  for (let i = 0; i < 3; i++) await click('Begin Level');
  await answer('Index 5');
  await shot('07-hash-buckets');
  await page.getByRole('button', { name: 'Idx 3' }).click();
  await pause(2800);
  for (let i = 0; i < 3; i++) await click('Begin Level');
  await shot('08-hash-chaining');
  await click('5');
  await click('10');
  await pause(1500);
  await answer('O(1)');
  await page.getByText('Level Complete!').waitFor();
  await shot('09-hash-complete');
});
await step('trees unlock', async () => {
  const res = await page.request.post(`${BASE}/api/game/progress`, { data: { levelId: 'trees' } });
  if (!res.ok()) throw new Error(`status ${res.status()}`);
});
await step('graph level (different valid BFS order)', async () => {
  await page.goto(`${BASE}/play/graphs`);
  await click('Begin Level');
  for (const n of ['A', 'E', 'D', 'C']) await click(n);
  await shot('10-graph-traversal');
  for (const n of ['G', 'B', 'F']) await click(n);
  await pause(1500);
  await answer('Queue');
  await page.getByText('Level Complete!').waitFor();
});
await step('leaderboard', async () => { await page.goto(`${BASE}/dashboard/leaderboard`); await page.getByText('(you)').waitFor(); await shot('11-leaderboard'); });
await step('achievements', async () => { await page.goto(`${BASE}/dashboard/achievements`); await shot('12-achievements'); });
await step('practice without CMS', async () => {
  await page.goto(`${BASE}/dashboard/puzzlemode/arrays`);
  await page.getByText('Challenges are unavailable').waitFor();
  await shot('13-practice-no-cms');
});
await step('phone width', async () => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`${BASE}/dashboard`);
  await page.getByText('Up Next').waitFor();
  await shot('14-phone');
});

const video = page.video();
await context.close();
await video.saveAs('shots/walkthrough.webm');
await browser.close();
fs.writeFileSync('shots/result.txt', log.join('\n') + '\n');
console.log(log.join('\n'));
