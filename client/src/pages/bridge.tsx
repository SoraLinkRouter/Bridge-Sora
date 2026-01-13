import { useState, useEffect, useContext, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  ArrowLeftRight, 
  ArrowLeft, 
  Wallet, 
  Loader2, 
  Shield, 
  Zap, 
  Clock,
  CheckCircle2,
  XCircle,
  History,
  ArrowRight,
  Sparkles,
  AlertCircle
} from "lucide-react";
import { useWallet, WalletContext, useConnection } from "@solana/wallet-adapter-react";
import { WalletMultiButton } from "@solana/wallet-adapter-react-ui";
import { VersionedTransaction } from "@solana/web3.js";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { useAccount, useWalletClient, useSendTransaction } from "wagmi";
import { SiSolana, SiEthereum, SiPolygon } from "react-icons/si";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { BridgeTransfer } from "@shared/schema";
import { 
  getSupportedChains, 
  getTokensForChain, 
  getBridgeQuote,
  getTransactionStatus,
  parseTokenAmount,
  formatTokenAmount,
  isSolanaChain,
  type Chain,
  type Token,
  type ChainId
} from "@/lib/lifi";

function useSafeWallet() {
  const context = useContext(WalletContext);
  const wallet = useWallet();
  
  if (!context) {
    return { connected: false, publicKey: null, signTransaction: null, sendTransaction: null };
  }
  
  return wallet;
}

function SafeWalletButton({ style }: { style?: React.CSSProperties }) {
  const [mounted, setMounted] = useState(false);
  
  useEffect(() => {
    setMounted(true);
  }, []);
  
  if (!mounted) {
    return (
      <Button variant="outline" disabled style={style}>
        Loading...
      </Button>
    );
  }
  
  return <WalletMultiButton style={style} />;
}

type BridgeStep = "select" | "review" | "processing" | "complete" | "failed";
type ProcessingPhase = "signing" | "submitting" | "confirming" | "bridging" | "completed";

const ChainIcon = ({ chainId, className }: { chainId: string | number; className?: string }) => {
  const iconClass = className || "w-5 h-5";
  const id = typeof chainId === "string" ? chainId : chainId.toString();
  
  if (isSolanaChain(id)) {
    return <SiSolana className={`${iconClass} text-[#9945FF]`} />;
  }
  if (id === "ethereum" || id === "1") {
    return <SiEthereum className={`${iconClass} text-[#627EEA]`} />;
  }
  if (id === "polygon" || id === "137") {
    return <SiPolygon className={`${iconClass} text-[#8247E5]`} />;
  }
  if (id === "arbitrum" || id === "42161") {
    return (
      <div className={`${iconClass} rounded-full bg-[#28A0F0] flex items-center justify-center text-white text-xs font-bold`}>
        A
      </div>
    );
  }
  if (id === "optimism" || id === "10") {
    return (
      <div className={`${iconClass} rounded-full bg-[#FF0420] flex items-center justify-center text-white text-xs font-bold`}>
        O
      </div>
    );
  }
  if (id === "base" || id === "8453") {
    return (
      <div className={`${iconClass} rounded-full bg-[#0052FF] flex items-center justify-center text-white text-xs font-bold`}>
        B
      </div>
    );
  }
  if (id === "bsc" || id === "56") {
    return (
      <div className={`${iconClass} rounded-full bg-[#F0B90B] flex items-center justify-center text-black text-xs font-bold`}>
        B
      </div>
    );
  }
  if (id === "avalanche" || id === "43114") {
    return (
      <div className={`${iconClass} rounded-full bg-[#E84142] flex items-center justify-center text-white text-xs font-bold`}>
        A
      </div>
    );
  }
  return <div className={`${iconClass} rounded-full bg-muted`} />;
};

const processingPhases: { key: ProcessingPhase; label: string }[] = [
  { key: "signing", label: "Signing Transaction" },
  { key: "submitting", label: "Submitting to Network" },
  { key: "confirming", label: "Confirming Transaction" },
  { key: "bridging", label: "Cross-Chain Bridge" },
  { key: "completed", label: "Transfer Complete" },
];

export default function Bridge() {
  const { connected: solanaConnected, publicKey, signTransaction, sendTransaction } = useSafeWallet();
  const { connection } = useConnection();
  const { address: evmAddress, isConnected: evmConnected } = useAccount();
  const { data: walletClient } = useWalletClient();
  const { sendTransactionAsync } = useSendTransaction();
  
  const [step, setStep] = useState<BridgeStep>("select");
  const [fromChainId, setFromChainId] = useState<ChainId | "">("");
  const [toChainId, setToChainId] = useState<ChainId | "">("");
  const [fromToken, setFromToken] = useState<Token | null>(null);
  const [toToken, setToToken] = useState<Token | null>(null);
  const [amount, setAmount] = useState("");
  const [currentTransferId, setCurrentTransferId] = useState<string | null>(null);
  const [processingPhase, setProcessingPhase] = useState<ProcessingPhase>("signing");
  const [progress, setProgress] = useState(0);
  const [showHistory, setShowHistory] = useState(false);
  const [quoteData, setQuoteData] = useState<any>(null);
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [txHash, setTxHash] = useState<string>("");

  const solanaAddress = publicKey?.toString() || "";
  const isFromSolana = fromChainId ? isSolanaChain(fromChainId) : false;
  const isToSolana = toChainId ? isSolanaChain(toChainId) : false;
  
  const sourceWalletConnected = isFromSolana ? solanaConnected : evmConnected;
  const destWalletConnected = isToSolana ? solanaConnected : evmConnected;
  const bothWalletsConnected = sourceWalletConnected && destWalletConnected;

  const walletAddress = isFromSolana ? solanaAddress : (evmAddress || "");

  const { data: chains = [], isLoading: chainsLoading } = useQuery<Chain[]>({
    queryKey: ["lifi-chains"],
    queryFn: getSupportedChains,
    staleTime: 5 * 60 * 1000,
  });

  const { data: fromTokens = [], isLoading: fromTokensLoading } = useQuery<Token[]>({
    queryKey: ["lifi-tokens", fromChainId],
    queryFn: () => getTokensForChain(fromChainId as ChainId),
    enabled: !!fromChainId,
    staleTime: 5 * 60 * 1000,
  });

  const { data: toTokens = [], isLoading: toTokensLoading } = useQuery<Token[]>({
    queryKey: ["lifi-tokens", toChainId],
    queryFn: () => getTokensForChain(toChainId as ChainId),
    enabled: !!toChainId,
    staleTime: 5 * 60 * 1000,
  });

  const { data: transfers = [], isLoading: transfersLoading } = useQuery<BridgeTransfer[]>({
    queryKey: ["/api/bridge/transfers", walletAddress],
    enabled: !!walletAddress,
  });

  const quoteMutation = useMutation({
    mutationFn: async () => {
      if (!fromChainId || !toChainId || !fromToken || !toToken || !amount) {
        throw new Error("Missing required fields");
      }
      
      const fromAddress = isFromSolana ? solanaAddress : evmAddress;
      const toAddress = isToSolana ? solanaAddress : evmAddress;
      
      if (!fromAddress || !toAddress) {
        throw new Error("Wallet addresses not available");
      }

      const fromAmountRaw = parseTokenAmount(amount, fromToken.decimals);
      
      const quote = await getBridgeQuote({
        fromChainId: fromChainId,
        toChainId: toChainId,
        fromTokenAddress: fromToken.address,
        toTokenAddress: toToken.address,
        fromAmount: fromAmountRaw,
        fromAddress,
        toAddress,
      });
      
      return quote;
    },
    onSuccess: (data) => {
      setQuoteData(data);
      setStep("review");
    },
    onError: (error: Error) => {
      const msg = error.message || "";
      if (msg.includes("No available quotes") || msg.includes("404")) {
        setErrorMessage("No bridge route available for this token pair. Try different tokens or a smaller amount.");
      } else if (msg.includes("insufficient") || msg.includes("balance")) {
        setErrorMessage("Insufficient balance for this transfer.");
      } else {
        setErrorMessage(msg || "Failed to get quote. Please try again.");
      }
    },
  });

  const createTransferMutation = useMutation({
    mutationFn: async (data: { fromChain: string; toChain: string; amount: string; token: string; txHash?: string }) => {
      const response = await apiRequest("POST", "/api/bridge/transfer", {
        walletAddress,
        fromChain: data.fromChain,
        toChain: data.toChain,
        amount: data.amount,
        token: data.token,
        status: "pending",
        txHash: data.txHash,
      });
      return response.json();
    },
    onSuccess: (data) => {
      setCurrentTransferId(data.id);
      queryClient.invalidateQueries({ queryKey: ["/api/bridge/transfers", walletAddress] });
    },
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status, txHash }: { id: string; status: string; txHash?: string }) => {
      const response = await apiRequest("PATCH", `/api/bridge/transfer/${id}/status`, { status, txHash });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/bridge/transfers", walletAddress] });
    },
  });

  const executeBridgeMutation = useMutation({
    mutationFn: async () => {
      if (!quoteData?.transactionRequest) {
        throw new Error("No transaction data available");
      }

      setProcessingPhase("signing");
      setProgress(10);

      let hash: string;

      if (isFromSolana) {
        if (!sendTransaction || !connection) {
          throw new Error("Solana wallet not ready");
        }

        const { data } = quoteData.transactionRequest;
        const decodedTx = Buffer.from(data, "base64");
        const transaction = VersionedTransaction.deserialize(decodedTx);

        setProcessingPhase("submitting");
        setProgress(30);

        hash = await sendTransaction(transaction, connection);
        
        setProcessingPhase("confirming");
        setProgress(50);

        await connection.confirmTransaction(hash, "confirmed");
      } else {
        if (!walletClient || !sendTransactionAsync) {
          throw new Error("EVM wallet not ready");
        }

        const txRequest = quoteData.transactionRequest;

        setProcessingPhase("submitting");
        setProgress(30);

        hash = await sendTransactionAsync({
          to: txRequest.to,
          data: txRequest.data,
          value: BigInt(txRequest.value || "0"),
          gas: txRequest.gasLimit ? BigInt(txRequest.gasLimit) : undefined,
        });

        setProcessingPhase("confirming");
        setProgress(50);
      }

      setTxHash(hash);
      setProcessingPhase("bridging");
      setProgress(70);

      const transferRecord = await createTransferMutation.mutateAsync({
        fromChain: fromChainId.toString(),
        toChain: toChainId.toString(),
        amount,
        token: fromToken?.symbol || "TOKEN",
        txHash: hash,
      });

      const transferId = transferRecord?.id;

      let attempts = 0;
      const maxAttempts = 60;
      
      while (attempts < maxAttempts) {
        await new Promise(resolve => setTimeout(resolve, 5000));
        attempts++;
        
        try {
          const status = await getTransactionStatus(hash, fromChainId as ChainId, toChainId as ChainId);
          
          if (status.status === "DONE") {
            setProgress(100);
            setProcessingPhase("completed");
            if (transferId) {
              await updateStatusMutation.mutateAsync({ id: transferId, status: "completed", txHash: hash });
            }
            return { success: true, hash, transferId };
          }
          
          if (status.status === "FAILED") {
            if (transferId) {
              await updateStatusMutation.mutateAsync({ id: transferId, status: "failed" });
            }
            throw new Error("Bridge transaction failed");
          }
          
          setProgress(70 + (attempts / maxAttempts) * 25);
        } catch (e) {
          console.log("Status check:", e);
        }
      }

      if (transferId) {
        await updateStatusMutation.mutateAsync({ id: transferId, status: "completed", txHash: hash });
      }
      setProgress(100);
      setProcessingPhase("completed");
      return { success: true, hash, transferId };
    },
    onSuccess: () => {
      setTimeout(() => setStep("complete"), 1000);
    },
    onError: (error: Error) => {
      setErrorMessage(error.message || "Bridge failed");
      setStep("failed");
    },
  });

  const handleSwapChains = () => {
    const tempChain = fromChainId;
    const tempToken = fromToken;
    setFromChainId(toChainId);
    setToChainId(tempChain);
    setFromToken(toToken);
    setToToken(tempToken);
  };

  const handleReview = () => {
    if (!fromChainId || !toChainId || !fromToken || !toToken || !amount) return;
    setErrorMessage("");
    quoteMutation.mutate();
  };

  const handleBridge = async () => {
    setStep("processing");
    setProcessingPhase("signing");
    setProgress(0);
    executeBridgeMutation.mutate();
  };

  const handleReset = () => {
    setStep("select");
    setFromChainId("");
    setToChainId("");
    setFromToken(null);
    setToToken(null);
    setAmount("");
    setCurrentTransferId(null);
    setProcessingPhase("signing");
    setProgress(0);
    setQuoteData(null);
    setErrorMessage("");
    setTxHash("");
  };

  const getChainName = (chainId: ChainId | string) => {
    const chain = chains.find((c) => c.id === chainId || c.id.toString() === chainId.toString());
    return chain?.name || "Unknown";
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "completed":
        return <Badge variant="default" className="bg-green-500/20 text-green-400 border-green-500/30">Completed</Badge>;
      case "pending":
        return <Badge variant="default" className="bg-yellow-500/20 text-yellow-400 border-yellow-500/30">Pending</Badge>;
      case "failed":
        return <Badge variant="default" className="bg-red-500/20 text-red-400 border-red-500/30">Failed</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const renderWalletConnection = () => {
    const needsSolana = isFromSolana || isToSolana || !fromChainId || !toChainId;
    const needsEvm = !isFromSolana || !isToSolana;

    return (
      <div className="space-y-4">
        <div className="p-4 rounded-lg bg-muted/20 border border-border/30 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <SiSolana className="w-5 h-5 text-[#9945FF]" />
              <span className="text-sm font-body">Solana Wallet</span>
            </div>
            {solanaConnected ? (
              <Badge variant="default" className="bg-green-500/20 text-green-400">
                {solanaAddress.slice(0, 4)}...{solanaAddress.slice(-4)}
              </Badge>
            ) : (
              <SafeWalletButton 
                style={{
                  backgroundColor: "hsl(var(--muted))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "0.375rem",
                  height: "32px",
                  fontSize: "12px",
                }}
              />
            )}
          </div>
          
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <SiEthereum className="w-5 h-5 text-[#627EEA]" />
              <span className="text-sm font-body">EVM Wallet</span>
            </div>
            {evmConnected ? (
              <Badge variant="default" className="bg-green-500/20 text-green-400">
                {evmAddress?.slice(0, 4)}...{evmAddress?.slice(-4)}
              </Badge>
            ) : (
              <ConnectButton.Custom>
                {({ openConnectModal }) => (
                  <Button 
                    size="sm" 
                    variant="outline" 
                    onClick={openConnectModal}
                    className="h-8 text-xs"
                  >
                    Connect
                  </Button>
                )}
              </ConnectButton.Custom>
            )}
          </div>
        </div>
        
        {(!solanaConnected || !evmConnected) && (
          <p className="text-xs text-muted-foreground text-center font-body">
            Connect both wallets to bridge between Solana and EVM chains
          </p>
        )}
      </div>
    );
  };

  const renderStepContent = () => {
    if (!solanaConnected && !evmConnected) {
      return (
        <div className="text-center py-8">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-muted/30 flex items-center justify-center">
            <Wallet className="w-8 h-8 text-neon-cyan" />
          </div>
          <p className="text-muted-foreground mb-6 font-body">
            Connect your wallets to start bridging
          </p>
          {renderWalletConnection()}
        </div>
      );
    }

    switch (step) {
      case "select":
        return (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="space-y-6"
          >
            {renderWalletConnection()}

            {errorMessage && (
              <div className="p-3 rounded-md bg-red-500/10 border border-red-500/30 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-400" />
                <p className="text-sm text-red-400">{errorMessage}</p>
              </div>
            )}

            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-muted-foreground font-body">From Chain</label>
                <Select 
                  value={fromChainId?.toString() || ""} 
                  onValueChange={(v) => {
                    const chain = chains.find(c => c.id.toString() === v);
                    if (chain) {
                      setFromChainId(chain.id);
                      setFromToken(null);
                    }
                  }}
                >
                  <SelectTrigger className="h-14 bg-muted/30 border-border/50" data-testid="select-from-chain">
                    <SelectValue placeholder="Select source chain">
                      {fromChainId && (
                        <div className="flex items-center gap-2">
                          <ChainIcon chainId={fromChainId} />
                          <span>{getChainName(fromChainId)}</span>
                        </div>
                      )}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {chainsLoading ? (
                      <div className="p-2 flex justify-center">
                        <Loader2 className="w-4 h-4 animate-spin" />
                      </div>
                    ) : (
                      chains.map((chain) => (
                        <SelectItem 
                          key={chain.id} 
                          value={chain.id.toString()} 
                          disabled={chain.id === toChainId}
                        >
                          <div className="flex items-center gap-3">
                            <ChainIcon chainId={chain.id} />
                            <span>{chain.name}</span>
                          </div>
                        </SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex justify-center">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={handleSwapChains}
                  className="rounded-full border border-border/50"
                  data-testid="button-swap-chains"
                >
                  <ArrowLeftRight className="w-4 h-4 rotate-90" />
                </Button>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-muted-foreground font-body">To Chain</label>
                <Select 
                  value={toChainId?.toString() || ""} 
                  onValueChange={(v) => {
                    const chain = chains.find(c => c.id.toString() === v);
                    if (chain) {
                      setToChainId(chain.id);
                      setToToken(null);
                    }
                  }}
                >
                  <SelectTrigger className="h-14 bg-muted/30 border-border/50" data-testid="select-to-chain">
                    <SelectValue placeholder="Select destination chain">
                      {toChainId && (
                        <div className="flex items-center gap-2">
                          <ChainIcon chainId={toChainId} />
                          <span>{getChainName(toChainId)}</span>
                        </div>
                      )}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {chainsLoading ? (
                      <div className="p-2 flex justify-center">
                        <Loader2 className="w-4 h-4 animate-spin" />
                      </div>
                    ) : (
                      chains.map((chain) => (
                        <SelectItem 
                          key={chain.id} 
                          value={chain.id.toString()} 
                          disabled={chain.id === fromChainId}
                        >
                          <div className="flex items-center gap-3">
                            <ChainIcon chainId={chain.id} />
                            <span>{chain.name}</span>
                          </div>
                        </SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {fromChainId && toChainId && (
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-muted-foreground font-body">From Token</label>
                  <Select 
                    value={fromToken?.address || ""} 
                    onValueChange={(v) => {
                      const token = fromTokens.find(t => t.address === v);
                      setFromToken(token || null);
                    }}
                  >
                    <SelectTrigger className="bg-muted/30 border-border/50" data-testid="select-from-token">
                      <SelectValue placeholder="Token">
                        {fromToken && (
                          <div className="flex items-center gap-2">
                            {fromToken.logoURI && (
                              <img src={fromToken.logoURI} alt="" className="w-4 h-4 rounded-full" />
                            )}
                            <span>{fromToken.symbol}</span>
                          </div>
                        )}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      {fromTokensLoading ? (
                        <div className="p-2 flex justify-center">
                          <Loader2 className="w-4 h-4 animate-spin" />
                        </div>
                      ) : fromTokens.length === 0 ? (
                        <div className="p-2 text-center text-muted-foreground text-sm">
                          No tokens available
                        </div>
                      ) : (
                        fromTokens.filter(token => token.address).map((token) => (
                          <SelectItem key={token.address} value={token.address}>
                            <div className="flex items-center gap-2">
                              {token.logoURI && (
                                <img src={token.logoURI} alt="" className="w-4 h-4 rounded-full" />
                              )}
                              <span>{token.symbol}</span>
                            </div>
                          </SelectItem>
                        ))
                      )}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-muted-foreground font-body">To Token</label>
                  <Select 
                    value={toToken?.address || ""} 
                    onValueChange={(v) => {
                      const token = toTokens.find(t => t.address === v);
                      setToToken(token || null);
                    }}
                  >
                    <SelectTrigger className="bg-muted/30 border-border/50" data-testid="select-to-token">
                      <SelectValue placeholder="Token">
                        {toToken && (
                          <div className="flex items-center gap-2">
                            {toToken.logoURI && (
                              <img src={toToken.logoURI} alt="" className="w-4 h-4 rounded-full" />
                            )}
                            <span>{toToken.symbol}</span>
                          </div>
                        )}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      {toTokensLoading ? (
                        <div className="p-2 flex justify-center">
                          <Loader2 className="w-4 h-4 animate-spin" />
                        </div>
                      ) : toTokens.length === 0 ? (
                        <div className="p-2 text-center text-muted-foreground text-sm">
                          No tokens available
                        </div>
                      ) : (
                        toTokens.filter(token => token.address).map((token) => (
                          <SelectItem key={token.address} value={token.address}>
                            <div className="flex items-center gap-2">
                              {token.logoURI && (
                                <img src={token.logoURI} alt="" className="w-4 h-4 rounded-full" />
                              )}
                              <span>{token.symbol}</span>
                            </div>
                          </SelectItem>
                        ))
                      )}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            )}

            <div className="space-y-2">
              <label className="text-sm font-medium text-muted-foreground font-body">Amount</label>
              <div className="relative">
                <Input
                  type="number"
                  placeholder="0.0"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="h-14 text-lg pr-16 bg-muted/30 border-border/50"
                  data-testid="input-amount"
                />
                <div className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground font-mono">
                  {fromToken?.symbol || "TOKEN"}
                </div>
              </div>
            </div>

            <Button
              className="w-full h-14 cyber-button text-primary-foreground font-display text-lg font-bold"
              disabled={
                !fromChainId || 
                !toChainId || 
                !fromToken || 
                !toToken || 
                !amount || 
                parseFloat(amount) <= 0 ||
                !bothWalletsConnected ||
                quoteMutation.isPending
              }
              onClick={handleReview}
              data-testid="button-review"
            >
              {quoteMutation.isPending ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin mr-2" />
                  Getting Quote...
                </>
              ) : !bothWalletsConnected ? (
                "Connect Both Wallets"
              ) : (
                <>
                  Review Bridge
                  <ArrowRight className="w-5 h-5 ml-2" />
                </>
              )}
            </Button>
          </motion.div>
        );

      case "review":
        const estimatedReceive = quoteData?.estimate?.toAmount 
          ? formatTokenAmount(quoteData.estimate.toAmount, toToken?.decimals || 18)
          : "...";
        const gasCost = quoteData?.estimate?.gasCosts?.[0]?.amountUSD || "0";
        const feeCost = quoteData?.estimate?.feeCosts?.[0]?.amountUSD || "0";

        return (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            <div className="p-6 rounded-lg bg-gradient-to-br from-neon-cyan/10 to-neon-magenta/10 border border-neon-cyan/30">
              <div className="flex items-center justify-between mb-6">
                <div className="text-center">
                  <ChainIcon chainId={fromChainId || ""} className="w-10 h-10 mx-auto mb-2" />
                  <p className="text-sm text-muted-foreground font-body">{getChainName(fromChainId || "")}</p>
                </div>
                <div className="flex-1 flex items-center justify-center px-4">
                  <div className="h-px flex-1 bg-gradient-to-r from-neon-cyan to-transparent" />
                  <Sparkles className="w-6 h-6 mx-2 text-neon-cyan" />
                  <div className="h-px flex-1 bg-gradient-to-l from-neon-magenta to-transparent" />
                </div>
                <div className="text-center">
                  <ChainIcon chainId={toChainId || ""} className="w-10 h-10 mx-auto mb-2" />
                  <p className="text-sm text-muted-foreground font-body">{getChainName(toChainId || "")}</p>
                </div>
              </div>
              <div className="text-center">
                <p className="text-3xl font-display font-bold text-foreground">
                  {amount} <span className="text-neon-cyan">{fromToken?.symbol}</span>
                </p>
                <p className="text-lg text-muted-foreground mt-2">
                  → {estimatedReceive} <span className="text-neon-magenta">{toToken?.symbol}</span>
                </p>
              </div>
            </div>

            <div className="space-y-3 p-4 rounded-md bg-muted/20 border border-border/30">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground font-body">Bridge Provider</span>
                <span className="font-mono text-foreground">
                  {quoteData?.toolDetails?.name || "SoraLink"}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground font-body">Gas Cost</span>
                <span className="font-mono text-foreground">~${parseFloat(gasCost).toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground font-body">Bridge Fee</span>
                <span className="font-mono text-foreground">~${parseFloat(feeCost).toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground font-body">Est. Time</span>
                <span className="font-mono text-foreground">
                  ~{Math.ceil((quoteData?.estimate?.executionDuration || 120) / 60)} min
                </span>
              </div>
            </div>

            <div className="flex gap-3">
              <Button
                variant="outline"
                className="flex-1 h-12"
                onClick={() => setStep("select")}
                data-testid="button-back"
              >
                Back
              </Button>
              <Button
                className="flex-1 h-12 cyber-button text-primary-foreground font-display font-bold"
                onClick={handleBridge}
                disabled={executeBridgeMutation.isPending}
                data-testid="button-confirm-bridge"
              >
                {executeBridgeMutation.isPending ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  "Confirm Bridge"
                )}
              </Button>
            </div>
          </motion.div>
        );

      case "processing":
        return (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="space-y-6 text-center py-4"
          >
            <div className="w-20 h-20 mx-auto rounded-full bg-gradient-to-br from-neon-cyan/20 to-neon-magenta/20 flex items-center justify-center border border-neon-cyan/30">
              <Loader2 className="w-10 h-10 text-neon-cyan animate-spin" />
            </div>

            <div>
              <h3 className="text-xl font-display font-bold text-foreground mb-2">
                Bridging in Progress
              </h3>
              <p className="text-sm text-muted-foreground font-body">
                {processingPhases.find(p => p.key === processingPhase)?.label}
              </p>
            </div>

            <div className="space-y-2">
              <Progress value={progress} className="h-2" />
              <p className="text-xs text-muted-foreground font-mono">{Math.round(progress)}%</p>
            </div>

            <div className="space-y-2 text-left p-4 rounded-md bg-muted/10 border border-border/20">
              {processingPhases.slice(0, -1).map((phase, index) => {
                const phaseIndex = processingPhases.findIndex(p => p.key === processingPhase);
                const isComplete = index < phaseIndex;
                const isCurrent = index === phaseIndex;
                
                return (
                  <div key={phase.key} className="flex items-center gap-3 text-sm">
                    {isComplete ? (
                      <CheckCircle2 className="w-4 h-4 text-green-400" />
                    ) : isCurrent ? (
                      <Loader2 className="w-4 h-4 text-neon-cyan animate-spin" />
                    ) : (
                      <div className="w-4 h-4 rounded-full border border-muted-foreground/30" />
                    )}
                    <span className={isComplete ? "text-green-400" : isCurrent ? "text-foreground" : "text-muted-foreground"}>
                      {phase.label}
                    </span>
                  </div>
                );
              })}
            </div>

            {txHash && (
              <p className="text-xs font-mono text-muted-foreground">
                TX: {txHash.slice(0, 10)}...{txHash.slice(-8)}
              </p>
            )}
          </motion.div>
        );

      case "complete":
        return (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="space-y-6 text-center py-4"
          >
            <div className="w-20 h-20 mx-auto rounded-full bg-green-500/20 flex items-center justify-center border border-green-500/30">
              <CheckCircle2 className="w-10 h-10 text-green-400" />
            </div>

            <div>
              <h3 className="text-xl font-display font-bold text-foreground mb-2">
                Bridge Complete!
              </h3>
              <p className="text-sm text-muted-foreground font-body">
                Your assets have been successfully bridged
              </p>
            </div>

            <div className="p-4 rounded-md bg-muted/20 border border-border/30 space-y-2 text-left">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground font-body">Amount</span>
                <span className="font-mono text-foreground">
                  {amount} {fromToken?.symbol}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground font-body">Route</span>
                <div className="flex items-center gap-2 font-mono text-foreground">
                  <ChainIcon chainId={fromChainId || ""} className="w-4 h-4" />
                  <ArrowRight className="w-3 h-3 text-neon-cyan" />
                  <ChainIcon chainId={toChainId || ""} className="w-4 h-4" />
                </div>
              </div>
              {txHash && (
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground font-body">TX Hash</span>
                  <span className="font-mono text-neon-cyan text-xs">
                    {txHash.slice(0, 8)}...{txHash.slice(-6)}
                  </span>
                </div>
              )}
            </div>

            <Button
              className="w-full h-12 cyber-button text-primary-foreground font-display font-bold"
              onClick={handleReset}
              data-testid="button-new-bridge"
            >
              New Bridge
            </Button>
          </motion.div>
        );

      case "failed":
        return (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="space-y-6 text-center py-4"
          >
            <div className="w-20 h-20 mx-auto rounded-full bg-red-500/20 flex items-center justify-center border border-red-500/30">
              <XCircle className="w-10 h-10 text-red-400" />
            </div>

            <div>
              <h3 className="text-xl font-display font-bold text-foreground mb-2">
                Bridge Failed
              </h3>
              <p className="text-sm text-muted-foreground font-body">
                {errorMessage || "Something went wrong. Please try again."}
              </p>
            </div>

            <Button
              className="w-full h-12"
              variant="outline"
              onClick={handleReset}
              data-testid="button-try-again"
            >
              Try Again
            </Button>
          </motion.div>
        );
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden">
      <div 
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: "url('/bridge-bg.png')" }}
      />
      
      <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-background/85 to-background" />
      
      <div className="relative z-10 min-h-screen flex flex-col">
        <nav className="flex items-center justify-between p-4 sm:p-6 border-b border-border/30 glass-effect">
          <div className="flex items-center gap-4">
            <Link href="/">
              <Button variant="ghost" size="icon" data-testid="button-back-home">
                <ArrowLeft className="w-5 h-5" />
              </Button>
            </Link>
            <div className="flex items-center gap-2">
              <img 
                src="/favicon.png" 
                alt="SoraLink Logo" 
                className="w-8 h-8 rounded-md object-cover"
              />
              <span className="font-display text-lg font-bold tracking-wider text-foreground">
                SORA<span className="text-neon-cyan">LINK</span>
              </span>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            {(solanaConnected || evmConnected) && (
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setShowHistory(!showHistory)}
                className={showHistory ? "text-neon-cyan" : ""}
                data-testid="button-history"
              >
                <History className="w-5 h-5" />
              </Button>
            )}
            <div className="flex items-center gap-1">
              <SafeWalletButton 
                style={{
                  backgroundColor: "hsl(var(--muted))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "0.375rem 0 0 0.375rem",
                  height: "40px",
                  fontSize: "12px",
                }}
              />
              <ConnectButton.Custom>
                {({ account, chain, openAccountModal, openConnectModal, mounted }) => {
                  const connected = mounted && account && chain;
                  return (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={connected ? openAccountModal : openConnectModal}
                      className="h-10 rounded-l-none border-l-0"
                    >
                      {connected ? (
                        <span className="text-xs">{account.displayName}</span>
                      ) : (
                        <SiEthereum className="w-4 h-4" />
                      )}
                    </Button>
                  );
                }}
              </ConnectButton.Custom>
            </div>
          </div>
        </nav>

        <main className="flex-1 flex items-start justify-center p-4 sm:p-8 gap-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="w-full max-w-lg"
          >
            <Card className="cyber-card border-neon-cyan/30">
              <CardHeader className="text-center pb-4">
                <CardTitle className="font-display text-2xl sm:text-3xl font-bold">
                  <span className="gradient-text">SoraLink Bridge</span>
                </CardTitle>
                <p className="text-muted-foreground font-body text-sm mt-2">
                  Fast & secure cross-chain transfers
                </p>
              </CardHeader>

              <CardContent>
                <AnimatePresence mode="wait">
                  {renderStepContent()}
                </AnimatePresence>
              </CardContent>
            </Card>

            {(solanaConnected || evmConnected) && step === "select" && (
              <div className="grid grid-cols-3 gap-3 mt-6">
                <div className="text-center p-3 rounded-md bg-muted/10 border border-border/20">
                  <Shield className="w-5 h-5 mx-auto mb-2 text-neon-cyan" />
                  <p className="text-xs text-muted-foreground font-body">Secure Bridge</p>
                </div>
                <div className="text-center p-3 rounded-md bg-muted/10 border border-border/20">
                  <Zap className="w-5 h-5 mx-auto mb-2 text-neon-magenta" />
                  <p className="text-xs text-muted-foreground font-body">Multi-Chain</p>
                </div>
                <div className="text-center p-3 rounded-md bg-muted/10 border border-border/20">
                  <Clock className="w-5 h-5 mx-auto mb-2 text-neon-cyan" />
                  <p className="text-xs text-muted-foreground font-body">Real Bridges</p>
                </div>
              </div>
            )}
          </motion.div>

          <AnimatePresence>
            {showHistory && (solanaConnected || evmConnected) && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="w-full max-w-sm hidden lg:block"
              >
                <Card className="cyber-card border-border/30">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-lg font-display flex items-center gap-2">
                      <History className="w-5 h-5 text-neon-cyan" />
                      Transfer History
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {transfersLoading ? (
                      <div className="flex justify-center py-8">
                        <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
                      </div>
                    ) : transfers.length === 0 ? (
                      <p className="text-center text-muted-foreground text-sm py-8 font-body">
                        No transfers yet
                      </p>
                    ) : (
                      <div className="space-y-3 max-h-96 overflow-y-auto">
                        {transfers.map((transfer) => (
                          <div
                            key={transfer.id}
                            className="p-3 rounded-md bg-muted/10 border border-border/20 space-y-2"
                          >
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <ChainIcon chainId={transfer.fromChain} className="w-4 h-4" />
                                <ArrowRight className="w-3 h-3 text-muted-foreground" />
                                <ChainIcon chainId={transfer.toChain} className="w-4 h-4" />
                              </div>
                              {getStatusBadge(transfer.status)}
                            </div>
                            <div className="flex justify-between text-sm">
                              <span className="text-muted-foreground font-body">Amount</span>
                              <span className="font-mono">{transfer.amount} {transfer.token}</span>
                            </div>
                            {transfer.txHash && (
                              <p className="text-xs font-mono text-muted-foreground truncate">
                                {transfer.txHash.slice(0, 10)}...{transfer.txHash.slice(-8)}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
