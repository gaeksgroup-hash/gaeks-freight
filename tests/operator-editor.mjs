import assert from 'node:assert/strict';
import { readFile, writeFile, unlink, readdir } from 'node:fs/promises';
import { randomBytes } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { chromium } from 'playwright';
import { findRuntime } from '../scripts/project-tools.mjs';

const base = process.env.GAEKS_TEST_BASE || 'http://127.0.0.1:4173';
if (!/^http:\/\/(127\.0\.0\.1|localhost):\d+$/.test(base)) throw new Error('Tes hanya boleh di localhost.');
await fetch(base + '/api/sync.php');
const contentPath = 'gaeks-private/site_content.json';
const usersPath = 'gaeks-private/operators.json';
const content = await readFile(contentPath);
const mediaPath = 'gaeks-private/media_library.json';
let media;
try { media = await readFile(mediaPath); } catch {}
const uploadsBefore = new Set(await readdir('public/uploads'));
let users;
try { users = await readFile(usersPath); } catch {}
const password = randomBytes(24).toString('hex');
const hash = spawnSync(findRuntime('php'), ['-r', 'echo password_hash(stream_get_contents(STDIN), PASSWORD_DEFAULT);'], { input: password, encoding: 'utf8' }).stdout;
let browser;
try {
  await writeFile(usersPath, JSON.stringify([{ username: 'operator-editor-test', displayName: 'Editor test', role: 'super_admin', active: true, passwordHash: hash }]));
  browser = await chromium.launch({ headless: true, channel: process.env.GAEKS_BROWSER_CHANNEL || undefined });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(base + '/operator/');
  await page.getByLabel('Username', { exact: true }).fill('operator-editor-test');
  await page.getByLabel('Kata sandi', { exact: true }).fill(password);
  await page.getByRole('button', { name: 'Masuk ke ruang kerja' }).click();
  await page.getByRole('navigation', { name: 'Modul operator' }).getByRole('button', { name: 'Layanan', exact: true }).click();
  await page.getByRole('button', { name: 'Edit', exact: true }).first().click();
  const picName = page.getByLabel('Nama PIC internal layanan');
  await picName.fill('PIC Uji Lokal');
  const pic = page.getByLabel('Tim kontak layanan');
  assert.ok(await pic.count());
  await pic.selectOption('air');
  await page.getByLabel('Tampilkan layanan di website').selectOption('draft');
  await page.getByRole('button', { name: 'Simpan ke server' }).click();
  await page.waitForTimeout(350);
  let stored = JSON.parse(await readFile(contentPath, 'utf8'));
  assert.equal(stored.services[0].picGroupId, 'air');
  assert.equal(stored.services[0].picName, 'PIC Uji Lokal');
  assert.equal(stored.services[0].status, 'draft');
  const publicDraftContent = await (await fetch(base + '/api/sync.php')).json();
  assert.ok(!publicDraftContent.services.some((service) => service.id === stored.services[0].id));
  await page.getByRole('button', { name: 'Edit', exact: true }).first().click();
  await page.getByLabel('Tampilkan layanan di website').selectOption('published');
  await page.getByRole('button', { name: 'Simpan ke server' }).click();
  await page.waitForTimeout(350);
  const serviceHtml = await (await fetch(`${base}/api/service.php?slug=${stored.services[0].id}`)).text();
  assert.match(serviceHtml, /mailto:aksa@gaeks\.com/);
  assert.ok(!(await (await fetch(base + '/api/sync.php')).json()).services.some((service) => service.picName));

  await page.getByRole('navigation', { name: 'Modul operator' }).getByRole('button', { name: 'CMS Berita' }).click();
  await page.getByRole('button', { name: 'Tulis berita' }).click();
  await page.getByRole('textbox', { name: 'Judul', exact: true }).fill('Tes editor berita lokal');
  await page.getByLabel('Ringkasan').fill('Pemeriksaan format artikel.');
  const editor = page.getByRole('textbox', { name: 'Isi artikel' });
  await editor.click();
  await editor.fill('Paragraf uji.');
  await page.getByRole('toolbar', { name: 'Format isi artikel' }).getByRole('button', { name: 'Tabel' }).click();
  await editor.evaluate((el) => { const data = new DataTransfer(); data.setData('text/html', '<p><strong>Format aman</strong><script>alert(1)</script></p>'); el.dispatchEvent(new ClipboardEvent('paste', { clipboardData: data, bubbles: true, cancelable: true })); });
  const sampleImage = await readFile('public/uploads/1789234509_387710.webp');
  await page.locator('.article-editor-upload input').setInputFiles([{ name: 'one.webp', mimeType: 'image/webp', buffer: sampleImage }, { name: 'two.webp', mimeType: 'image/webp', buffer: sampleImage }]);
  await page.locator('.article-editor-upload').getByText('Gambar (bisa banyak)').waitFor();
  assert.equal(await editor.locator('img').count(), 2);
  assert.equal(await editor.locator('script').count(), 0);
  for (const width of [375, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.screenshot({ path: `test-results/operator-editor-${width}.png` });
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `Operator overflow at ${width}`);
  }
  await page.getByLabel('Status publikasi').selectOption('published');
  await page.getByRole('button', { name: 'Simpan ke server' }).click();
  await page.waitForTimeout(400);
  stored = JSON.parse(await readFile(contentPath, 'utf8'));
  const article = stored.articles.find((item) => item.title === 'Tes editor berita lokal');
  assert.ok(article);
  assert.match(article.content, /<table>/);
  assert.equal((article.content.match(/<img /g) || []).length, 2);
  assert.ok(!article.content.includes('<script'));
  const articleUrl = `${base}/berita/${article.slug}/`;
  const serverHtml = await (await fetch(articleUrl)).text();
  assert.match(serverHtml, /<table>/);
  assert.equal((serverHtml.match(/<img src="\/uploads\//g) || []).length, 2);
  await page.goto(articleUrl);
  await page.locator('.news-prose table').first().waitFor();
  assert.equal(await page.locator('.news-prose img').count(), 2);
  for (const width of [375, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.screenshot({ path: `test-results/operator-news-${width}.png` });
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `News overflow at ${width}`);
  }
  assert.deepEqual(errors, []);
  console.log('PASS: PIC, visibility, rich article, two uploads, sanitization, 375/768/1024/1440 screenshots and overflow.');
} finally {
  await browser?.close();
  await writeFile(contentPath, content);
  if (media === undefined) await unlink(mediaPath).catch(() => {}); else await writeFile(mediaPath, media);
  for (const name of await readdir('public/uploads')) if (!uploadsBefore.has(name)) await unlink(`public/uploads/${name}`);
  if (users === undefined) await unlink(usersPath).catch(() => {}); else await writeFile(usersPath, users);
}
