// Captures each public page's share images from a running production build:
//   screenshot  the top of the real page on a phone, attached by the share button
//   card        1200×630 link preview, made from the page's own parts
//
// Usage: npm run build && npm start, then in a second terminal: npm run share:images
// First time only: npx playwright install chromium
import { chromium } from 'playwright';
import { publicPages } from '../content/en/seo.ts';

const origin = process.argv[2] ?? 'http://localhost:3000';
const browser = await chromium.launch();

async function open(path, viewport, deviceScaleFactor) {
  const page = await browser.newPage({ viewport, deviceScaleFactor, colorScheme: 'light', reducedMotion: 'reduce' });
  // Counts as declining cookies, which keeps the cookie banner out of the pictures.
  await page.addInitScript(() => Object.defineProperty(navigator, 'globalPrivacyControl', { value: true }));
  // Wait for React too: it would undo changes made to the page before it starts.
  await page.goto(new URL(path, origin).toString(), { waitUntil: 'networkidle' });
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all([...document.images].filter((img) => img.loading === 'eager').map((img) => img.decode()));
  });
  return page;
}

async function save(page, publicPath, clip) {
  const file = `public${publicPath.split('?')[0]}`;
  await page.screenshot({ path: file, type: 'jpeg', quality: 88, clip });
  await page.close();
  console.log(file);
}

/** Turns each open page into its 1200×630 card. These run inside the browser. */
const composeCard = {
  // Wordmark, a short line and the four treats. Leaves out the "photo goes here" frame.
  '/': () => {
    const hero = document.querySelector('main > section');
    const wrap = hero.querySelector('.wrap');
    const [copy, photo] = wrap.children;
    const treats = document.createElement('div');
    for (const slide of document.querySelectorAll('article')) {
      const card = document.createElement('div');
      card.append(slide.querySelector('svg'), slide.querySelector('h3').textContent);
      Object.assign(card.style, {
        display: 'grid', justifyItems: 'center', gap: '6px', padding: '18px 8px 14px',
        background: 'var(--cream2)', border: '3px solid var(--deep)', borderRadius: '22px',
        boxShadow: '8px 8px 0 var(--blush-deep)', color: 'var(--forest)', font: '700 34px/1.1 var(--hand)',
      });
      card.firstChild.style.width = '112px';
      treats.append(card);
    }
    Object.assign(treats.style, { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '26px' });
    photo.replaceWith(treats);
    copy.lastElementChild.remove(); // buttons do nothing in a picture
    const line = copy.querySelector('p');
    line.textContent = 'Made to order and delivered around the Bay Area';
    Object.assign(line.style, { maxWidth: 'none', margin: '14px 0 0', fontSize: '40px' });
    Object.assign(wrap.style, { gridTemplateColumns: '1fr', alignContent: 'center', gap: '34px', width: '1080px' });
    Object.assign(hero.style, { height: '630px', padding: '0', border: '0', display: 'grid', alignItems: 'center' });
    document.querySelector('header').remove();
  },
  // The real contact section, centered.
  '/contact': () => {
    const section = document.querySelector('main > section');
    Object.assign(section.style, { height: '630px', padding: '0', display: 'grid', alignItems: 'center' });
    document.querySelector('header').remove();
  },
};

try {
  for (const { path, screenshot, card } of publicPages) {
    // The top 520px of the homepage stop just above the photo frame, so its label isn't shared.
    const phone = await open(path, { width: 390, height: 844 }, 3);
    await save(phone, screenshot, { x: 0, y: 0, width: 390, height: 520 });

    const page = await open(path, { width: 1200, height: 630 }, 1);
    await page.evaluate(composeCard[path]);
    await save(page, card.src);
  }
} finally {
  await browser.close();
}
