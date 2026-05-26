"use client";

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { supabase } from '../lib/supabaseClient';
import AssignmentCard from './components/AssignmentCard';
import SkeletonGrid from './components/SkeletonGrid';

type Assignment = {
  id: string;
  title: string;
  description: string;
  link: string;
  author_email?: string;
};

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
      setAssignments([]);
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

  return (
    <main>
      <div className="container">
        <section style={{ marginBottom: '1rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ margin: 0, fontSize: '1rem', fontWeight: 700 }}>전체 과제 목록</h2>
            <Link href="/upload" className="btn primary">
              과제 업로드
            </Link>
          </div>
          <p style={{ marginTop: '0.5rem', color: 'var(--muted-text)' }}>카드 그리드에서 과제를 한눈에 확인하고, 클릭하면 외부 서비스로 이동합니다.</p>
        </section>

        <section>
          {error ? <p className="auth-card" style={{ background: 'transparent', border: 'none' }}>오류: {error}</p> : null}
          {loading ? (
            <SkeletonGrid />
          ) : (
            <div className="grid">
              {assignments.map((assignment) => (
                <AssignmentCard key={assignment.id} item={assignment} isOwner={session === assignment.author_email} onDelete={handleDelete} />
              ))}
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
