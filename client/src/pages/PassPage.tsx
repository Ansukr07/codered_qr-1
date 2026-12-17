import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import QRCode from 'react-qr-code';
import { api } from '../api';
import { useAuth } from '../auth';
import { PortalLayout } from '../components/PortalLayout';

function useCheckpoint<T = any>(path: string) {
  const [state, setState] = useState<{
    status: 'loading' | 'ready' | 'error';
    value: T | null;
    error: string;
  }>({ status: 'loading', value: null, error: '' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    setState({ status: 'loading', value: null, error: '' });
    api<T>(path)
      .then((value) => active && setState({ status: 'ready', value, error: '' }))
      .catch(
        (err: any) =>
          active &&
          setState({ status: 'error', value: null, error: err?.message || 'Failed to load' }),
      );
    return () => {
      active = false;
    };
  }, [path, attempt]);

  return { ...state, retry: () => setAttempt((v) => v + 1) };
}

export const PassPage: React.FC = () => {
  const { user } = useAuth();
  const tagState = useCheckpoint<{ tag: { url: string; tokenHint?: string } | null }>('/api/nfc/my-tag');
  const eventState = useCheckpoint<{ assignment: any }>('/api/participants/event');
  const networkState = useCheckpoint<{ profileViews: number; connectionsMade: number }>(
    '/api/network/stats',
  );
  const [notice, setNotice] = useState('');

  const tag = tagState.value?.tag;
  const assignment = eventState.value?.assignment;
  const stats = networkState.value;

  async function copyLink() {
    if (!tag?.url) return;
    try {
      await navigator.clipboard.writeText(tag.url);
      setNotice('Badge link copied to clipboard.');
    } catch {
      setNotice('Copy the badge link from the field below.');
    }
  }

  const badgeTitle =
    tagState.status === 'loading'
      ? 'Checking your event pass…'
      : tagState.status === 'error'
        ? 'Your badge could not load.'
        : tag
          ? 'Your badge link is assigned.'
          : 'Waiting for your NFC tag.';

  return (
    <PortalLayout
      kicker={`PLAYER PASS / ${user?.participantId || ''}`}
      title="Your Winter Event Pass"
      subtitle="Tap your physical NFC badge at volunteer desks for event resources, or show your backup QR code."
      iconSrc="/assets/christmas/RedPresent.svg"
      actions={
        <Link to="/" className="xmas-btn-secondary">
          ← Back to Village
        </Link>
      }
    >
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Badge Station */}
        <section className="xmas-card p-6 md:p-8 lg:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e5d8c0] pb-4">
            <span className="font-pixel text-[9px] uppercase tracking-[0.18em] text-[#b91c1c]">
              01 / YOUR EVENT PASS
            </span>
            <span className="xmas-badge-gold">
              {tagState.status === 'loading'
                ? 'CHECKING'
                : tag
                  ? 'TAG ASSIGNED'
                  : tagState.status === 'error'
                    ? 'CHECK FAILED'
                    : 'AWAITING TAG'}
            </span>
          </div>

          <div className="mt-6 grid items-center gap-6 md:grid-cols-[1fr_auto]">
            <div>
              <h2 className="font-heading text-2xl font-extrabold text-[#163024]">{badgeTitle}</h2>
              <p className="mt-2 text-sm text-[#4c5b53]">
                Tap your physical NFC badge at the volunteer desk for event resources. If a phone
                cannot read it, show your QR backup.
              </p>

              <div className="mt-4 inline-block rounded-xl border border-[#d9c8aa] bg-[#f4ebd9] px-4 py-2.5">
                <small className="block font-pixel text-[8px] uppercase tracking-wider text-[#8d5d42]">
                  PARTICIPANT ID
                </small>
                <strong className="font-heading text-lg font-extrabold text-[#163024]">
                  {user?.participantId || '—'}
                </strong>
              </div>

              {tagState.status === 'error' && (
                <div
                  role="alert"
                  className="mt-4 rounded-xl border border-[#dc2626]/40 bg-[#fee2e2] p-3 text-xs text-[#991b1b]"
                >
                  <p>Could not load your badge. {tagState.error}</p>
                  <button
                    type="button"
                    onClick={tagState.retry}
                    className="mt-2 font-semibold underline"
                  >
                    Try again
                  </button>
                </div>
              )}

              {tagState.status === 'ready' && !tag && (
                <p className="mt-4 rounded-xl border border-[#f59e0b]/40 bg-[#fef3c7] p-3 text-xs text-[#92400e]">
                  No NFC tag has been assigned yet. Ask the badge desk; your participant ID remains
                  available.
                </p>
              )}

              {tag && (
                <div className="mt-5 space-y-3">
                  <div className="flex flex-wrap gap-2.5">
                    <a href={tag.url} className="xmas-btn-primary">
                      OPEN MY BADGE ↗
                    </a>
                    <button type="button" onClick={copyLink} className="xmas-btn-secondary">
                      COPY LINK
                    </button>
                  </div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#64746b]">
                    Backup Badge Link
                    <input
                      readOnly
                      value={tag.url}
                      onFocus={(e) => e.currentTarget.select()}
                      className="xmas-input mt-1 text-xs"
                    />
                  </label>
                </div>
              )}

              {notice && (
                <p role="status" className="mt-2 text-xs font-semibold text-[#15803d]">
                  {notice}
                </p>
              )}
            </div>

            <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#c9b593] bg-white p-5 text-center">
              {tag ? (
                <>
                  <div role="img" aria-label="Backup QR code for your NFC badge">
                    <QRCode value={tag.url} size={160} />
                  </div>
                  <span className="mt-3 font-pixel text-[8px] uppercase tracking-wider text-[#64746b]">
                    SCAN IF NFC IS UNAVAILABLE
                  </span>
                </>
              ) : (
                <div className="flex h-40 w-40 flex-col items-center justify-center gap-2 text-[#8d5d42]">
                  <img src="/assets/christmas/CandyCane.svg" alt="" className="h-12 w-12" />
                  <span className="font-pixel text-[10px]">CODERED&apos;26</span>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Right Aside: Event Checkpoint & Network */}
        <div className="space-y-6">
          <section className="xmas-card p-6">
            <div className="flex items-center justify-between">
              <span className="font-pixel text-[9px] uppercase tracking-[0.16em] text-[#15803d]">
                02 / EVENT CHECKPOINT
              </span>
              <Link to="/event" className="text-xs font-semibold text-[#b91c1c] hover:underline">
                FULL DETAILS ↗
              </Link>
            </div>
            <h2 className="mt-2 font-heading text-xl font-bold text-[#163024]">Find your place.</h2>
            <div className="mt-4 grid grid-cols-2 gap-3">
              {[
                { label: 'TEAM', val: assignment?.teamId || user?.teamId },
                { label: 'TRACK', val: assignment?.track || user?.track },
                { label: 'HALL', val: assignment?.hall },
                { label: 'SEAT', val: assignment?.seatNumber },
              ].map((item) => (
                <div
                  key={item.label}
                  className="rounded-xl border border-[#e5d8c0] bg-[#fffaf0] p-3"
                >
                  <span className="block font-pixel text-[8px] text-[#8d5d42]">{item.label}</span>
                  <strong className="mt-1 block truncate text-sm font-bold text-[#163024]">
                    {eventState.status === 'loading' ? 'Checking…' : item.val || 'Not assigned'}
                  </strong>
                </div>
              ))}
            </div>
            <Link
              to="/campus-map"
              className="mt-4 inline-block text-xs font-bold text-[#15803d] hover:underline"
            >
              OPEN CAMPUS MAP →
            </Link>
          </section>

          <section className="xmas-card p-6">
            <div className="flex items-center justify-between">
              <span className="font-pixel text-[9px] uppercase tracking-[0.16em] text-[#b91c1c]">
                03 / YOUR NETWORK
              </span>
              <Link to="/network" className="text-xs font-semibold text-[#15803d] hover:underline">
                OPEN NETWORK ↗
              </Link>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3 text-center">
              <div className="rounded-xl border border-[#e5d8c0] bg-[#fffaf0] p-3">
                <strong className="block font-heading text-2xl font-extrabold text-[#163024]">
                  {networkState.status === 'ready' ? stats?.profileViews ?? 0 : '—'}
                </strong>
                <span className="font-pixel text-[8px] text-[#64746b]">PROFILE VIEWS</span>
              </div>
              <div className="rounded-xl border border-[#e5d8c0] bg-[#fffaf0] p-3">
                <strong className="block font-heading text-2xl font-extrabold text-[#163024]">
                  {networkState.status === 'ready' ? stats?.connectionsMade ?? 0 : '—'}
                </strong>
                <span className="font-pixel text-[8px] text-[#64746b]">CONNECTIONS</span>
              </div>
            </div>
            <Link
              to="/scan"
              className="mt-4 inline-block text-xs font-bold text-[#b91c1c] hover:underline"
            >
              SCAN SOMEONE&apos;S QR BACKUP →
            </Link>
          </section>
        </div>
      </div>
    </PortalLayout>
  );
};
