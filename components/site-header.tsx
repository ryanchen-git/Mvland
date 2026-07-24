import Image from 'next/image';
import Link from 'next/link';
import { SearchIcon } from './icons';

const navItems = ['首頁', '瀏覽 MV', '排行榜', '討論區'];

export function SiteHeader() {
  return <>
    <header className="site-header">
      <div className="header-inner">
        <Link href="/" className="brand" aria-label="Mvland 首頁">
          <Image src="/images/mvland_logo.gif" alt="Mvland — A Place for Music Videos" width={202} height={66} priority />
          <span className="slogan">音樂．影像．分享．感動</span>
        </Link>
        <div className="header-tools">
          <nav className="member-nav" aria-label="會員導覽"><Link href="/signup">加入會員</Link><span>｜</span><Link href="/login">登入</Link><span>｜</span><Link href="/help">常見問題</Link><span>｜</span><Link href="/about">聯絡我們</Link></nav>
          <form className="search-form" action="/search"><label className="sr-only" htmlFor="mv-search">搜尋 MV</label><input id="mv-search" name="q" placeholder="請輸入歌手、歌曲或專輯名稱" /><button type="submit"><SearchIcon className="search-icon" /><span>搜尋</span></button></form>
        </div>
      </div>
    </header>
    <nav className="main-nav" aria-label="主要導覽"><div className="main-nav-inner">{navItems.map((item, index) => <Link href={index === 0 ? '/' : `/?sort=${index}`} key={item} className={index === 0 ? 'selected' : undefined}>{item}</Link>)}</div></nav>
  </>;
}
