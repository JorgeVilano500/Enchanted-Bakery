/** <meta> name holding the page's own screenshot. Written by pageMetadata(). */
export const SCREENSHOT_META = 'share-screenshot';

/** `retry`: the image was refused, so the next click should share without it. */
export type ShareOutcome = 'shared' | 'dismissed' | 'retry' | 'copied' | 'failed';

function readMeta(selector: string): string | undefined {
  return document.querySelector<HTMLMetaElement>(selector)?.content || undefined;
}

/** What to share, read from the current page's own metadata so every page describes itself. */
export function readPageShareData(): { title: string; text?: string; url: string } {
  return {
    title: readMeta('meta[property="og:title"]') ?? document.title,
    text: readMeta('meta[property="og:description"]'),
    url:
      document.querySelector<HTMLLinkElement>('link[rel="canonical"]')?.href ??
      window.location.origin + window.location.pathname,
  };
}

/** Loads the page's screenshot, or null when it has none or this browser can't share files. */
export async function loadScreenshot(): Promise<File | null> {
  const src = readMeta(`meta[name="${SCREENSHOT_META}"]`);
  const probe = new File([''], 'probe.jpg', { type: 'image/jpeg' });
  if (!src || !navigator.canShare?.({ files: [probe] })) return null;
  try {
    const response = await fetch(src);
    if (!response.ok) return null;
    const name = src.split('/').pop() ?? 'screenshot.jpg';
    const file = new File([await response.blob()], name, { type: 'image/jpeg' });
    return navigator.canShare({ files: [file] }) ? file : null;
  } catch {
    return null; // Offline or blocked: sharing still works without the picture.
  }
}

/** True when the visitor closed the share sheet, or it is already open. */
function isDismissal(error: unknown): boolean {
  return error instanceof DOMException && (error.name === 'AbortError' || error.name === 'InvalidStateError');
}

/**
 * Opens the share sheet, with the screenshot if there is one. Without sharing, copies the link.
 * Call straight from the click: Safari refuses share() once other async work has run.
 */
export async function sharePage(screenshot: File | null): Promise<ShareOutcome> {
  const data = readPageShareData();
  if (typeof navigator.share === 'function') {
    try {
      await navigator.share(screenshot ? { ...data, files: [screenshot] } : data);
      return 'shared';
    } catch (error) {
      if (isDismissal(error)) return 'dismissed';
      // A failed share uses up the click, so sharing just the link needs a new one.
      if (screenshot) return 'retry';
    }
  }
  try {
    await navigator.clipboard.writeText(data.url);
    return 'copied';
  } catch {
    return 'failed';
  }
}
