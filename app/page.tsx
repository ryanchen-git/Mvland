import Link from 'next/link';
import { MvList } from '@/components/mv-list';
import { PlayIcon } from '@/components/icons';
import { Sidebar } from '@/components/sidebar';
import { SiteFooter } from '@/components/site-footer';
import { SiteHeader } from '@/components/site-header';
import { getLatestSongs } from '@/lib/data/songs';

type HomeSearchParams = Promise<{ page?: string; s?: string }>;

export default async function Home({ searchParams }: Readonly<{ searchParams: HomeSearchParams }>) {
  const params = await searchParams;
  const pageFromLegacyOffset = params.s ? Math.floor(Number(params.s) / 10) + 1 : undefined;
  const parsedPage = Number(params.page ?? pageFromLegacyOffset ?? 1);
  const requestedPage = Number.isFinite(parsedPage) && parsedPage > 0 ? Math.floor(parsedPage) : 1;
  const { songs, total, totalPages } = await getLatestSongs(requestedPage);
  const featuredSong = songs[0];

  return <><SiteHeader /><main className="page-shell"><Sidebar /><section className="main-content"><h1>最新提供MV</h1><section className="featured-mv" aria-label="最新推薦 MV"><div className="video-frame"><div className="video-placeholder"><span className="video-title">{featuredSong.title}</span><div className="video-wordmark">{featuredSong.title.match(/【(.+?)】/)?.[1] ?? featuredSong.title}</div><button type="button" aria-label="播放 MV"><PlayIcon /></button><div className="video-controls" /></div></div></section><p className="mv-total">共 {total.toLocaleString('en-US')} 筆 MV</p><MvList videos={songs} currentPage={requestedPage} totalPages={totalPages} /></section></main><SiteFooter /></>;
}
