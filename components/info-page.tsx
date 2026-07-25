import type { ReactNode } from 'react';
import { Sidebar } from '@/components/sidebar';
import { SiteFooter } from '@/components/site-footer';
import { SiteHeader } from '@/components/site-header';

export function InfoPage({ title, children }: Readonly<{ title: string; children: ReactNode }>) {
  return <><SiteHeader /><main className="page-shell"><Sidebar /><article className="main-content member-page info-page"><h1>{title}</h1><div className="info-page-content">{children}</div></article></main><SiteFooter /></>;
}
