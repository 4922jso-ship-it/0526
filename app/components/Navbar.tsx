"use client";

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabaseClient';

export default function Navbar() {
  const [email, setEmail] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    async function load() {
      const { data } = await supabase.auth.getSession();
      if (!mounted) return;
      setEmail(data.session?.user.email ?? null);
    }
    load();
    return () => {
      mounted = false;
    };
  }, []);

  async function handleSignOut() {
    await supabase.auth.signOut();
    setEmail(null);
    window.location.href = '/';
  }

  return (
    <nav className="nav container">
      <div className="brand">
        <div className="logo">C</div>
        <h1>과제 공유 플랫폼</h1>
      </div>

      <div className="actions">
        {email ? (
          <>
            <div className="user-badge">{email}</div>
            <button className="btn" onClick={handleSignOut}>
              로그아웃
            </button>
          </>
        ) : (
          <Link href="/login" className="btn">
            로그인
          </Link>
        )}
      </div>
    </nav>
  );
}
