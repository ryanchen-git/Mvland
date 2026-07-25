import { AuthForm } from '@/components/auth-form';
import { InfoPage } from '@/components/info-page';

export default function UpdatePasswordPage() {
  return <InfoPage title="設定新密碼"><p>請設定至少 8 個字元的新密碼。</p><AuthForm mode="update-password" /></InfoPage>;
}
