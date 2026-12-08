// Adena wallet integration (Gno.land).
//
// The Adena browser extension injects `window.adena` with:
//   AddEstablish(siteName: string) — ask the user to connect the site
//   GetAccount() — { data: { address, coins, chainId, ... } }
//   GetNetwork() — { data: { chainId, networkName, rpcUrl, ... } }
//   AddNetwork({ chainId, chainName, rpcUrl })
//   SwitchNetwork(chainId: string)
//   DoContract({ messages, gasFee, gasWanted, memo? }) — sign + broadcast
//
// Message shape (on-chain vm.MsgCall amino JSON):
//   { type: '/vm.m_call', value: { caller, send, max_deposit, pkg_path, func, args } }
// `send` is a coin string like "1000000ugnot" ("" for none). `max_deposit`
// is a cap, not a charge — only the storage actually used is deducted.
// Adena rejects bank MsgSend from dapps, so every action here is a
// /vm.m_call, which Adena accepts.
//
// Verified against @adena-wallet/sdk 0.0.14 type definitions.
// NOTE: signing itself cannot be tested in this VM (no extension installed
// in the headless browser); the flow is written exactly per the SDK types
// and must be tried once in a real browser with Adena + a funded key.

export const CHAIN_ID = 'onyx-1';
export const CHAIN_NAME = 'Onyx Testnet';
export const RPC_URL = 'https://rpc.onyx.testnets.gno.land:443';
export const REALM_PATH = 'gno.land/r/g15wuuukdm97pu2u9ukpjs6yss96we6zncyvn4rs/questboard/board';
export const ADENA_INSTALL_URL = 'https://adena.app';

export interface AdenaWallet {
  AddEstablish: (name: string) => Promise<AdenaResponse<Record<string, never>>>;
  GetAccount: () => Promise<AdenaResponse<{ address: string; coins: string; chainId: string; status: string }>>;
  GetNetwork: () => Promise<AdenaResponse<{ chainId: string; networkName: string; rpcUrl: string }>>;
  AddNetwork: (network: { chainId: string; chainName: string; rpcUrl: string }) => Promise<AdenaResponse<unknown>>;
  SwitchNetwork: (chainId: string) => Promise<AdenaResponse<unknown>>;
  DoContract: (params: {
    messages: { type: string; value: Record<string, unknown> }[];
    gasFee: number;
    gasWanted: number;
    memo?: string;
  }) => Promise<AdenaResponse<{ hash: string }>>;
  On: (event: 'changedAccount' | 'changedNetwork', func: (value: string) => void) => void;
}

interface AdenaResponse<T> {
  code: number;
  status: 'success' | 'failure';
  type: string;
  message: string;
  data: T;
}

declare global {
  interface Window {
    adena?: AdenaWallet;
  }
}

export function getAdena(): AdenaWallet | null {
  if (typeof window === 'undefined') return null;
  return window.adena ?? null;
}

export function isAdenaInstalled(): boolean {
  return getAdena() !== null;
}

/**
 * Wait for the Adena extension to inject window.adena. Extensions can
 * inject after the app mounts, so a one-shot check on load misses it
 * and the wallet looks disconnected until the user clicks Connect.
 */
export function waitForAdena(timeoutMs = 5000): Promise<AdenaWallet | null> {
  return new Promise((resolve) => {
    const existing = getAdena();
    if (existing) {
      resolve(existing);
      return;
    }
    if (typeof window === 'undefined') {
      resolve(null);
      return;
    }
    const start = Date.now();
    const t = setInterval(() => {
      const a = getAdena();
      if (a || Date.now() - start >= timeoutMs) {
        clearInterval(t);
        resolve(a);
      }
    }, 200);
  });
}

/** Parse a coins string like "299800000ugnot" into GNOT. */
export function parseGnot(coins: string): number {
  const m = coins.match(/(\d+)ugnot/);
  return m ? parseInt(m[1], 10) / 1e6 : 0;
}

/** Connect: establish the site, make sure Adena is on Onyx, return address. */
export async function connectAdena(): Promise<{ address: string; balanceGnot: number }> {
  const adena = getAdena();
  if (!adena) throw new Error('Adena wallet is not installed.');
  // AddEstablish fails with "The account is already connected to this
  // website." when the site was connected before — that is not an error,
  // it just means we can go straight to GetAccount().
  try {
    const est = await adena.AddEstablish('Questboard');
    if (est.status !== 'success' && !/already connected/i.test(est.message || '')) {
      throw new Error(est.message || 'Connection rejected in Adena.');
    }
  } catch (e) {
    if (!(e instanceof Error && /already connected/i.test(e.message))) throw e;
  }
  // Make sure the wallet is on the Onyx testnet.
  try {
    const net = await adena.GetNetwork();
    if (net.data?.chainId !== CHAIN_ID) {
      try {
        await adena.AddNetwork({ chainId: CHAIN_ID, chainName: CHAIN_NAME, rpcUrl: RPC_URL });
      } catch {
        // Network may already exist — switching is what matters.
      }
      await adena.SwitchNetwork(CHAIN_ID);
    }
  } catch (e) {
    if (e instanceof Error && /not installed/i.test(e.message)) throw e;
    // Network switching is best-effort: GetAccount below still tells us
    // the address; the tx itself will fail clearly if on the wrong chain.
  }
  const acc = await adena.GetAccount();
  if (acc.status !== 'success' || !acc.data?.address) {
    throw new Error(acc.message || 'No account in Adena. Unlock the wallet and try again.');
  }
  return { address: acc.data.address, balanceGnot: parseGnot(acc.data.coins || '') };
}

/** Silent re-check: returns the address if the site is already established. */
export async function getConnectedAccount(): Promise<{ address: string; balanceGnot: number } | null> {
  const adena = getAdena();
  if (!adena) return null;
  try {
    const acc = await adena.GetAccount();
    if (acc.status === 'success' && acc.data?.address) {
      return { address: acc.data.address, balanceGnot: parseGnot(acc.data.coins || '') };
    }
  } catch {
    return null;
  }
  return null;
}

export interface TxResult {
  hashHex: string;
  hashBase64: string;
}

/** Convert a tx hash (base64 from the chain, or hex) to hex for RPC links. */
export function hashToHex(hash: string): string {
  if (/^[0-9a-fA-F]{64}$/.test(hash)) return hash.toLowerCase();
  try {
    return Buffer.from(hash, 'base64').toString('hex');
  } catch {
    return hash;
  }
}

export function txUrl(hashHex: string): string {
  return `${RPC_URL}/tx?hash=0x${hashHex}`;
}

/**
 * Call a board realm function via Adena.
 * `sendUgnot` is the escrow amount for PostBounty (0 otherwise).
 * gasWanted: PostBounty used ~19.4M gas on-chain; Claim/Submit less.
 */
export async function callBoard(
  caller: string,
  func: string,
  args: string[],
  sendUgnot = 0,
  gasWanted = 20000000,
): Promise<TxResult> {
  const adena = getAdena();
  if (!adena) throw new Error('Adena wallet is not installed.');
  const res = await adena.DoContract({
    messages: [
      {
        type: '/vm.m_call',
        value: {
          caller,
          send: sendUgnot > 0 ? `${sendUgnot}ugnot` : '',
          max_deposit: '100000000ugnot',
          pkg_path: REALM_PATH,
          func,
          args,
        },
      },
    ],
    gasFee: 100000,
    gasWanted,
  });
  if (res.status !== 'success' || res.code !== 0) {
    throw new Error(res.message || `Transaction failed (${res.type}).`);
  }
  const hashBase64 = res.data?.hash ?? '';
  if (!hashBase64) throw new Error('Adena returned no transaction hash.');
  return { hashHex: hashToHex(hashBase64), hashBase64 };
}
