import Link from 'next/link';
import { InfoPage } from '@/components/info-page';

export default function HelpPage() {
  return <InfoPage title="幫助"><h2>如何搜尋歌曲？</h2><p>使用頁面右上方搜尋框，可依歌曲名稱或歌手搜尋。</p><h2>找不到影片怎麼辦？</h2><p>部分舊 YouTube 影片可能已下架；歡迎稍後回來查看更新。</p><p><Link href="/about">聯絡網站管理者</Link></p></InfoPage>;
}
