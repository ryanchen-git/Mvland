import { AuthForm } from '@/components/auth-form';
import { InfoPage } from '@/components/info-page';

export default function ForgotPasswordPage() {
  return <InfoPage title="重設密碼"><p>輸入註冊時使用的 Email，我們會寄出重設密碼連結。</p><AuthForm mode="reset" /></InfoPage>;
}
