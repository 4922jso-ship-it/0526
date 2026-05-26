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
      <div className="container">
        <header className="header">
          <div>
            <h1 className="title">학생 로그인</h1>
            <p className="subtitle">학교 도메인 기반 로그인을 구성하면 학생만 업로드할 수 있도록 제한할 수 있습니다.</p>
          </div>
          <div className="button-group">
            <Link href="/" className="secondary-button">
              홈으로 돌아가기
            </Link>
          </div>
        </header>

        <section className="form-card">
          <form onSubmit={handleLogin} className="form-group">
            <div className="form-group">
              <label htmlFor="email">학교 이메일</label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="student@school.edu"
                required
              />
            </div>
            <button type="submit" className="button" disabled={loading}>
              {loading ? '전송 중...' : '로그인 링크 발송'}
            </button>
          </form>

          {message ? <p className="alert">{message}</p> : null}
        </section>
      </div>
    </main>
  );
}
