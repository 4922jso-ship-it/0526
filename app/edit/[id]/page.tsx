'use client';

import { FormEvent, useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '../../../lib/supabaseClient';

type Assignment = {
  id: string;
  title: string;
  description: string;
  link: string;
  author_email?: string;
};

export default function EditAssignmentPage() {
  const params = useParams();
  const router = useRouter();
  const assignmentId = params?.id as string;

  const [assignment, setAssignment] = useState<Assignment | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    async function loadAssignment() {
      if (!assignmentId) return;
      setLoading(true);

      const [{ data: userData }, { data, error }] = await Promise.all([
        supabase.auth.getSession(),
        supabase.from('assignments').select('*').eq('id', assignmentId).single(),
      ]);

      if (error || !data) {
        setMessage(error?.message ?? '과제를 불러오지 못했습니다.');
      } else {
        const selected = data as Assignment;
        if (userData.session?.user.email !== selected.author_email) {
          setMessage('이 과제를 수정할 수 있는 권한이 없습니다.');
          setAssignment(null);
        } else {
          setAssignment(selected);
          setMessage(null);
        }
      }
      setLoading(false);
    }
    loadAssignment();
  }, [assignmentId]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!assignmentId || !assignment) return;

    setSaving(true);
    const { error } = await supabase
      .from('assignments')
      .update({
        title: assignment.title,
        description: assignment.description,
        link: assignment.link,
      })
      .eq('id', assignmentId);

    if (error) {
      setMessage(`수정에 실패했습니다: ${error.message}`);
    } else {
      setMessage('과제가 수정되었습니다. 홈으로 이동합니다.');
      router.push('/');
    }
    setSaving(false);
  }

  if (loading) {
    return (
      <main>
        <div className="container">
          <p className="alert">과제를 불러오는 중입니다...</p>
        </div>
      </main>
    );
  }

  if (!assignment) {
    return (
      <main>
        <div className="container">
          <section className="alert">과제가 존재하지 않거나 접근 권한이 없습니다.</section>
          <Link href="/" className="button">홈으로</Link>
        </div>
      </main>
    );
  }

  return (
    <main>
      <div className="container">
        <header className="header">
          <div>
            <h1 className="title">과제 수정</h1>
            <p className="subtitle">자신이 올린 과제만 수정할 수 있습니다.</p>
          </div>
          <div className="button-group">
            <Link href="/" className="secondary-button">홈으로</Link>
          </div>
        </header>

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
            <button type="submit" className="button" disabled={saving}>
              {saving ? '저장 중...' : '수정 저장'}
            </button>
          </form>
          {message ? <p className="alert">{message}</p> : null}
        </section>
      </div>
    </main>
  );
}
