import Link from 'next/link';
import { MvList } from '@/components/mv-list';
import { PlayIcon } from '@/components/icons';
import { Sidebar } from '@/components/sidebar';
import { SiteFooter } from '@/components/site-footer';
import { SiteHeader } from '@/components/site-header';

export default function Home() {
  return <><SiteHeader /><main className="page-shell"><Sidebar /><section className="main-content"><h1>最新提供MV</h1><section className="featured-mv" aria-label="最新推薦 MV"><div className="video-frame"><div className="video-placeholder"><span className="video-title">周杰倫 Jay Chou【稻香】Official MV</span><div className="video-wordmark">稻香</div><button type="button" aria-label="播放 MV"><PlayIcon /></button><div className="video-controls" /></div></div></section><MvList /></section></main><SiteFooter /></>;
}
