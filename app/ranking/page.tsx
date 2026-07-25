import Link from 'next/link';
import { Sidebar } from '@/components/sidebar';
import { SiteFooter } from '@/components/site-footer';
import { SiteHeader } from '@/components/site-header';

const rankings = [
  ['jackyhow', 1523], ['lovejolin', 1187], ['starrysky', 956], ['musiclife', 732], ['encorewu', 689],
] as const;

export default function RankingPage() {
  return <><SiteHeader /><main className="page-shell"><Sidebar /><article className="main-content ranking-page"><h1>MV 提供者排行榜</h1><p className="member-note">保留自舊站的歷史排行；新的投稿功能上線後將改為即時統計。</p><table className="full-ranking-table"><thead><tr><th>排行</th><th>會員名稱</th><th>提供 MV 數</th></tr></thead><tbody>{rankings.map(([username, count], index) => <tr key={username}><td>{index + 1}</td><td><Link href={`/member/${username}`}>{username}</Link></td><td>{count.toLocaleString('en-US')}</td></tr>)}</tbody></table></article></main><SiteFooter /></>;
}
