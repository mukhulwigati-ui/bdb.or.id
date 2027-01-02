// Public list pages must use only the anonymously readable, published CMS dataset.
// Administrative tokens remain exclusive to existing private/write routes.
type PublicReadEnv = Pick<NodeJS.ProcessEnv, 'NEXT_PUBLIC_SANITY_PROJECT_ID' | 'NEXT_PUBLIC_SANITY_DATASET'>;

export function publicPublishedReadConfig(env: PublicReadEnv = process.env) {
  return {
    projectId: env.NEXT_PUBLIC_SANITY_PROJECT_ID || 'ks29gg6v',
    dataset: env.NEXT_PUBLIC_SANITY_DATASET || 'production',
    useCdn: false, // preserve fresh campaign amounts and published news
    apiVersion: '2026-08-31',
    perspective: 'published' as const,
  };
}
