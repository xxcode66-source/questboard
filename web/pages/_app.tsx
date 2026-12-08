import type { AppProps } from 'next/app';
import { useRouter } from 'next/router';
import '../styles/globals.css';
import { WalletProvider } from '../components/Wallet';

export default function App({ Component, pageProps }: AppProps) {
  const router = useRouter();
  return (
    <WalletProvider>
      {/* key = route: the mount fade replays on every navigation. */}
      <div key={router.asPath} className="page-in">
        <Component {...pageProps} />
      </div>
    </WalletProvider>
  );
}
