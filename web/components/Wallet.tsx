import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { ADENA_INSTALL_URL, connectAdena, getConnectedAccount, isAdenaInstalled, waitForAdena } from '../lib/adena';
import { shortAddr } from '../lib/board';

interface WalletState {
  address: string | null;
  balanceGnot: number | null;
  installed: boolean;
  connecting: boolean;
  error: string | null;
  connect: () => Promise<void>;
  disconnect: () => void;
  refresh: () => Promise<boolean>;
}

const WalletContext = createContext<WalletState>({
  address: null,
  balanceGnot: null,
  installed: false,
  connecting: false,
  error: null,
  connect: async () => {},
  disconnect: () => {},
  refresh: async () => false,
});

export function useWallet(): WalletState {
  return useContext(WalletContext);
}

const STORAGE_KEY = 'questboard-adena-connected';

export function WalletProvider({ children }: { children: React.ReactNode }) {
  const [address, setAddress] = useState<string | null>(null);
  const [balanceGnot, setBalanceGnot] = useState<number | null>(null);
  const [installed, setInstalled] = useState(false);
  const [connecting, setConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async (): Promise<boolean> => {
    const acc = await getConnectedAccount();
    if (acc) {
      setAddress(acc.address);
      setBalanceGnot(acc.balanceGnot);
      return true;
    }
    return false;
  }, []);

  // On load: GetAccount is a silent read (no popup), so if the site was
  // already established in Adena, restore the session on every load.
  // Two things used to break this: the effect ran once, before the
  // extension had injected window.adena (no retry), and every nav link
  // was a plain <a>, so each navigation reloaded the whole page and
  // wiped the in-memory address. Now we wait for the injection and
  // retry the read, and nav uses Next.js client-side routing.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const adena = await waitForAdena(5000);
      if (cancelled) return;
      setInstalled(!!adena);
      if (!adena) return;
      // The extension can inject before it is ready to answer
      // GetAccount, so retry the silent read a few times.
      for (let i = 0; i < 3; i++) {
        try {
          if (await refresh()) break;
        } catch {
          // try again below
        }
        await new Promise((r) => setTimeout(r, 500));
        if (cancelled) return;
      }
      adena.On('changedAccount', () => {
        refresh().catch(() => {});
      });
    })();
    return () => {
      cancelled = true;
    };
  }, [refresh]);

  const connect = useCallback(async () => {
    setError(null);
    if (!isAdenaInstalled()) {
      setError('Adena is not installed.');
      return;
    }
    setConnecting(true);
    try {
      const acc = await connectAdena();
      setAddress(acc.address);
      setBalanceGnot(acc.balanceGnot);
      window.localStorage.setItem(STORAGE_KEY, '1');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Connection failed.');
    } finally {
      setConnecting(false);
    }
  }, []);

  const disconnect = useCallback(() => {
    setAddress(null);
    setBalanceGnot(null);
    window.localStorage.removeItem(STORAGE_KEY);
  }, []);

  return (
    <WalletContext.Provider value={{ address, balanceGnot, installed, connecting, error, connect, disconnect, refresh }}>
      {children}
    </WalletContext.Provider>
  );
}

/** Header wallet button: connect, or the connected address. */
export function WalletButton() {
  const { address, balanceGnot, connecting, error, connect, disconnect } = useWallet();
  const [showMenu, setShowMenu] = useState(false);

  if (!address) {
    return (
      <span className="flex flex-col items-end">
        <button
          onClick={() => void connect()}
          disabled={connecting}
          className="text-xs font-bold bg-amber-500 text-[#1c110a] hover:bg-amber-400 disabled:opacity-60 px-3.5 py-2 rounded-full transition"
        >
          {connecting ? 'Connecting…' : 'Connect Wallet'}
        </button>
        {error && (
          <span className="text-[11px] text-red-300 mt-1 max-w-[220px] text-right">
            {error}{' '}
            {error.includes('not installed') && (
              <a href={ADENA_INSTALL_URL} target="_blank" rel="noopener noreferrer" className="font-bold text-amber-300 underline">
                Install Adena →
              </a>
            )}
          </span>
        )}
      </span>
    );
  }

  return (
    <span className="relative">
      <button
        onClick={() => setShowMenu((v) => !v)}
        className="flex items-center gap-2 text-xs font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-500/40 px-3 py-2 rounded-full hover:bg-emerald-500/25 transition"
        title={address}
      >
        <span className="h-2 w-2 rounded-full bg-emerald-400" />
        {shortAddr(address)}
        {balanceGnot !== null && <span className="text-emerald-200/70 font-medium">{balanceGnot} GNOT</span>}
      </button>
      {showMenu && (
        <span className="absolute right-0 mt-2 w-56 bg-[#241811] border border-amber-800/50 rounded-xl shadow-xl shadow-black/50 p-3 z-50 block">
          <span className="block text-[11px] text-amber-200/60 break-all">{address}</span>
          <button onClick={() => { setShowMenu(false); disconnect(); }} className="mt-2 text-xs font-bold text-red-300 hover:text-red-200">
            Disconnect
          </button>
        </span>
      )}
    </span>
  );
}
