'use client';

import Link from 'next/link';

export default function Error({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <main>
      <div className="container">
        <section className="alert">
          <p>앱에서 오류가 발생했습니다.</p>
          <pre style={{ whiteSpace: 'pre-wrap', marginTop: '1rem' }}>{error.message}</pre>
        </section>
        <button type="button" className="button" onClick={reset} style={{ marginTop: '1rem' }}>
          다시 시도
        </button>
        <Link href="/" className="secondary-button" style={{ marginLeft: '0.75rem' }}>
          홈으로
        </Link>
      </div>
    </main>
  );
}
