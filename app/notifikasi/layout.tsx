import type { ReactNode } from 'react';
import { noIndexMetadata } from '@/lib/site-seo';
export const metadata = {...noIndexMetadata,title:'Notifikasi'};
export default function PrivateLayout({ children }: { children: ReactNode }) { return children; }
