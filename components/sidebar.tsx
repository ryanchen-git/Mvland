import Link from 'next/link';

const rankings = [['jackyhow', '1523'], ['lovejolin', '1187'], ['starrysky', '956'], ['musiclife', '732'], ['encorewu', '689']];
const categories = ['華語男歌手', '華語女歌手', '華語團體', '西洋男歌手', '西洋女歌手', '西洋團體', '日本歌手', '韓國歌手', '台語歌手', '獨立音樂', '演唱會MV', '其他分類'];

function SidePanel({ title, children, className = '' }: Readonly<{ title: string; children: React.ReactNode; className?: string }>) {
  return <section className={`side-panel ${className}`}><h2>{title}</h2>{children}</section>;
}

export function Sidebar() {
  return <aside className="sidebar">
    <SidePanel title="MV提供者排行"><table className="ranking-table"><thead><tr><th>排行</th><th>會員名稱</th><th>提供數</th></tr></thead><tbody>{rankings.map(([name, count], index) => <tr key={name}><td>{index + 1}</td><td><Link href={`/member/${name}`}>{name}</Link></td><td>{count}</td></tr>)}</tbody></table><Link className="more-link" href="/ranking">完整排行榜 »</Link></SidePanel>
    <SidePanel title="歌手分類"><ul className="category-list">{categories.map((category) => <li key={category}><Link href={`/category/${category}`}>{category}</Link></li>)}</ul></SidePanel>
    <SidePanel title="會員登入" className="mobile-login-panel"><form className="mini-login"><label>會員帳號：<input name="username" autoComplete="username" /></label><label>會員密碼：<input name="password" type="password" autoComplete="current-password" /></label><label className="remember"><input type="checkbox" />記住我的登入狀態</label><button type="submit">登入</button><p><Link href="/signup">加入會員</Link> ｜ <Link href="/forgot-password">忘記密碼？</Link></p></form></SidePanel>
  </aside>;
}
