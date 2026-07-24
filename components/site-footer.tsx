import Link from 'next/link';

export function SiteFooter() {
  return <footer className="site-footer"><nav><Link href="/about">關於 Mvland</Link><span>｜</span><Link href="/terms">服務條款</Link><span>｜</span><Link href="/help">幫助</Link></nav><p>© {new Date().getFullYear()} Mvland. 音樂、MV、歌詞。</p></footer>;
}
