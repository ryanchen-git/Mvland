import Link from 'next/link';
import { InfoPage } from '@/components/info-page';

export default function AboutPage() {
  return <InfoPage title="關於 Mvland"><div className="about-intro">音樂．影像．分享．感動</div><p>Mvland 成立於 2007 年，是一個將音樂錄影帶（MV）集中在一起的網站；希望每個人都能在這裡欣賞並分享喜歡的 MV 與歌詞。</p><p>舊站以 YouTube 的嵌入影片為主，讓大家能用簡單的方式提供喜愛的 MV，並立刻與其他人一起欣賞。</p><p>新版保留這份「簡單分享、好好欣賞」的初衷，也以更安全、更適合手機閱讀的方式重新整理舊有內容。</p><section className="about-contact"><h2>聯絡我們</h2><p>有任何網站建議或影片問題，請先查看 <Link href="/help">常見問題</Link>。</p></section></InfoPage>;
}
