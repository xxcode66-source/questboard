import React, { useCallback, useEffect, useState } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { fetchProfile, shortAddr, type ProfileData } from '../lib/board';
import { Nav, Footer } from '../components/Board';
import ProfileView, { ProfileEmpty, ProfileSkeleton } from '../components/ProfileView';
import { useWallet } from '../components/Wallet';

/** Your profile: the connected wallet's bounties, or look up any builder. */
export default function MyProfile() {
  const router = useRouter();
  const { address, connect } = useWallet();
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [lookup, setLookup] = useState('');

  const load = useCallback((addr: string) => {
    setProfile(null);
    setError(null);
    fetchProfile(addr)
      .then((d) => {
        if (d.ok && d.profile) setProfile(d.profile);
        else setError(d.error || 'Profile not found.');
      })
      .catch((e: Error) => setError(e.message));
  }, []);

  useEffect(() => {
    if (address) load(address);
  }, [address, load]);

  function goLookup() {
    const a = lookup.trim();
    if (/^g1[0-9a-z]{38}$/.test(a)) void router.push(`/profile/${a}`);
    else setError('That does not look like a Gno address (g1… + 38 chars).');
  }

  return (
    <>
      <Head>
        <title>My Profile — Questboard</title>
      </Head>
      <div className="min-h-screen tavern-wood">
        <Nav active="profile" />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <h1 className="font-display text-4xl md:text-5xl font-bold text-amber-50 mb-3">My Profile</h1>
          <p className="text-amber-200/75 mb-8 max-w-2xl">
            Your bounties, live from the realm — what you posted, what you are working on, and what you completed. Anyone can post a bounty; this is where you track yours.
          </p>

          {!address && (
            <div className="bg-[#241811] border border-amber-800/40 rounded-2xl p-6 mb-10">
              <p className="text-amber-200/80 text-sm mb-4">Connect your Adena wallet to see your own profile.</p>
              <button onClick={() => void connect()} className="text-sm font-bold bg-amber-500 text-[#1c110a] hover:bg-amber-400 px-5 py-2.5 rounded-full transition">
                Connect Wallet
              </button>
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-3 mb-10">
            <input
              value={lookup}
              onChange={(e) => setLookup(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') goLookup();
              }}
              placeholder="Look up a builder — paste a g1… address"
              className="flex-1 bg-black/40 border border-amber-800/50 rounded-xl px-4 py-2.5 text-sm text-amber-100 placeholder:text-amber-200/40 font-mono"
            />
            <button onClick={goLookup} className="text-sm font-bold bg-black/40 border border-amber-800/50 text-amber-200 hover:text-amber-100 px-5 py-2.5 rounded-xl transition">
              View profile →
            </button>
          </div>

          {address && (
            <p className="text-sm text-amber-200/70 mb-6">
              Connected as <code className="text-amber-100" title={address}>{shortAddr(address)}</code>
            </p>
          )}
          {address && !profile && !error && <ProfileSkeleton />}
          {error && <ProfileEmpty note={error} />}
          {profile && <ProfileView profile={profile} isOwn />}
        </main>
        <Footer />
      </div>
    </>
  );
}
