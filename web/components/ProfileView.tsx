import React, { useState } from 'react';
import { BountyDetailCard, EmptyBoard, SkeletonCard, Pager, paginate } from './Board';
import type { ProfileData } from '../lib/board';

/** Shared profile view: stats + the three bounty lists. */
export default function ProfileView({ profile, isOwn }: { profile: ProfileData; isOwn: boolean }) {
  const who = isOwn ? 'You' : 'This builder';
  const [workPage, setWorkPage] = useState(1);
  const [postedPage, setPostedPage] = useState(1);
  const [donePage, setDonePage] = useState(1);
  return (
    <>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-10">
        <div className="bg-black/30 border border-amber-700/40 rounded-2xl px-5 py-4">
          <div className="font-display text-3xl font-bold gold-text">{profile.posted}</div>
          <div className="text-sm font-semibold text-amber-100 mt-1">Bounties posted</div>
        </div>
        <div className="bg-black/30 border border-amber-700/40 rounded-2xl px-5 py-4">
          <div className="font-display text-3xl font-bold gold-text">{profile.completed}</div>
          <div className="text-sm font-semibold text-amber-100 mt-1">Bounties completed</div>
        </div>
        <div className="bg-black/30 border border-amber-700/40 rounded-2xl px-5 py-4">
          <div className="font-display text-3xl font-bold gold-text">{profile.earnedGnot} GNOT</div>
          <div className="text-sm font-semibold text-amber-100 mt-1">Earned as worker</div>
        </div>
        <div className="bg-black/30 border border-amber-700/40 rounded-2xl px-5 py-4">
          <div className="font-display text-3xl font-bold gold-text">{profile.paidOutGnot} GNOT</div>
          <div className="text-sm font-semibold text-amber-100 mt-1">Paid out as poster</div>
        </div>
      </div>

      <h2 className="font-display text-2xl md:text-3xl font-bold text-amber-50 mb-5">🛠 Working on now</h2>
      {profile.workingOn.length === 0 ? (
        <p className="text-amber-200/60 text-sm mb-10">{isOwn ? 'You have no claimed bounties in progress — claim one from the board.' : 'No claimed bounties in progress right now.'}</p>
      ) : (
        <>
          <div className="grid md:grid-cols-2 gap-4 mb-10">
            {paginate(profile.workingOn, workPage).map((b) => (
              <BountyDetailCard key={b.id} b={b} />
            ))}
          </div>
          <div className="mb-10 -mt-5">
            <Pager page={workPage} total={profile.workingOn.length} onPage={setWorkPage} />
          </div>
        </>
      )}

      <h2 className="font-display text-2xl md:text-3xl font-bold text-amber-50 mb-5">📝 Posted bounties</h2>
      {profile.postedBounties.length === 0 ? (
        <p className="text-amber-200/60 text-sm mb-10">{who} {isOwn ? 'have' : 'has'} not posted any bounties yet.</p>
      ) : (
        <>
          <div className="grid md:grid-cols-2 gap-4 mb-10">
            {paginate(profile.postedBounties, postedPage).map((b) => (
              <BountyDetailCard key={b.id} b={b} />
            ))}
          </div>
          <div className="mb-10 -mt-5">
            <Pager page={postedPage} total={profile.postedBounties.length} onPage={setPostedPage} />
          </div>
        </>
      )}

      <h2 className="font-display text-2xl md:text-3xl font-bold text-amber-50 mb-5">✅ Completed work</h2>
      {profile.completedBounties.length === 0 ? (
        <p className="text-amber-200/60 text-sm">{who} {isOwn ? 'have' : 'has'} no completed or submitted work yet.</p>
      ) : (
        <>
          <div className="grid md:grid-cols-2 gap-4">
            {paginate(profile.completedBounties, donePage).map((b) => (
              <BountyDetailCard key={b.id} b={b} />
            ))}
          </div>
          <Pager page={donePage} total={profile.completedBounties.length} onPage={setDonePage} />
        </>
      )}
    </>
  );
}

export function ProfileSkeleton() {
  return (
    <div className="grid md:grid-cols-2 gap-4">
      <SkeletonCard />
      <SkeletonCard />
    </div>
  );
}

export function ProfileEmpty({ note }: { note: string }) {
  return <EmptyBoard note={note} />;
}
