'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FormEvent, useState } from 'react';
import { createClient } from '@/lib/supabase/client';

type AuthMode = 'login' | 'signup' | 'reset' | 'update-password';

const copy: Record<AuthMode, { submit: string; pending: string }> = {
  login: { submit: '登入', pending: '登入中…' },
  signup: { submit: '建立帳號', pending: '建立中…' },
  reset: { submit: '寄送重設信', pending: '寄送中…' },
  'update-password': { submit: '更新密碼', pending: '更新中…' },
};

export function AuthForm({ mode }: Readonly<{ mode: AuthMode }>) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState('');
  const [isError, setIsError] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const email = String(formData.get('email') ?? '').trim();
    const password = String(formData.get('password') ?? '');
    const confirmPassword = String(formData.get('confirmPassword') ?? '');
    const username = String(formData.get('username') ?? '').trim();
    const displayName = String(formData.get('displayName') ?? '').trim();

    if ((mode === 'signup' || mode === 'update-password') && password.length < 8) {
      setIsError(true); setMessage('密碼至少需要 8 個字元。'); return;
    }
    if ((mode === 'signup' || mode === 'update-password') && password !== confirmPassword) {
      setIsError(true); setMessage('兩次輸入的密碼不一致。'); return;
    }
    if (mode === 'signup' && !/^[A-Za-z0-9_]{3,30}$/.test(username)) {
      setIsError(true); setMessage('會員帳號請使用 3–30 個英文字母、數字或底線。'); return;
    }

    setPending(true); setMessage(''); setIsError(false);
    const supabase = createClient();
    if (mode === 'login') {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) { setIsError(true); setMessage('登入失敗：請確認 Email 與密碼是否正確。'); }
      else { router.push('/'); router.refresh(); }
    } else if (mode === 'signup') {
      const { data: existingProfile } = await supabase.from('profiles').select('id').eq('username', username).maybeSingle();
      if (existingProfile) {
        setIsError(true); setMessage('這個會員帳號已被使用，請換一個名稱。'); setPending(false); return;
      }
      const { data, error } = await supabase.auth.signUp({ email, password, options: { data: { username, display_name: displayName }, emailRedirectTo: `${window.location.origin}/auth/callback?next=/` } });
      if (error) { setIsError(true); setMessage(error.message); }
      else if (data.session) { router.push('/'); router.refresh(); }
      else { setMessage('帳號已建立，請前往 Email 信箱完成驗證後再登入。'); }
    } else if (mode === 'reset') {
      const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/auth/callback?next=/update-password` });
      setIsError(Boolean(error)); setMessage(error ? error.message : '若此 Email 已註冊，我們已寄出密碼重設信。');
    } else {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) { setIsError(true); setMessage(error.message); }
      else { setMessage('密碼已更新，請使用新密碼登入。'); router.push('/login'); router.refresh(); }
    }
    setPending(false);
  }

  return <form className="auth-form" onSubmit={onSubmit}>
    {mode === 'signup' && <><label>會員帳號<input name="username" required autoComplete="username" placeholder="英數字或底線" /></label><label>顯示名稱（選填）<input name="displayName" autoComplete="nickname" /></label></>}
    {mode !== 'update-password' && <label>Email<input name="email" type="email" required autoComplete="email" /></label>}
    {mode !== 'reset' && <label>{mode === 'update-password' ? '新密碼' : '密碼'}<input name="password" type="password" required autoComplete={mode === 'login' ? 'current-password' : 'new-password'} /></label>}
    {(mode === 'signup' || mode === 'update-password') && <label>確認密碼<input name="confirmPassword" type="password" required autoComplete="new-password" /></label>}
    {message && <p className={`auth-message${isError ? ' is-error' : ''}`} role="status">{message}</p>}
    <button type="submit" disabled={pending}>{pending ? copy[mode].pending : copy[mode].submit}</button>
    {mode === 'login' && <p><Link href="/forgot-password">忘記密碼？</Link>　｜　<Link href="/signup">建立新帳號</Link></p>}
    {mode === 'signup' && <p>已經有帳號？ <Link href="/login">登入</Link></p>}
  </form>;
}
