import Link from 'next/link';
import { InfoPage } from '@/components/info-page';

export default function SignupPage() {
  return <InfoPage title="加入會員"><p>新版帳號與投稿功能正在準備中。</p><p>舊站會員資料為保護隱私不會遷移；功能開放後可建立新的帳號。</p><p><Link href="/help">查看常見問題</Link></p></InfoPage>;
}
