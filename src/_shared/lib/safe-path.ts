// `?next=` targets: same-origin paths only. A prefix check isn't enough — the
// URL parser also reads "/\\host" and "/<tab>/host" as another site.
export const safePath = (next: string | null, fallback = '/browse') => {
  if (!next?.startsWith('/')) return fallback;
  try {
    const url = new URL(next, window.location.origin);
    return url.origin === window.location.origin &&
      !url.pathname.startsWith('//')
      ? url.pathname + url.search + url.hash
      : fallback;
  } catch {
    return fallback;
  }
};
