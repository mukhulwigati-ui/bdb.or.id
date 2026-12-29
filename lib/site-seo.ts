import type { Metadata } from 'next';
export const SITE_URL = 'https://www.bdb.or.id';
export const SITE_NAME = 'Balai Dakwah Banjarnegara';
export const SITE_IMAGE = `${SITE_URL}/images/banner.png`;
export const PUBLIC_PATHS = ['/', '/program', '/blog', '/kalkulator', '/peta-situs', '/tentang-kami', '/kontak', '/bantuan', '/faq', '/laporan', '/kebijakan-privasi', '/syarat-ketentuan', '/refund-policy'] as const;
export const PRIVATE_PATHS = ['/login', '/akun', '/donasi-saya', '/favorit', '/kuitansi', '/notifikasi', '/pengaturan', '/referral', '/fundraiser/stats', '/studio', '/pay-qris', '/donation', '/thank-you', '/auth', '/api'] as const;
export function publicMetadata(path: string, title: string, description: string): Metadata {
  const url = new URL(path, SITE_URL).href;
  return { title, description, alternates: { canonical: url }, openGraph: { type: 'website', locale: 'id_ID', siteName: SITE_NAME, title, description, url, images: [{ url: SITE_IMAGE, width: 1672, height: 941, alt: SITE_NAME }] }, twitter: { card: 'summary_large_image', title, description, images: [SITE_IMAGE] }, robots: {index:true,follow:true} };
}
export const noIndexMetadata: Metadata = { robots: { index: false, follow: false, googleBot: { index: false, follow: false } } };
export function validSlug(value: unknown): value is string {
  return typeof value === 'string' && value.length <= 160 && /^[a-z0-9]+(?:[-_][a-z0-9]+)*$/i.test(value);
}
export function validDate(value: unknown): Date | undefined {
  if(typeof value !== 'string') return undefined;
  const date=new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date;
}
