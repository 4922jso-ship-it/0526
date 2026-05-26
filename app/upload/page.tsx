'use client';

import { FormEvent, useEffect, useState } from 'react';
import Link from 'next/link';
import { supabase } from '../../lib/supabaseClient';

type Assignment = {
  title: string;
  description: string;
  link: string;
};

export default function UploadPage() {
  const [session, setSession] = useState(false);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [assignment, setAssignment] = useState<Assignment>({ title: '', description: '', link: '' });
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    async function loadSession() {
      const { data } = await supabase.auth.getSession();
      setSession(Boolean(data.session));
      setUserEmail(data.session?.user.email ?? null);
    }
    loadSession();
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setMessage(null);

    const { data: userData, error: sessionError } = await supabase.auth.getSession();
    if (sessionError || !userData.session) {
      setMessage('로그인 상태를 확인할 수 없습니다. 다시 로그인해 주세요.');
      setLoading(false);
      return;
    }

    const { error } = await supabase.from('assignments').insert([
      {
        title: assignment.title,
        description: assignment.description,
        link: assignment.link,
        author_email: userData.session.user.email,
      },
    ]);

    if (error) {
      setMessage(`과제 등록에 실패했습니다: ${error.message}`);
    } else {
      setMessage('과제가 등록되었습니다. 홈으로 돌아가서 확인하세요.');
      setAssignment({ title: '', description: '', link: '' });
    }
    setLoading(false);
  }

  return (
    <main>
      <div className="container">
        <header className="header">
          <div>
            <h1 className="title">과제 업로드</h1>
            <p className="subtitle">학교에 로그인한 학생만 과제를 등록할 수 있습니다.</p>
            {session && userEmail ? <p className="small-text">로그인 사용자: {userEmail}</p> : null}
          </div>
          <div className="button-group">
            <Link href="/" className="secondary-button">
              홈으로 돌아가기
            </Link>
            <Link href="/login" className="secondary-button">
              로그인 상태 확인
            </Link>
          </div>
        </header>

        {session ? (
          <section className="form-card">
            <form onSubmit={handleSubmit} className="form-group">
              <div className="form-group">
                <label htmlFor="title">제목</label>
                <input
                  id="title"
                  type="text"
                  value={assignment.title}
                  onChange={(event) => setAssignment({ ...assignment, title: event.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="description">설명</label>
                <textarea
                  id="description"
                  value={assignment.description}
                  onChange={(event) => setAssignment({ ...assignment, description: event.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="link">외부 서비스 링크</label>
                <input
                  id="link"
                  type="url"
                  value={assignment.link}
                  onChange={(event) => setAssignment({ ...assignment, link: event.target.value })}
                  placeholder="https://"
                  required
                />
              </div>
              <button type="submit" className="button" disabled={loading}>
                {loading ? '등록 중...' : '과제 등록'}
              </button>
            </form>
            {message ? <p className="alert">{message}</p> : null}
          </section>
        ) : (
          <section className="alert">
            로그인이 필요합니다. <Link href="/login">로그인 페이지</Link>로 이동하세요.
          </section>
        )}
      </div>
    </main>
  );
}
