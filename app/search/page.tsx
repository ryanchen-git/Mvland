import Link from 'next/link';
import { Sidebar } from '@/components/sidebar';
import { SiteFooter } from '@/components/site-footer';
import { SiteHeader } from '@/components/site-header';
import { searchSongs } from '@/lib/data/songs';

export default async function SearchPage({ searchParams }: Readonly<{ searchParams: Promise<{ q?: string }> }>) {
  const { q = '' } = await searchParams;
  const query = q.trim();
  const songs = await searchSongs(query);

  return <><SiteHeader /><main className="page-shell"><Sidebar /><article className="main-content member-page"><h1>搜尋 MV</h1>{query ? <><p className="member-note">「{query}」共有 {songs.length} 筆結果</p>{songs.length > 0 ? <section className="member-songs"><ul>{songs.map((song) => <li key={song.id}><Link href={`/watch/${song.slug}`}>{song.title}</Link><span>{song.singer}</span></li>)}</ul></section> : <p className="member-note">找不到符合的歌曲或歌手。</p>}</> : <p className="member-note">請輸入歌曲名稱、歌手或專輯名稱。</p>}</article></main><SiteFooter /></>;
}
