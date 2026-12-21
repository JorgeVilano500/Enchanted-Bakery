// Captures each public page's share images from a running production build:
//   screenshot  the top of the real page on a phone, attached by the share button
//   card        1200×630 link preview, made from the page's own hero
//
// Usage: npm run build && npm start, then in a second terminal: npm run share:images
// First time only: npx playwright install chromium
import { chromium } from 'playwright';
import { publicPages } from '../content/en/seo.ts';

const origin = process.argv[2] ?? 'http://localhost:3000';
const browser = await chromium.launch();

async function open(path, viewport, deviceScaleFactor) {
  const page = await browser.newPage({ viewport, deviceScaleFactor, colorScheme: 'light', reducedMotion: 'reduce' });
  await page.goto(new URL(path, origin).toString(), { waitUntil: 'load' });
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all([...document.images].filter((img) => img.loading === 'eager').map((img) => img.decode()));
  });
  return page;
}

async function save(page, publicPath, clip) {
  await page.screenshot({ path: `public${publicPath}`, type: 'jpeg', quality: 88, clip });
  await page.close();
  console.log(`public${publicPath}`);
}

try {
  for (const { path, screenshot, card, shareText } of publicPages) {
    // The top 520px stop just above the photo frame, so its "photo goes here" label isn't shared.
    const phone = await open(path, { width: 390, height: 844 }, 3);
    await save(phone, screenshot, { x: 0, y: 0, width: 390, height: 520 });

    const page = await open(path, { width: 1200, height: 630 }, 1);
    await page.evaluate((text) => {
      const hero = document.querySelector('main > section');
      const [copy, photo] = hero.querySelector('.wrap').children;
      document.querySelector('header').remove();
      photo.remove(); // still a placeholder
      copy.lastElementChild.remove(); // buttons do nothing in a picture
      const lede = copy.querySelector('p');
      lede.textContent = text;
      Object.assign(lede.style, { maxWidth: '30ch', textWrap: 'balance' });
      copy.parentElement.style.gridTemplateColumns = '1fr';
      Object.assign(hero.style, { height: '630px', padding: '0', border: '0', display: 'grid', alignItems: 'center' });
    }, shareText);
    await save(page, card.src);
  }
} finally {
  await browser.close();
}
