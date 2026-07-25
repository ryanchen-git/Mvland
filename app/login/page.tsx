import Link from 'next/link';
import { InfoPage } from '@/components/info-page';

export default function LoginPage() {
  return <InfoPage title="會員登入"><p>新版會員系統正在整理中。舊站帳號資料並未遷移，請勿輸入舊密碼。</p><p><Link href="/signup">建立新版帳號</Link></p></InfoPage>;
}
