'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { SearchIcon } from './icons';

const navItems = [
  { label: '首頁', href: '/' },
  { label: '瀏覽 MV', href: '/browse' },
  { label: '排行榜', href: '/ranking' },
  { label: '討論區', href: '/discussion' },
];

export function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();

  return (
    <>
      <header className="site-header">
        <div className="header-inner">
          <Link href="/" className="brand" aria-label="Mvland 首頁">
            <Image
              src="/images/mvland_logo.gif"
              alt="Mvland — A Place for Music Videos"
              width={202}
              height={66}
              priority
            />
          </Link>
          <button
            className="mobile-menu-button"
            type="button"
            aria-expanded={menuOpen}
            aria-controls="main-navigation"
            onClick={() => setMenuOpen((isOpen) => !isOpen)}
          >
            <span aria-hidden="true">☰</span>
            <span className="sr-only">開啟導覽選單</span>
          </button>
          <div className="header-tools">
            <nav className="member-nav" aria-label="會員導覽">
              <Link href="/signup">加入會員</Link>
              <span>｜</span>
              <Link href="/login">登入</Link>
              <span>｜</span>
              <Link href="/help">常見問題</Link>
              <span>｜</span>
              <Link href="/about">聯絡我們</Link>
            </nav>
            <form className="search-form" action="/search">
              <label className="sr-only" htmlFor="mv-search">
                搜尋 MV
              </label>
              <input id="mv-search" name="q" placeholder="請輸入歌手、歌曲或專輯名稱" />
              <button type="submit">
                <SearchIcon className="search-icon" />
                <span>搜尋</span>
              </button>
            </form>
          </div>
        </div>
      </header>
      <nav
        id="main-navigation"
        className={`main-nav${menuOpen ? ' is-open' : ''}`}
        aria-label="主要導覽"
      >
        <div className="main-nav-inner">
          {navItems.map((item) => {
            const isCurrent = pathname === item.href;
            return (
              <Link
                href={item.href}
                key={item.label}
                className={isCurrent ? 'selected' : undefined}
                aria-current={isCurrent ? 'page' : undefined}
                onClick={() => setMenuOpen(false)}
              >
                {item.label}
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}
