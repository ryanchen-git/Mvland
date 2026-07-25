import Link from 'next/link';
import { Sidebar } from '@/components/sidebar';
import { SiteFooter } from '@/components/site-footer';
import { SiteHeader } from '@/components/site-header';
import { getSongsByOwner } from '@/lib/data/songs';

export default async function MemberPage({ params }: Readonly<{ params: Promise<{ username: string }> }>) {
  const { username } = await params;
  const songs = await getSongsByOwner(username);

  return <><SiteHeader /><main className="page-shell"><Sidebar /><article className="main-content member-page"><h1>會員：{username}</h1><p className="member-note">舊站會員資料未遷移，以保護原有會員的隱私。</p>{songs.length > 0 ? <section className="member-songs"><h2>提供的 MV</h2><ul>{songs.map((song) => <li key={song.id}><Link href={`/watch/${song.slug}`}>{song.title}</Link><span>{song.singer}</span></li>)}</ul></section> : <p className="member-note">目前沒有可公開顯示的歌曲資料。</p>}</article></main><SiteFooter /></>;
}
