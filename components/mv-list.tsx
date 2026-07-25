import Link from 'next/link';
import type { SongListItem } from '@/lib/data/songs';

export function MvList({ videos, currentPage, totalPages }: Readonly<{ videos: SongListItem[]; currentPage: number; totalPages: number }>) {
  const page = Math.min(Math.max(1, currentPage), totalPages);
  const pageNumbers = Array.from({ length: Math.min(10, totalPages) }, (_, index) => {
    const start = Math.min(Math.max(1, page - 4), Math.max(1, totalPages - 9));
    return start + index;
  });
  const hrefFor = (targetPage: number) => targetPage === 1 ? '/' : `/?page=${targetPage}`;

  return <><table className="mv-table"><thead><tr><th>MV名稱／歌手</th><th>提供者</th><th>提供日期</th><th>點閱</th><th>回應</th></tr></thead><tbody>{videos.map((video, index) => <tr key={video.id}><td><span className="row-number">{(page - 1) * 10 + index + 1}.</span><Link href={`/watch/${video.slug}`}>{video.title}</Link></td><td><Link href={`/member/${video.owner}`}>{video.owner}</Link></td><td>{video.publishedAt}</td><td>{video.views.toLocaleString('en-US')}</td><td>{video.comments}</td></tr>)}</tbody></table>{totalPages > 1 && <nav className="pagination" aria-label="分頁">{page > 1 && <><Link href={hrefFor(1)}>最前頁</Link><Link href={hrefFor(page - 1)}>上一頁</Link></>}{pageNumbers.map((number) => number === page ? <span className="active" aria-current="page" key={number}>{number}</span> : <Link href={hrefFor(number)} key={number}>{number}</Link>)}{pageNumbers.at(-1)! < totalPages && <span>…</span>}{page < totalPages && <><Link href={hrefFor(page + 1)}>下一頁 »</Link><Link href={hrefFor(totalPages)}>最後頁 »</Link></>}</nav>}</>;
}
