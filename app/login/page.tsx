import { AuthForm } from '@/components/auth-form';
import { InfoPage } from '@/components/info-page';

export default function LoginPage() {
  return <InfoPage title="會員登入"><p>請使用新版建立的 Email 與密碼登入。舊站帳號資料未遷移，請勿輸入舊密碼。</p><AuthForm mode="login" /></InfoPage>;
}
