import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Sidebar } from '@/components/sidebar';
import { SiteFooter } from '@/components/site-footer';
import { SiteHeader } from '@/components/site-header';
import { getSongBySlug } from '@/lib/data/songs';

export default async function WatchPage({ params }: Readonly<{ params: Promise<{ slug: string }> }>) {
  const { slug } = await params;
  const song = await getSongBySlug(slug);
  if (!song) notFound();

  return <><SiteHeader /><main className="page-shell"><Sidebar /><article className="main-content watch-page"><h1>{song.title}</h1><div className="watch-video"><iframe src={`https://www.youtube-nocookie.com/embed/${song.youtubeId}`} title={`${song.singer} - ${song.title}`} allowFullScreen /></div><div className="song-meta"><strong>{song.singer}</strong><span>提供者：<Link href={`/member/${song.owner}`}>{song.owner}</Link></span><span>{song.publishedAt}</span><span>點閱 {song.views.toLocaleString('en-US')}</span></div>{song.description && <section className="song-section"><h2>介紹</h2><p>{song.description}</p></section>}{song.lyrics && <section className="song-section"><h2>歌詞</h2><div>{song.lyrics.split(/<br\s*\/?\s*>/i).map((line, index) => <p key={`${line}-${index}`}>{line.replace(/\r?\n/g, '') || '\u00a0'}</p>)}</div></section>}</article></main><SiteFooter /></>;
}
