'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { supabase } from '../lib/supabaseClient';

type Assignment = {
  id: string;
  title: string;
  description: string;
  link: string;
  author_email?: string;
};

const placeholderAssignments: Assignment[] = [
  {
    id: 'sample-1',
    title: '스마트 온실 온도 제어 시스템 설계',
    description: '온실 내부 온도를 자동으로 조절하는 서비스 모델을 설계합니다.',
    link: 'https://example.com/greenhouse-control',
    author_email: 'student1@school.edu',
  },
  {
    id: 'sample-2',
    title: '농작물 성장 예측 모델링',
    description: '기상 데이터 기반 농작물 성장 예측 서비스 개발 과제입니다.',
    link: 'https://example.com/crop-prediction',
    author_email: 'student2@school.edu',
  },
];

export default function HomePage() {
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [loading, setLoading] = useState(true);
  const [session, setSession] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function fetchAssignments() {
    setLoading(true);
    const { data: authData } = await supabase.auth.getSession();
    setSession(authData.session?.user.email ?? null);

    const { data, error: fetchError } = await supabase.from('assignments').select('*').order('created_at', { ascending: false });
    if (fetchError || !data) {
      setAssignments(placeholderAssignments);
      setError(fetchError?.message ?? null);
    } else {
      setAssignments(data as Assignment[]);
      setError(null);
    }
    setLoading(false);
  }

  useEffect(() => {
    fetchAssignments();
  }, []);

  async function handleDelete(id: string) {
    setLoading(true);
    const { error: deleteError } = await supabase.from('assignments').delete().eq('id', id);
    if (deleteError) {
      setError(deleteError.message);
    } else {
      setAssignments((current) => current.filter((item) => item.id !== id));
      setError(null);
    }
    setLoading(false);
  }

  async function handleSignOut() {
    await supabase.auth.signOut();
    setSession(null);
  }

  return (
    <main>
      <div className="container">
        <header className="header">
          <div>
            <h1 className="title">스마트 온실 모델링 과제 공유 플랫폼</h1>
            <p className="subtitle">
              농업 서비스 기반 과제를 카드 형태로 업로드하고, 학생 간에 공유 및 열람할 수 있습니다.
            </p>
          </div>
          <div className="button-group">
            <Link href="/upload" className="button">
              과제 업로드
            </Link>
            {session ? (
              <>
                <button type="button" className="secondary-button" onClick={handleSignOut}>
                  로그아웃
                </button>
                <span className="small-text" style={{ alignSelf: 'center' }}>
                  로그인: {session}
                </span>
              </>
            ) : (
              <Link href="/login" className="secondary-button">
                로그인
              </Link>
            )}
          </div>
        </header>

        <section className="hero">
          <p className="small-text">전체 과제 목록</p>
          <p>카드 그리드에서 과제를 한눈에 확인하고, 클릭하면 외부 서비스로 바로 이동합니다.</p>
        </section>

        <section style={{ marginTop: '2rem' }}>
          {error ? <p className="alert">오류: {error}</p> : null}
          {loading ? (
            <p className="alert">과제 목록을 불러오는 중입니다...</p>
          ) : (
            <div className="grid">
              {assignments.map((assignment) => {
                const isOwner = session && session === assignment.author_email;
                return (
                  <article className="card" key={assignment.id}>
                    <div>
                      <h2 className="card-title">{assignment.title}</h2>
                      <p className="small-text">작성자: {assignment.author_email ?? '익명'}</p>
                    </div>
                    <p className="card-description">{assignment.description}</p>
                    <div className="tag">외부 서비스로 이동</div>
                    <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                      <a href={assignment.link} target="_blank" rel="noreferrer" className="secondary-button">
                        상세 보기
                      </a>
                      {isOwner ? (
                        <>
                          <Link href={`/edit/${assignment.id}`} className="secondary-button">
                            수정
                          </Link>
                          <button type="button" className="button" onClick={() => handleDelete(assignment.id)}>
                            삭제
                          </button>
                        </>
                      ) : null}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        <footer className="footer">
          학교 도메인 인증을 설정하면 학생만 과제 업로드 및 수정/삭제를 할 수 있습니다.
        </footer>
      </div>
    </main>
  );
}
