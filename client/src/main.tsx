import "./polyfills";
import { createRoot } from "react-dom/client";
import { useMemo } from "react";
import { ConnectionProvider, WalletProvider } from "@solana/wallet-adapter-react";
import { WalletModalProvider } from "@solana/wallet-adapter-react-ui";
import { PhantomWalletAdapter } from "@solana/wallet-adapter-phantom";
import { clusterApiUrl } from "@solana/web3.js";
import "@solana/wallet-adapter-react-ui/styles.css";

window.addEventListener("error", (event) => {
  if (event.error && typeof event.error === "object") {
    const errorStr = JSON.stringify(event.error);
    if (errorStr === "{}" || event.error?.context === "core/relayer") {
      event.preventDefault();
      return;
    }
  }
  if (event.message?.includes("core/relayer")) {
    event.preventDefault();
    return;
  }
});

window.addEventListener("unhandledrejection", (event) => {
  if (event.reason && typeof event.reason === "object") {
    const reasonStr = JSON.stringify(event.reason);
    if (reasonStr === "{}" || event.reason?.context === "core/relayer") {
      event.preventDefault();
      return;
    }
  }
});

import { WagmiProvider, http } from "wagmi";
import { mainnet, bsc, polygon, arbitrum, optimism, avalanche, base } from "wagmi/chains";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { RainbowKitProvider, getDefaultConfig, darkTheme } from "@rainbow-me/rainbowkit";
import "@rainbow-me/rainbowkit/styles.css";

import App from "./App";
import "./index.css";

const wagmiConfig = getDefaultConfig({
  appName: "SoraLink Bridge",
  projectId: import.meta.env.VITE_WALLETCONNECT_PROJECT_ID || "demo",
  chains: [mainnet, bsc, polygon, arbitrum, optimism, avalanche, base],
  transports: {
    [mainnet.id]: http(),
    [bsc.id]: http(),
    [polygon.id]: http(),
    [arbitrum.id]: http(),
    [optimism.id]: http(),
    [avalanche.id]: http(),
    [base.id]: http(),
  },
});

const queryClient = new QueryClient();

function WalletProviderWrapper({ children }: { children: React.ReactNode }) {
  const endpoint = useMemo(() => clusterApiUrl("mainnet-beta"), []);
  const wallets = useMemo(() => [new PhantomWalletAdapter()], []);

  return (
    <ConnectionProvider endpoint={endpoint}>
      <WalletProvider wallets={wallets} autoConnect>
        <WalletModalProvider>
          <WagmiProvider config={wagmiConfig}>
            <QueryClientProvider client={queryClient}>
              <RainbowKitProvider 
                theme={darkTheme({
                  accentColor: "#00d4ff",
                  accentColorForeground: "black",
                  borderRadius: "small",
                })}
              >
                {children}
              </RainbowKitProvider>
            </QueryClientProvider>
          </WagmiProvider>
        </WalletModalProvider>
      </WalletProvider>
    </ConnectionProvider>
  );
}

createRoot(document.getElementById("root")!).render(
  <WalletProviderWrapper>
    <App />
  </WalletProviderWrapper>
);
