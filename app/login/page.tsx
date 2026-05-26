'use client';

import { FormEvent, useState } from 'react';
import Link from 'next/link';
import { supabase } from '../../lib/supabaseClient';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const allowedDomain = '@o.cnu.ac.kr';

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setMessage(null);

    if (!email.toLowerCase().endsWith(allowedDomain)) {
      setMessage(`학교 도메인(${allowedDomain}) 이메일만 사용할 수 있습니다.`);
      setLoading(false);
      return;
    }

    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: `${window.location.origin}/upload`,
      },
    });

    if (error) {
      setMessage(`로그인 이메일 전송에 실패했습니다: ${error.message}`);
    } else {
      setMessage('입력하신 이메일로 로그인 링크가 발송되었습니다. 이메일을 확인하세요.');
    }
    setLoading(false);
  }

  return (
    <main>
      <div className="auth-wrap">
        <div className="auth-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.75rem' }}>
            <div style={{ width: 40, height: 40, borderRadius: 8, background: 'linear-gradient(135deg,var(--primary),var(--indigo))', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 700 }}>C</div>
            <div>
              <h2>학생 로그인</h2>
              <p>학교 도메인({allowedDomain}) 이메일로 로그인하세요.</p>
            </div>
          </div>

          <form onSubmit={handleLogin} className="form-group">
            <div className="form-group">
              <label htmlFor="email">학교 이메일</label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder={`student${allowedDomain}`}
                required
              />
            </div>
            <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
              <button type="submit" className="btn primary" disabled={loading}>
                {loading ? '전송 중...' : '로그인 링크 발송'}
              </button>
              <Link href="/" className="btn">
                홈으로
              </Link>
            </div>
          </form>

          {message ? <p style={{ marginTop: '1rem', color: 'var(--muted-text)' }}>{message}</p> : null}
        </div>
      </div>
    </main>
  );
}
