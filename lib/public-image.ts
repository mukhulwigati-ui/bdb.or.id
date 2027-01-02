/**
 * Resize public Sanity images without an image proxy or paid service.
 * Keep the original asset and framing (fit=max; existing object-cover styles
 * determine cropping). Other hosts, signed/previously transformed URLs and GIFs
 * are left untouched. The small local fallback is derived from banner.png.
 */
export function publicImage(
  source: string | null | undefined,
  candidateWidths: readonly number[],
  sizes: string,
): { src: string; srcSet?: string; sizes?: string } {
  const original = typeof source === 'string' && source.trim() ? source : '/images/banner.png';
  const widths = [...new Set(candidateWidths.filter(w => Number.isInteger(w) && w > 0))].sort((a,b) => a-b);
  if (!widths.length) return { src: original };

  const fallback = original === '/images/banner.png' || original === 'https://www.bdb.or.id/images/banner.png';
  if (fallback) {
    const variants = [240,480,960].filter(w => w >= widths[0]! && w <= Math.max(widths.at(-1)!,240));
    const selected = variants.length ? variants : [240];
    return {
      src: `/images/perf-v1/banner-${selected[0]}.webp`,
      srcSet: selected.map(w => `/images/perf-v1/banner-${w}.webp ${w}w`).join(', '),
      sizes,
    };
  }

  try {
    const url = new URL(original);
    const asset = /^\/images\/[a-z0-9-]+\/[a-z0-9-]+\/[a-f0-9]+-(\d+)x\d+\.(?:png|jpe?g|webp)$/i.exec(url.pathname);
    if (url.origin !== 'https://cdn.sanity.io' || !asset || url.search || url.hash || url.username || url.password) {
      return { src: original };
    }
    const nativeWidth = Number(asset[1]);
    if (!Number.isSafeInteger(nativeWidth) || nativeWidth < 1) return { src: original };
    const candidates = [...new Set(widths.map(w => Math.min(w, nativeWidth)))];
    const atWidth = (w: number) => `${original}?w=${w}&fit=max&q=80&fm=webp`;
    return {
      src: atWidth(candidates[0]!),
      srcSet: candidates.map(w => `${atWidth(w)} ${w}w`).join(', '),
      sizes,
    };
  } catch {
    return { src: original };
  }
}
