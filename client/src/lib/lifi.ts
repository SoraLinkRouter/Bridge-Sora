import { createConfig, ChainType, getChains, getTokens, getQuote, getRoutes, getStatus } from "@lifi/sdk";
import type { Chain, Token, QuoteRequest, RoutesRequest, Route, GetStatusRequest, ChainId } from "@lifi/sdk";

let configInitialized = false;

function ensureConfig() {
  if (!configInitialized) {
    try {
      createConfig({
        integrator: "soralink-bridge",
      });
      configInitialized = true;
    } catch (error) {
      console.warn("LI.FI SDK config already initialized");
      configInitialized = true;
    }
  }
}

export const SOLANA_CHAIN_KEY = "SOL";

export const EVM_CHAIN_IDS: Record<string, number> = {
  ethereum: 1,
  bsc: 56,
  polygon: 137,
  arbitrum: 42161,
  optimism: 10,
  avalanche: 43114,
  base: 8453,
};

export const SUPPORTED_CHAIN_IDS = [
  "SOL",
  1,
  56,
  137,
  42161,
  10,
  43114,
  8453
];

export function isSolanaChain(chainId: ChainId | string | number): boolean {
  return chainId === "SOL" || chainId === "solana" || chainId === 1151111081099710;
}

export async function getSupportedChains(): Promise<Chain[]> {
  ensureConfig();
  try {
    const chains = await getChains({ chainTypes: [ChainType.EVM, ChainType.SVM] });
    return chains.filter(chain => {
      if (chain.chainType === "SVM") {
        return String(chain.id) === "SOL";
      }
      return Object.values(EVM_CHAIN_IDS).includes(chain.id as number);
    });
  } catch (error) {
    console.error("Failed to fetch chains:", error);
    return [];
  }
}

export async function getTokensForChain(chainId: ChainId): Promise<Token[]> {
  ensureConfig();
  try {
    const result = await getTokens({ chains: [chainId] });
    const tokens = result.tokens[chainId as keyof typeof result.tokens] || [];
    return tokens.slice(0, 20);
  } catch (error) {
    console.error("Failed to fetch tokens:", error);
    return [];
  }
}

export interface BridgeQuoteParams {
  fromChainId: ChainId;
  toChainId: ChainId;
  fromTokenAddress: string;
  toTokenAddress: string;
  fromAmount: string;
  fromAddress: string;
  toAddress: string;
}

export async function getBridgeQuote(params: BridgeQuoteParams) {
  ensureConfig();
  try {
    const quoteRequest: QuoteRequest = {
      fromChain: params.fromChainId,
      toChain: params.toChainId,
      fromToken: params.fromTokenAddress,
      toToken: params.toTokenAddress,
      fromAmount: params.fromAmount,
      fromAddress: params.fromAddress,
      toAddress: params.toAddress,
    };
    
    const quote = await getQuote(quoteRequest);
    return quote;
  } catch (error) {
    console.error("Failed to get quote:", error);
    throw error;
  }
}

export async function getBridgeRoutes(params: BridgeQuoteParams) {
  ensureConfig();
  try {
    const routesRequest: RoutesRequest = {
      fromChainId: params.fromChainId as number,
      toChainId: params.toChainId as number,
      fromTokenAddress: params.fromTokenAddress,
      toTokenAddress: params.toTokenAddress,
      fromAmount: params.fromAmount,
      fromAddress: params.fromAddress,
      toAddress: params.toAddress,
    };
    
    const result = await getRoutes(routesRequest);
    return result.routes;
  } catch (error) {
    console.error("Failed to get routes:", error);
    throw error;
  }
}

export async function getTransactionStatus(txHash: string, fromChainId: ChainId, toChainId: ChainId) {
  ensureConfig();
  try {
    const statusRequest: GetStatusRequest = {
      txHash,
      fromChain: fromChainId,
      toChain: toChainId,
    };
    
    const status = await getStatus(statusRequest);
    return status;
  } catch (error) {
    console.error("Failed to get status:", error);
    throw error;
  }
}

export function formatTokenAmount(amount: string, decimals: number): string {
  const value = BigInt(amount);
  const divisor = BigInt(10 ** decimals);
  const integerPart = value / divisor;
  const fractionalPart = value % divisor;
  
  if (fractionalPart === BigInt(0)) {
    return integerPart.toString();
  }
  
  const fractionalStr = fractionalPart.toString().padStart(decimals, "0");
  const trimmedFractional = fractionalStr.replace(/0+$/, "");
  
  return `${integerPart}.${trimmedFractional}`;
}

export function parseTokenAmount(amount: string, decimals: number): string {
  const parts = amount.split(".");
  const integerPart = parts[0] || "0";
  let fractionalPart = parts[1] || "";
  
  fractionalPart = fractionalPart.padEnd(decimals, "0").slice(0, decimals);
  
  return BigInt(integerPart + fractionalPart).toString();
}

export type { Chain, Token, Route, ChainId };
