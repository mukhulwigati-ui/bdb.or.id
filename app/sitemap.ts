import type { MetadataRoute } from 'next';
import { createClient } from '@sanity/client';
import { PUBLIC_PATHS, SITE_URL, validSlug, validDate } from '@/lib/site-seo';
export const dynamic = 'force-dynamic';
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const routes: MetadataRoute.Sitemap = PUBLIC_PATHS.map(path => ({url: new URL(path, SITE_URL).href}));
  const projectId=process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
  if (!projectId) return routes;
  const client=createClient({projectId, dataset:process.env.NEXT_PUBLIC_SANITY_DATASET || 'production', apiVersion:'2026-06-20', useCdn:true, perspective:'published'});
  try {
    const data=await client.fetch(`{
      "programs": *[_type in ["program","campaign"] && active != false && defined(slug.current)]{"slug":slug.current,_updatedAt},
      "news": *[_type in ["news","post","article"] && defined(slug.current)]{"slug":slug.current,publishedAt,_updatedAt}
    }`);
    const seen=new Set(routes.map(route=>route.url));
    for (const [kind,items] of [['campaign',data?.programs],['blog',data?.news]] as const) {
      if(!Array.isArray(items)) continue;
      for(const item of items) {
        if(!validSlug(item?.slug)) continue;
        const url=`${SITE_URL}/${kind}/${encodeURIComponent(item.slug)}`;
        if(seen.has(url)) continue;
        seen.add(url);
        const modified=validDate(item._updatedAt) || validDate(item.publishedAt);
        routes.push({url,...(modified?{lastModified:modified}:{})});
      }
    }
  } catch { console.error('BDB sitemap: public CMS unavailable'); }
  return routes;
}
