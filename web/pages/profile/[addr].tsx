import React, { useCallback, useEffect, useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { fetchProfile, shortAddr, type ProfileData } from '../../lib/board';
import { Nav, Footer } from '../../components/Board';
import ProfileView, { ProfileEmpty, ProfileSkeleton } from '../../components/ProfileView';
import { useWallet } from '../../components/Wallet';

/** Public builder profile: /profile/<g1-address>. */
export default function BuilderProfile() {
  const router = useRouter();
  const addr = typeof router.query.addr === 'string' ? router.query.addr : '';
  const { address } = useWallet();
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => {
    if (!addr) return;
    fetchProfile(addr)
      .then((d) => {
        if (d.ok && d.profile) setProfile(d.profile);
        else setError(d.error || 'Profile not found.');
      })
      .catch((e: Error) => setError(e.message));
  }, [addr]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <>
      <Head>
        <title>{addr ? `${shortAddr(addr)} — Questboard` : 'Builder — Questboard'}</title>
      </Head>
      <div className="min-h-screen tavern-wood">
        <Nav active="profile" />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <Link href="/profile" className="text-sm text-amber-300 hover:text-amber-200">← My profile</Link>
          <p className="font-space-mono text-xs tracking-widest text-amber-500 mt-6 mb-4">
            <span className="text-amber-500">■</span> Builder
          </p>
          <h1 className="font-display text-5xl md:text-6xl font-black text-amber-50 mb-3">
            Builder profile<span className="text-amber-500">.</span>
          </h1>
          <p className="text-amber-200/75 mb-8 max-w-2xl">
            <code className="text-amber-100 break-all font-space-mono text-sm" title={addr}>{addr || '…'}</code>
          </p>
          {!profile && !error && <ProfileSkeleton />}
          {error && <ProfileEmpty note={error} />}
          {profile && <ProfileView profile={profile} isOwn={!!address && address === addr} />}
        </main>
        <Footer />
      </div>
    </>
  );
}
