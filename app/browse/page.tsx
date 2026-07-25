import Link from 'next/link';
import { Sidebar } from '@/components/sidebar';
import { SiteFooter } from '@/components/site-footer';
import { SiteHeader } from '@/components/site-header';
import { getBrowseSongs } from '@/lib/data/songs';

export default async function BrowsePage() {
  const songs = await getBrowseSongs();
  return <><SiteHeader /><main className="page-shell"><Sidebar /><article className="main-content member-page"><h1>瀏覽 MV</h1><p className="member-note">最新公開 MV，共顯示 {songs.length} 首。</p><section className="member-songs"><ul>{songs.map((song) => <li key={song.id}><Link href={`/watch/${song.slug}`}>{song.title}</Link><span>{song.singer}</span></li>)}</ul></section></article></main><SiteFooter /></>;
}
