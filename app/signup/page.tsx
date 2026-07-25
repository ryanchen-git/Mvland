import { AuthForm } from '@/components/auth-form';
import { InfoPage } from '@/components/info-page';

export default function SignupPage() {
  return <InfoPage title="加入會員"><p>建立新的 Mvland 帳號即可使用未來的投稿與收藏功能。舊站帳號資料為保護隱私不會遷移。</p><AuthForm mode="signup" /></InfoPage>;
}
