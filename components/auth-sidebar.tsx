'use client';

import Link from 'next/link';
import { FormEvent, useEffect, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import { createClient } from '@/lib/supabase/client';

export function AuthSidebar() {
  const [user, setUser] = useState<User | null>(null);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState('');
  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(({ data }) => setUser(data.user));
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => setUser(session?.user ?? null));
    return () => listener.subscription.unsubscribe();
  }, []);
  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); const formData = new FormData(event.currentTarget); setPending(true); setMessage('');
    const { error } = await createClient().auth.signInWithPassword({ email: String(formData.get('email') ?? '').trim(), password: String(formData.get('password') ?? '') });
    setPending(false); setMessage(error ? '登入失敗，請確認 Email 與密碼。' : '登入成功。');
  }
  async function signOut() { setPending(true); await createClient().auth.signOut(); setPending(false); setMessage('已登出。'); }
  return <section className="side-panel mobile-login-panel"><h2>{user ? '會員資訊' : '會員登入'}</h2>{user ? <div className="member-status"><strong>{String(user.user_metadata.display_name || user.user_metadata.username || user.email)}</strong><span>{user.email}</span><button type="button" onClick={signOut} disabled={pending}>{pending ? '登出中…' : '登出'}</button>{message && <p role="status">{message}</p>}</div> : <form className="mini-login" onSubmit={signIn}><label>Email：<input name="email" type="email" required autoComplete="email" /></label><label>密碼：<input name="password" type="password" required autoComplete="current-password" /></label><button type="submit" disabled={pending}>{pending ? '登入中…' : '登入'}</button>{message && <p className="auth-message is-error" role="status">{message}</p>}<p><Link href="/signup">加入會員</Link> ｜ <Link href="/forgot-password">忘記密碼？</Link></p></form>}</section>;
}
