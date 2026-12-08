import React, { useState } from 'react';
import { BountyDetailCard, EmptyBoard, SkeletonCard, Pager, paginate, Reveal } from './Board';
import type { ProfileData } from '../lib/board';

/** Shared profile view: stats + the three bounty lists. */
export default function ProfileView({ profile, isOwn }: { profile: ProfileData; isOwn: boolean }) {
  const who = isOwn ? 'You' : 'This builder';
  const [workPage, setWorkPage] = useState(1);
  const [postedPage, setPostedPage] = useState(1);
  const [donePage, setDonePage] = useState(1);
  return (
    <>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 mb-12">
        <div className="border-t border-amber-500/40 pt-4">
          <div className="font-display text-3xl font-bold gold-text">{profile.posted}</div>
          <div className="text-sm font-semibold text-amber-100 mt-1">Bounties posted</div>
        </div>
        <div className="border-t border-amber-500/40 pt-4">
          <div className="font-display text-3xl font-bold gold-text">{profile.completed}</div>
          <div className="text-sm font-semibold text-amber-100 mt-1">Bounties completed</div>
        </div>
        <div className="border-t border-amber-500/40 pt-4">
          <div className="font-display text-3xl font-bold gold-text">{profile.earnedGnot} GNOT</div>
          <div className="text-sm font-semibold text-amber-100 mt-1">Earned as worker</div>
        </div>
        <div className="border-t border-amber-500/40 pt-4">
          <div className="font-display text-3xl font-bold gold-text">{profile.paidOutGnot} GNOT</div>
          <div className="text-sm font-semibold text-amber-100 mt-1">Paid out as poster</div>
        </div>
      </div>

      <p className="font-space-mono text-xs tracking-widest text-amber-500 mb-3">
        <span className="text-amber-500">■</span> In progress
      </p>
      <h2 className="font-display text-3xl md:text-4xl font-black text-amber-50 mb-6">
        Working on now<span className="text-amber-500">.</span>
      </h2>
      {profile.workingOn.length === 0 ? (
        <p className="text-amber-200/60 text-sm mb-10">{isOwn ? 'You have no claimed bounties in progress — claim one from the board.' : 'No claimed bounties in progress right now.'}</p>
      ) : (
        <>
          <div className="grid md:grid-cols-2 gap-4 mb-10">
            {paginate(profile.workingOn, workPage).map((b, i) => (
              <Reveal key={b.id} delay={(i % 10) * 60} className="h-full">
                <BountyDetailCard b={b} />
              </Reveal>
            ))}
          </div>
          <div className="mb-10 -mt-5">
            <Pager page={workPage} total={profile.workingOn.length} onPage={setWorkPage} />
          </div>
        </>
      )}

      <p className="font-space-mono text-xs tracking-widest text-amber-500 mb-3">
        <span className="text-amber-500">■</span> As poster
      </p>
      <h2 className="font-display text-3xl md:text-4xl font-black text-amber-50 mb-6">
        Posted bounties<span className="text-amber-500">.</span>
      </h2>
      {profile.postedBounties.length === 0 ? (
        <p className="text-amber-200/60 text-sm mb-10">{who} {isOwn ? 'have' : 'has'} not posted any bounties yet.</p>
      ) : (
        <>
          <div className="grid md:grid-cols-2 gap-4 mb-10">
            {paginate(profile.postedBounties, postedPage).map((b, i) => (
              <Reveal key={b.id} delay={(i % 10) * 60} className="h-full">
                <BountyDetailCard b={b} />
              </Reveal>
            ))}
          </div>
          <div className="mb-10 -mt-5">
            <Pager page={postedPage} total={profile.postedBounties.length} onPage={setPostedPage} />
          </div>
        </>
      )}

      <p className="font-space-mono text-xs tracking-widest text-amber-500 mb-3">
        <span className="text-amber-500">■</span> As worker
      </p>
      <h2 className="font-display text-3xl md:text-4xl font-black text-amber-50 mb-6">
        Completed work<span className="text-amber-500">.</span>
      </h2>
      {profile.completedBounties.length === 0 ? (
        <p className="text-amber-200/60 text-sm">{who} {isOwn ? 'have' : 'has'} no completed or submitted work yet.</p>
      ) : (
        <>
          <div className="grid md:grid-cols-2 gap-4">
            {paginate(profile.completedBounties, donePage).map((b, i) => (
              <Reveal key={b.id} delay={(i % 10) * 60} className="h-full">
                <BountyDetailCard b={b} />
              </Reveal>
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
