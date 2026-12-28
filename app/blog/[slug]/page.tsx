// app/blog/[slug]/page.tsx

import type { Metadata } from 'next';
import { createClient } from '@sanity/client';
import { cache } from 'react';
import { notFound, permanentRedirect } from 'next/navigation';
import BlogDetailClient from '@/components/BlogDetailClient';

interface Props {
  params: Promise<{ slug: string }>;
}

// ===================================================================
// 🌐 KONFIGURASI WEBSITE
// ===================================================================

const SITE_URL = (
  'https://www.bdb.or.id'
).replace(/\/+$/, '');

const SITE_NAME = 'BDB.OR.ID';

const DEFAULT_DESCRIPTION =
  'Informasi, inspirasi, dan artikel terbaru dari BDB.OR.ID.';

const FALLBACK_IMAGE = `${SITE_URL}/images/banner.png`;

// ===================================================================
// 🧠 SANITY SERVER CLIENT
// ===================================================================

const serverClient = createClient({
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || 'ks29gg6v',
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET || 'production',
  apiVersion: '2024-01-01',
  useCdn: false,
  perspective: 'published',
  // Token dihapus untuk mencegah error "Unauthorized - Session does not match project host"
  // karena data artikel bersifat publik.
});

// Artikel selalu dirender dari server.
// Cocok agar crawler WhatsApp/Facebook mendapatkan metadata langsung.
export const dynamic = 'force-dynamic';

// ===================================================================
// 🖼️ OPTIMASI GAMBAR UNTUK OPEN GRAPH / WHATSAPP
// ===================================================================

function getOptimizedOgImage(imageUrl?: string | null): string {
  if (!imageUrl || typeof imageUrl !== 'string') {
    return FALLBACK_IMAGE;
  }

  try {
    // Kalau URL dari Sanity CDN, buat versi khusus OG:
    // 1200x630, JPG, crop, kualitas 80.
    if (imageUrl.includes('cdn.sanity.io/images/')) {
      const url = new URL(imageUrl);

      url.searchParams.set('w', '1200');
      url.searchParams.set('h', '630');
      url.searchParams.set('fit', 'crop');
      url.searchParams.set('crop', 'center');
      url.searchParams.set('fm', 'jpg');
      url.searchParams.set('q', '80');

      return url.toString();
    }

    // Jika dari domain lain dan sudah absolute URL.
    if (
      imageUrl.startsWith('https://') ||
      imageUrl.startsWith('http://')
    ) {
      return imageUrl;
    }

    // Jika path lokal.
    return `${SITE_URL}${imageUrl.startsWith('/') ? '' : '/'}${imageUrl}`;
  } catch {
    return FALLBACK_IMAGE;
  }
}

// ===================================================================
// ✂️ MEMBUAT DESKRIPSI AMAN UNTUK META TAG
// ===================================================================

function cleanText(text: string): string {
  return text
    .replace(/\s+/g, ' ')
    .replace(/\n+/g, ' ')
    .trim();
}

function truncateText(text: string, maxLength = 160): string {
  const cleaned = cleanText(text);

  if (cleaned.length <= maxLength) {
    return cleaned;
  }

  return `${cleaned.slice(0, maxLength).trim()}...`;
}

function portableTextToPlainText(content: any): string {
  if (!Array.isArray(content)) return '';

  return content
    .filter(
      (block: any) =>
        block?._type === 'block' && Array.isArray(block?.children)
    )
    .map((block: any) =>
      block.children
        .map((child: any) =>
          typeof child?.text === 'string' ? child.text : ''
        )
        .join('')
    )
    .join(' ')
    .trim();
}

// ===================================================================
// 🚀 DYNAMIC METADATA
// ===================================================================

const getArticle=cache(async (slug:string)=>serverClient.fetch(`*[_type in ["news","post","article"] && lower(slug.current)==lower($slug)][0]{
  "id":_id,title,"slug":slug.current,excerpt,publishedAt,_updatedAt,category,
  "imageUrl":coalesce(mainImage.asset->url,image.asset->url,banner.asset->url),
  "caption":image.caption,"alt":coalesce(mainImage.alt,image.alt,banner.alt),
  content[]{... ,asset->{...,url}, markDefs[]{..., _type=="reference"=>{"slug":@->slug.current}}}
}`,{slug}));
export async function generateMetadata({
  params,
}: Props): Promise<Metadata> {
  const { slug } = await params;

  let canonicalUrl = `${SITE_URL}/blog/${encodeURIComponent(slug)}`;

  let articleTitle = 'Artikel | BDB.OR.ID';
  let articleExcerpt = DEFAULT_DESCRIPTION;
  let imageUrl = FALLBACK_IMAGE;

  try {
    const article = await getArticle(slug);
    if (!article) return {title:"Artikel tidak ditemukan",robots:{index:false,follow:false}};
    if(article.slug) canonicalUrl=`${SITE_URL}/blog/${encodeURIComponent(article.slug)}`;

    if (article) {
      // =============================================================
      // TITLE
      // =============================================================

      if (
        typeof article.title === 'string' &&
        article.title.trim()
      ) {
        articleTitle = cleanText(article.title);
      }

      // =============================================================
      // DESCRIPTION
      // =============================================================

      if (
        typeof article.excerpt === 'string' &&
        article.excerpt.trim()
      ) {
        articleExcerpt = truncateText(article.excerpt);
      } else {
        const plainContent = portableTextToPlainText(article.content);

        if (plainContent) {
          articleExcerpt = truncateText(plainContent);
        } else {
          articleExcerpt = `Baca selengkapnya artikel "${articleTitle}" di BDB.OR.ID.`;
        }
      }

      // =============================================================
      // OG IMAGE
      // =============================================================

      imageUrl = getOptimizedOgImage(article.imageUrl);
    }
  } catch (error) {
    throw error;
  }

  return {
    // ===============================================================
    // BASIC SEO
    // ===============================================================

    metadataBase: new URL(SITE_URL),

    title: articleTitle,

    description: articleExcerpt,

    alternates: {
      canonical: canonicalUrl,
    },

    // ===============================================================
    // OPEN GRAPH
    // WhatsApp / Facebook / Messenger / dll
    // ===============================================================

    openGraph: {
      type: 'article',

      locale: 'id_ID',

      url: canonicalUrl,

      siteName: SITE_NAME,

      title: articleTitle,

      description: articleExcerpt,

      images: [
        {
          url: imageUrl,

          secureUrl: imageUrl,

          ...(imageUrl === FALLBACK_IMAGE ? {width:1672,height:941,type:'image/png'} : imageUrl.includes('cdn.sanity.io') ? {width:1200,height:630,type:'image/jpeg'} : {}),

          alt: articleTitle,
        },
      ],
    },

    // ===============================================================
    // TWITTER / X
    // ===============================================================

    twitter: {
      card: 'summary_large_image',

      title: articleTitle,

      description: articleExcerpt,

      images: [
        {
          url: imageUrl,
          alt: articleTitle,
        },
      ],
    },

    // ===============================================================
    // ROBOTS
    // ===============================================================

    robots: {
      index: true,
      follow: true,

      googleBot: {
        index: true,
        follow: true,
        'max-image-preview': 'large',
        'max-snippet': -1,
      },
    },
  };
}

// ===================================================================
// 🖥️ SERVER COMPONENT
// ===================================================================

export default async function BlogPage({ params }: Props) {
  const { slug } = await params;

  const article = await getArticle(slug);
  if (!article) notFound();
  if(article.slug && article.slug !== slug) permanentRedirect(`/blog/${encodeURIComponent(article.slug)}`);
  const jsonLd={"@context":"https://schema.org","@type":"Article",headline:article.title,mainEntityOfPage:`${SITE_URL}/blog/${encodeURIComponent(slug)}`,image:getOptimizedOgImage(article.imageUrl),...(article.publishedAt?{datePublished:article.publishedAt}:{}),...(article._updatedAt?{dateModified:article._updatedAt}:{}),publisher:{"@type":"Organization",name:"Balai Dakwah Banjarnegara",url:SITE_URL}};
  return <><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(jsonLd).replace(/</g,'\\u003c')}}/><BlogDetailClient slug={slug} initialData={{article,allNews:[],sidebarCampaigns:[]}} /></>;
}