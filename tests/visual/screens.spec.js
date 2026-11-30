// 폰·태블릿 너비의 주요 화면을 기준 그림과 비교한다.
// 입체 캔버스(2D로 그리는 좌우 그림)와 구슬 캔버스는 그린 뒤 멈추고, 가장자리 안티앨리어싱만 허용한다.
import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '../..');
const fontPkg = join(root, 'node_modules/@fontsource/noto-sans-kr');
const fontFiles = join(fontPkg, 'files');
const fixtures = join(here, 'fixtures');
const freezeCss = join(here, 'freeze.css');

const VIEWPORTS = [
  { width: 360, height: 800 },
  { width: 390, height: 844 },
  { width: 430, height: 932 },
  { width: 768, height: 1024 },
  { width: 1024, height: 768 },
];

function fontCss() {
  const parts = [];
  for (const subset of ['korean', 'latin']) {
    for (const weight of [400, 500, 600, 700]) {
      const file = join(fontPkg, `${subset}-${weight}.css`);
      parts.push(readFileSync(file, 'utf8').replace(/url\(\.\/files\//g, 'url(/__visual_fonts/'));
    }
  }
  return parts.join('\n');
}

const injectedFonts = fontCss();

// 글자 화면은 거의 같아야 한다. 큰 캔버스는 비율로, 작은 구슬은 픽셀 수로 여유를 둔다.
const uiShot = {
  animations: 'disabled',
  caret: 'hide',
  scale: 'css',
  stylePath: freezeCss,
  threshold: 0.2,
  maxDiffPixelRatio: 0.001,
};
const canvasShot = {
  ...uiShot,
  // 확대한 그림의 가장자리만 어긋난다. 그림 전체가 옮겨지면 이 비율을 넘는다.
  threshold: 0.3,
  maxDiffPixelRatio: 0.02,
};
const orbShot = {
  ...uiShot,
  threshold: 0.3,
  maxDiffPixelRatio: undefined,
  maxDiffPixels: 80,
};

async function prepare(page) {
  await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: 'light', forcedColors: 'none' });
  await page.clock.install({ time: new Date('2026-11-30T00:00:00Z') });
  await page.addInitScript(() => {
    const reject = () => Promise.reject(new Error('visual-test'));
    Element.prototype.requestFullscreen = reject;
    Document.prototype.exitFullscreen = () => Promise.resolve();
    if (screen.orientation) screen.orientation.lock = reject;
    navigator.wakeLock = { request: reject };
  });
  await page.route('**/*', async (route) => {
    const url = new URL(route.request().url());
    if (url.pathname.startsWith('/__visual_fonts/')) {
      return route.fulfill({
        path: join(fontFiles, url.pathname.slice('/__visual_fonts/'.length)),
        contentType: 'font/woff2',
      });
    }
    const documentRequest = route.request().resourceType() === 'document'
      && (url.pathname === '/' || url.pathname === '/index.html');
    if (!documentRequest) return route.continue();
    const response = await route.fetch();
    const html = (await response.text()).replace('</head>', `<style id="visual-fonts">${injectedFonts}</style></head>`);
    return route.fulfill({ status: response.status(), contentType: 'text/html; charset=utf-8', body: html });
  });
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.locator('#home h1').waitFor();
  await page.evaluate(async () => {
    await document.fonts.ready;
    for (const weight of [400, 500, 600, 700]) {
      await document.fonts.load(`${weight} 32px Figtree`);
      await document.fonts.load(`${weight} 32px "Noto Sans KR"`);
    }
  });
  const fontsReady = await page.evaluate(() => {
    const loaded = [...document.fonts].filter((face) => face.family.includes('Noto Sans KR') && face.status === 'loaded');
    const canvas = document.createElement('canvas');
    const g = canvas.getContext('2d');
    g.font = '32px "Noto Sans KR"';
    return loaded.length >= 4 && g.measureText('갤럭시').width > 40;
  });
  expect(fontsReady).toBe(true);
  const reduced = await page.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
  expect(reduced).toBe(true);
  // 첫 프레임의 은빛·구슬·빔을 정한 뒤 멈춘다. 감상 화면의 3.5초 숨김 타이머는 건드리지 않는다.
  await page.clock.runFor(80);
}

async function settleCanvas(page, selector, minInk) {
  await expect.poll(async () => page.evaluate((sel) => {
    const canvas = document.querySelector(sel);
    if (!canvas || canvas.hidden || canvas.width < 8 || canvas.height < 8) return 0;
    const ctx = canvas.getContext('2d');
    if (!ctx) return 0;
    const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
    let ink = 0;
    for (let i = 0; i < data.length; i += 64) {
      if (data[i] + data[i + 1] + data[i + 2] > 18 && data[i + 3] > 12) ink += 1;
    }
    return ink;
  }, selector), { timeout: 10_000 }).toBeGreaterThan(minInk);
  await page.clock.runFor(40);
}

async function openViewer(page) {
  await page.setInputFiles('#file', join(fixtures, 'sbs.png'));
  await expect(page.locator('#view')).toBeVisible();
  await settleCanvas(page, '#cv', 20);
  // 화면 전환 물결은 620ms. 끝나면 필터가 걷힌다. 조작 막대는 3.5초 뒤에야 숨는다.
  await page.clock.runFor(900);
  await expect.poll(() => page.locator('#view').evaluate((el) => getComputedStyle(el).filter)).toBe('none');
}

async function audit(page, name) {
  if (!process.env.VISUAL_AUDIT) return;
  const issues = await page.evaluate(() => {
    const problems = [];
    const root = document.documentElement;
    if (root.scrollWidth > window.innerWidth + 1) {
      problems.push({ kind: 'page-x', scrollWidth: root.scrollWidth, innerWidth: window.innerWidth });
    }
    const card = document.getElementById('card');
    const dialog = document.getElementById('calib');
    if (card && dialog && dialog.open) {
      const c = card.getBoundingClientRect();
      const d = dialog.getBoundingClientRect();
      if (c.left < d.left - 1 || c.right > d.right + 1 || c.top < d.top - 1 || c.bottom > d.bottom + 1) {
        problems.push({
          kind: 'card-outside-dialog',
          card: { w: Math.round(c.width), h: Math.round(c.height), l: Math.round(c.left), r: Math.round(c.right) },
          dialog: { w: Math.round(d.width), l: Math.round(d.left), r: Math.round(d.right) },
        });
      }
    }
    for (const el of document.querySelectorAll('body *')) {
      const style = getComputedStyle(el);
      if (style.display === 'none' || style.visibility === 'hidden') continue;
      if (el.closest('[hidden]')) continue;
      const box = el.getBoundingClientRect();
      if (box.width < 2 || box.height < 2) continue;
      if (box.right > window.innerWidth + 1 || box.left < -1) {
        problems.push({
          kind: 'viewport',
          tag: el.tagName,
          id: el.id,
          className: String(el.className).slice(0, 60),
          right: Math.round(box.right),
          width: Math.round(box.width),
          text: (el.innerText || '').replace(/\s+/g, ' ').slice(0, 60),
        });
      }
    }
    return problems;
  });
  if (issues.length) console.log(`AUDIT ${name}`, JSON.stringify(issues));
}

async function shoot(page, name, options) {
  await audit(page, name);
  await expect(page).toHaveScreenshot(`${name}.png`, options);
}

for (const viewport of VIEWPORTS) {
  test.describe(`${viewport.width}px`, () => {
    test.use({
      viewport,
      hasTouch: true,
      isMobile: true,
    });

    test.beforeEach(async ({ page }) => {
      await prepare(page);
    });

    test('홈', async ({ page }) => {
      await shoot(page, `home-${viewport.width}`, { ...uiShot, fullPage: true });
    });

    test('보는 법', async ({ page }) => {
      await page.locator('summary').click();
      await expect(page.locator('details')).toHaveJSProperty('open', true);
      await shoot(page, `help-${viewport.width}`, { ...uiShot, fullPage: true });
    });

    test('오류', async ({ page }) => {
      await page.setInputFiles('#file', join(fixtures, 'flat.png'));
      await expect(page.locator('#err')).toBeVisible();
      await expect(page.locator('#view')).toBeHidden();
      await shoot(page, `error-${viewport.width}`, { ...uiShot, fullPage: true });
    });

    test('여는 중', async ({ page }) => {
      await page.evaluate(() => {
        const busy = document.getElementById('busy');
        busy.hidden = false;
        document.getElementById('busytext').textContent = '사진을 여는 중…';
        document.getElementById('barfill').style.width = '42%';
      });
      await settleCanvas(page, '#busy canvas.fx-orb', 4);
      await shoot(page, `busy-${viewport.width}`, { ...orbShot, fullPage: true });
    });

    test('끌어다 놓기', async ({ page }) => {
      await page.evaluate(() => document.getElementById('drop').classList.add('over'));
      await expect(page.locator('#drop .fx-beam-wrap.is-on')).toBeVisible();
      await page.clock.runFor(40);
      await shoot(page, `drop-${viewport.width}`, { ...uiShot, fullPage: true });
    });

    test('감상', async ({ page }) => {
      await openViewer(page);
      await expect(page.locator('#ui')).not.toHaveClass(/hide/);
      await shoot(page, `view-${viewport.width}`, canvasShot);
    });

    test('조절', async ({ page }) => {
      await openViewer(page);
      await page.locator('#adj').click();
      await expect(page.locator('#panel')).toBeVisible();
      await shoot(page, `panel-${viewport.width}`, canvasShot);
    });

    test('크기 보정', async ({ page }) => {
      await openViewer(page);
      await page.locator('#adj').click();
      await page.locator('#calOpen').click();
      await expect(page.locator('#calib')).toBeVisible();
      await shoot(page, `calib-${viewport.width}`, canvasShot);
    });
  });
}
