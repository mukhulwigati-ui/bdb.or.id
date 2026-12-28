// app/program/page.tsx
import React from 'react';
import { createClient } from '@sanity/client';
import Campaign from '@/components/Campaign';
import { publicMetadata } from '@/lib/site-seo';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

// Inisialisasi Sanity Client di level server
const serverClient = createClient({
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || 'ks29gg6v',
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET || 'production',
  useCdn: false,
  apiVersion: '2024-01-01',
  token: process.env.SANITY_API_TOKEN,
});

async function getProgramsData() {
  try {
    // 🚀 Perbaikan GROQ: Menyertakan pengambilan field donors & perhitungan jumlah donatur
    const data = await serverClient.fetch(
      `*[_type in ["program", "campaign"] && active != false && defined(slug.current)] | order(order asc, _createdAt desc) {
        "id": _id,
        "title": title,
        "slug": slug.current,
        "image": coalesce(mainImage.asset->url, image.asset->url, banner.asset->url),
        "category": category,
        "collectedRaw": coalesce(collectedAmount, collected, 0),
        "targetRaw": coalesce(targetAmount, 50000000),
        "daysLeft": daysLeft,
        "sectionType": coalesce(sectionType, "pilihan"),
        "donorsCount": coalesce(donorsCount, count(donors), 0)
      }`
    );

    if (Array.isArray(data)) {
      return data.map((item: any) => ({
        id: item.id || Math.random().toString(),
        title: item.title,
        slug: item.slug || '',
        image: item.image || '/images/banner.png',
        category: item.category || 'Kebaikan',
        collectedRaw: item.collectedRaw,
        targetRaw: item.targetRaw,
        daysLeft: item.daysLeft || null,
        sectionType: item.sectionType,
        donorsCount: item.donorsCount ?? 0,
      }));
    }
    return [];
  } catch (error) {
    console.error('🔥 Server Fetch Error di Halaman Program:', error);
    return [];
  }
}

type SearchParams = Promise<{section?:string; cat?:string}>;
export async function generateMetadata({searchParams}:{searchParams:SearchParams}) {
  const params=await searchParams;
  return {...publicMetadata('/program','Program Kebaikan','Jelajahi program sedekah, infak, zakat, dan wakaf Balai Dakwah Banjarnegara.'), ...(params.section || params.cat ? {robots:{index:false,follow:true}} : {})};
}
export default async function ProgramPage({searchParams}:{searchParams:SearchParams}) {
  const {section,cat}=await searchParams;
  const allPrograms = await getProgramsData();
  const allowedSections=['mendesak','unggulan','pilihan'];
  const categories:Record<string,string[]>={zakat:['zakat'],infak:['infak','infaq','sedekah'],wakaf:['wakaf'],bencana:['bencana','kemanusiaan'],pendidikan:['pendidikan'],fidyah:['fidyah'],kifarat:['kifarat'],'sedekah-jumat':['sedekah jumat'],'bunga-bank':['bunga bank']};
  const initialPrograms=allPrograms.filter(item=> (!section || !allowedSections.includes(section) || item.sectionType===section) && (!cat || !categories[cat] || categories[cat].some(key=>String(item.category??'').toLowerCase().includes(key) || String(item.title??'').toLowerCase().includes(key))));

  return (
    <div className="min-h-screen bg-stone-50 pt-6 pb-24">
      {/* 🚀 KUNCI FRAME MOBILE-FIRST (max-w-md mx-auto) */}
      <div className="w-full max-w-md mx-auto px-3 space-y-4">
        
        {/* Header Judul Halaman Mobile */}
        <div className="text-center space-y-1 bg-white p-5 border border-stone-200/80 shadow-xs">
          <h1 className="text-xl sm:text-2xl font-extrabold text-stone-900 tracking-tight">
            Semua Program Kebaikan
          </h1>
          <p className="text-xs text-stone-500 font-normal">
            Pilih dan tunaikan infak terbaik Anda secara instan & amanah
          </p>
        </div>

        {/* List Card Program */}
        <div className="pt-2">
          {initialPrograms.length ? <Campaign initialData={initialPrograms} /> : <p className="text-center p-5 text-sm">Belum ada program untuk pilihan ini. <a href="/program" className="text-sky-700 underline">Lihat semua program</a></p>}
        </div>

      </div>
    </div>
  );
}