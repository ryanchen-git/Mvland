import Link from 'next/link';
import { Sidebar } from '@/components/sidebar';
import { SiteFooter } from '@/components/site-footer';
import { SiteHeader } from '@/components/site-header';
import { getSongsByCategory } from '@/lib/data/songs';

export default async function CategoryPage({ params }: Readonly<{ params: Promise<{ name: string }> }>) {
  const { name } = await params;
  const categoryName = decodeURIComponent(name);
  const songs = await getSongsByCategory(categoryName);

  return <><SiteHeader /><main className="page-shell"><Sidebar /><article className="main-content member-page"><h1>{categoryName}</h1><p className="member-note">舊資料僅保留歌手類型；語系分類會隨後逐步補正。</p>{songs.length > 0 ? <section className="member-songs"><h2>最新 MV</h2><ul>{songs.map((song) => <li key={song.id}><Link href={`/watch/${song.slug}`}>{song.title}</Link><span>{song.singer}</span></li>)}</ul></section> : <p className="member-note">這個分類目前沒有可公開顯示的歌曲。</p>}</article></main><SiteFooter /></>;
}
