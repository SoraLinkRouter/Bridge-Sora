import { useState } from "react";
import { motion } from "framer-motion";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  ArrowLeft,
  BookOpen,
  Code2,
  Zap,
  Shield,
  Layers,
  Terminal,
  FileCode,
  Cpu,
  Network,
  ChevronRight,
  Copy,
  Check,
  ExternalLink
} from "lucide-react";

type DocSection = "getting-started" | "sdk" | "api" | "chains" | "security" | "faq";

const sections = [
  { id: "getting-started" as DocSection, label: "Getting Started", icon: BookOpen },
  { id: "sdk" as DocSection, label: "SDK Integration", icon: Code2 },
  { id: "api" as DocSection, label: "API Reference", icon: Terminal },
  { id: "chains" as DocSection, label: "Supported Chains", icon: Network },
  { id: "security" as DocSection, label: "Security", icon: Shield },
  { id: "faq" as DocSection, label: "FAQ", icon: FileCode },
];

function CodeBlock({ code, language = "typescript" }: { code: string; language?: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="relative group rounded-md overflow-hidden border border-border/50 bg-black/50">
      <div className="flex items-center justify-between px-4 py-2 border-b border-border/30 bg-muted/20">
        <span className="text-xs font-mono text-muted-foreground">{language}</span>
        <Button
          variant="ghost"
          size="icon"
          className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
          onClick={handleCopy}
          data-testid="button-copy-code"
        >
          {copied ? (
            <Check className="w-3 h-3 text-green-400" />
          ) : (
            <Copy className="w-3 h-3" />
          )}
        </Button>
      </div>
      <pre className="p-4 overflow-x-auto">
        <code className="text-sm font-mono text-neon-cyan">{code}</code>
      </pre>
    </div>
  );
}

function GettingStartedContent() {
  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-display text-3xl font-bold mb-4 gradient-text" data-testid="text-docs-title">
          Getting Started
        </h2>
        <p className="text-muted-foreground font-body leading-relaxed">
          SoraLink Router is a cross-chain bridging infrastructure that provides the fastest, 
          most efficient route for moving assets across blockchain ecosystems.
        </p>
      </div>

      <Card className="cyber-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 font-display">
            <Zap className="w-5 h-5 text-neon-cyan" />
            Quick Start
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <h4 className="font-display font-semibold mb-2">1. Connect Your Wallet</h4>
            <p className="text-sm text-muted-foreground font-body mb-3">
              SoraLink supports both Solana (Phantom) and EVM wallets (MetaMask, WalletConnect).
            </p>
          </div>
          <div>
            <h4 className="font-display font-semibold mb-2">2. Select Source & Destination</h4>
            <p className="text-sm text-muted-foreground font-body mb-3">
              Choose your source chain, destination chain, and the tokens you want to bridge.
            </p>
          </div>
          <div>
            <h4 className="font-display font-semibold mb-2">3. Review & Confirm</h4>
            <p className="text-sm text-muted-foreground font-body">
              Review the quote including fees, estimated time, and receive amount before confirming.
            </p>
          </div>
        </CardContent>
      </Card>

      <Card className="cyber-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 font-display">
            <Layers className="w-5 h-5 text-neon-magenta" />
            How It Works
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 text-muted-foreground font-body">
          <p>
            SoraLink Router aggregates multiple bridge protocols and DEXs to find the optimal 
            path for your cross-chain transfer. Our smart routing engine considers:
          </p>
          <ul className="list-disc list-inside space-y-2 ml-2">
            <li>Available liquidity across bridges</li>
            <li>Gas costs on source and destination chains</li>
            <li>Bridge fees and slippage</li>
            <li>Execution time and reliability</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}

function SDKContent() {
  const installCode = `npm install @soralink/sdk
# or
yarn add @soralink/sdk`;

  const initCode = `import { SoraLink } from '@soralink/sdk';

// Initialize the SDK
const soralink = new SoraLink({
  apiKey: 'your-api-key',
  environment: 'mainnet', // or 'testnet'
});`;

  const quoteCode = `// Get a bridge quote
const quote = await soralink.getQuote({
  fromChain: 'ethereum',
  toChain: 'solana',
  fromToken: '0xA0b86a33...',  // USDC on Ethereum
  toToken: 'EPjFWdd5A...',     // USDC on Solana
  amount: '1000000000',        // 1000 USDC (6 decimals)
  fromAddress: '0x...',
  toAddress: 'So1ana...',
});

console.log(quote.estimate.toAmount);
console.log(quote.estimate.executionDuration);`;

  const executeCode = `// Execute the bridge transaction
const result = await soralink.execute(quote, {
  signer: ethersWallet, // or Solana wallet adapter
  onStatusChange: (status) => {
    console.log('Status:', status);
  },
});

console.log('Transaction hash:', result.txHash);`;

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-display text-3xl font-bold mb-4 gradient-text" data-testid="text-sdk-title">
          SDK Integration
        </h2>
        <p className="text-muted-foreground font-body leading-relaxed">
          Integrate cross-chain bridging into your dApp with our developer-friendly SDK.
        </p>
      </div>

      <Card className="cyber-card">
        <CardHeader>
          <CardTitle className="font-display">Installation</CardTitle>
        </CardHeader>
        <CardContent>
          <CodeBlock code={installCode} language="bash" />
        </CardContent>
      </Card>

      <Card className="cyber-card">
        <CardHeader>
          <CardTitle className="font-display">Initialize SDK</CardTitle>
        </CardHeader>
        <CardContent>
          <CodeBlock code={initCode} language="typescript" />
        </CardContent>
      </Card>

      <Card className="cyber-card">
        <CardHeader>
          <CardTitle className="font-display">Get Quote</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground font-body">
            Fetch optimal bridge quotes with fee estimates and execution time.
          </p>
          <CodeBlock code={quoteCode} language="typescript" />
        </CardContent>
      </Card>

      <Card className="cyber-card">
        <CardHeader>
          <CardTitle className="font-display">Execute Bridge</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground font-body">
            Execute the bridge transaction with real-time status updates.
          </p>
          <CodeBlock code={executeCode} language="typescript" />
        </CardContent>
      </Card>
    </div>
  );
}

function APIContent() {
  const endpoints = [
    {
      method: "GET",
      path: "/v1/chains",
      description: "Get list of supported chains",
    },
    {
      method: "GET",
      path: "/v1/tokens/:chainId",
      description: "Get available tokens for a chain",
    },
    {
      method: "POST",
      path: "/v1/quote",
      description: "Get bridge quote with optimal route",
    },
    {
      method: "POST",
      path: "/v1/execute",
      description: "Execute bridge transaction",
    },
    {
      method: "GET",
      path: "/v1/status/:txHash",
      description: "Get transaction status",
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-display text-3xl font-bold mb-4 gradient-text" data-testid="text-api-title">
          API Reference
        </h2>
        <p className="text-muted-foreground font-body leading-relaxed">
          RESTful API endpoints for programmatic access to SoraLink Router.
        </p>
      </div>

      <Card className="cyber-card">
        <CardHeader>
          <CardTitle className="font-display">Base URL</CardTitle>
        </CardHeader>
        <CardContent>
          <CodeBlock code="https://api.soralink.io/v1" language="text" />
        </CardContent>
      </Card>

      <Card className="cyber-card">
        <CardHeader>
          <CardTitle className="font-display">Endpoints</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {endpoints.map((endpoint, i) => (
              <div
                key={i}
                className="flex items-center gap-4 p-3 rounded-md bg-muted/20 border border-border/30"
                data-testid={`endpoint-${i}`}
              >
                <Badge
                  variant="outline"
                  className={`font-mono text-xs ${
                    endpoint.method === "GET" 
                      ? "border-green-500/50 text-green-400" 
                      : "border-blue-500/50 text-blue-400"
                  }`}
                >
                  {endpoint.method}
                </Badge>
                <code className="font-mono text-sm text-neon-cyan flex-1">
                  {endpoint.path}
                </code>
                <span className="text-xs text-muted-foreground font-body hidden sm:block">
                  {endpoint.description}
                </span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card className="cyber-card">
        <CardHeader>
          <CardTitle className="font-display">Authentication</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground font-body">
            Include your API key in the request headers:
          </p>
          <CodeBlock 
            code={`Authorization: Bearer YOUR_API_KEY`} 
            language="http" 
          />
        </CardContent>
      </Card>
    </div>
  );
}

function ChainsContent() {
  const chains = [
    { name: "Solana", id: "SOL", status: "active", color: "#9945FF" },
    { name: "Ethereum", id: "1", status: "active", color: "#627EEA" },
    { name: "BNB Chain", id: "56", status: "active", color: "#F0B90B" },
    { name: "Polygon", id: "137", status: "active", color: "#8247E5" },
    { name: "Arbitrum", id: "42161", status: "active", color: "#28A0F0" },
    { name: "Optimism", id: "10", status: "active", color: "#FF0420" },
    { name: "Avalanche", id: "43114", status: "active", color: "#E84142" },
    { name: "Base", id: "8453", status: "active", color: "#0052FF" },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-display text-3xl font-bold mb-4 gradient-text" data-testid="text-chains-title">
          Supported Chains
        </h2>
        <p className="text-muted-foreground font-body leading-relaxed">
          SoraLink supports bridging across major blockchain ecosystems.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {chains.map((chain) => (
          <Card key={chain.id} className="cyber-card" data-testid={`chain-${chain.id}`}>
            <CardContent className="flex items-center gap-4 p-4">
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center"
                style={{ backgroundColor: `${chain.color}20`, border: `2px solid ${chain.color}` }}
              >
                <Cpu className="w-5 h-5" style={{ color: chain.color }} />
              </div>
              <div className="flex-1">
                <h4 className="font-display font-semibold">{chain.name}</h4>
                <p className="text-xs text-muted-foreground font-mono">Chain ID: {chain.id}</p>
              </div>
              <Badge variant="outline" className="border-green-500/50 text-green-400">
                {chain.status}
              </Badge>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="cyber-card">
        <CardHeader>
          <CardTitle className="font-display">Supported Tokens</CardTitle>
        </CardHeader>
        <CardContent className="text-muted-foreground font-body space-y-2">
          <p>SoraLink supports bridging of major tokens including:</p>
          <div className="flex flex-wrap gap-2 mt-3">
            {["USDC", "USDT", "ETH", "WETH", "SOL", "WBTC", "DAI", "MATIC"].map((token) => (
              <Badge key={token} variant="secondary" className="font-mono">
                {token}
              </Badge>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function SecurityContent() {
  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-display text-3xl font-bold mb-4 gradient-text" data-testid="text-security-title">
          Security
        </h2>
        <p className="text-muted-foreground font-body leading-relaxed">
          Security is our top priority. Learn about our security measures and best practices.
        </p>
      </div>

      <Card className="cyber-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 font-display">
            <Shield className="w-5 h-5 text-neon-cyan" />
            Security Features
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 text-muted-foreground font-body">
          <div className="space-y-3">
            <div className="flex items-start gap-3">
              <ChevronRight className="w-4 h-4 text-neon-cyan mt-1 shrink-0" />
              <div>
                <h4 className="font-display font-semibold text-foreground">Non-Custodial</h4>
                <p className="text-sm">We never hold or control your assets. All transactions are executed directly on-chain.</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <ChevronRight className="w-4 h-4 text-neon-cyan mt-1 shrink-0" />
              <div>
                <h4 className="font-display font-semibold text-foreground">Audited Smart Contracts</h4>
                <p className="text-sm">All bridge protocols we integrate with are audited by leading security firms.</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <ChevronRight className="w-4 h-4 text-neon-cyan mt-1 shrink-0" />
              <div>
                <h4 className="font-display font-semibold text-foreground">Risk Monitoring</h4>
                <p className="text-sm">Real-time monitoring of bridge liquidity and potential security threats.</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <ChevronRight className="w-4 h-4 text-neon-cyan mt-1 shrink-0" />
              <div>
                <h4 className="font-display font-semibold text-foreground">Failover Routing</h4>
                <p className="text-sm">Automatic route failover if a bridge experiences issues during execution.</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="cyber-card border-yellow-500/30">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 font-display text-yellow-400">
            <Shield className="w-5 h-5" />
            Security Best Practices
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-muted-foreground font-body">
          <p className="flex items-center gap-2">
            <Check className="w-4 h-4 text-green-400" />
            Always verify the destination address before confirming
          </p>
          <p className="flex items-center gap-2">
            <Check className="w-4 h-4 text-green-400" />
            Start with small amounts when bridging to new chains
          </p>
          <p className="flex items-center gap-2">
            <Check className="w-4 h-4 text-green-400" />
            Keep your wallet software up to date
          </p>
          <p className="flex items-center gap-2">
            <Check className="w-4 h-4 text-green-400" />
            Never share your seed phrase or private keys
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

function FAQContent() {
  const faqs = [
    {
      q: "How long do bridge transfers take?",
      a: "Transfer times vary by chain. Most transfers complete within 2-15 minutes. Solana transfers are typically faster (under 1 minute), while some EVM bridges may take longer depending on network congestion."
    },
    {
      q: "What fees does SoraLink charge?",
      a: "SoraLink charges a small service fee (0.1%) plus the underlying bridge protocol fees and gas costs. All fees are transparently displayed before you confirm the transaction."
    },
    {
      q: "Is my transaction stuck?",
      a: "If your transaction is taking longer than expected, check the transaction status in your history. Some bridges have longer finality times. If a transfer fails, funds are automatically refunded to your source wallet."
    },
    {
      q: "Which tokens can I bridge?",
      a: "SoraLink supports major tokens like USDC, USDT, ETH, SOL, and many others. The available tokens depend on the source and destination chains you select."
    },
    {
      q: "Can I cancel a bridge transaction?",
      a: "Once a transaction is submitted on-chain, it cannot be cancelled. Always review the details carefully before confirming."
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-display text-3xl font-bold mb-4 gradient-text" data-testid="text-faq-title">
          Frequently Asked Questions
        </h2>
        <p className="text-muted-foreground font-body leading-relaxed">
          Find answers to common questions about using SoraLink Router.
        </p>
      </div>

      <div className="space-y-4">
        {faqs.map((faq, i) => (
          <Card key={i} className="cyber-card" data-testid={`faq-${i}`}>
            <CardHeader className="pb-2">
              <CardTitle className="font-display text-lg flex items-start gap-2">
                <span className="text-neon-cyan">Q:</span>
                {faq.q}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground font-body leading-relaxed">
                <span className="text-neon-magenta font-display">A:</span> {faq.a}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

export default function Docs() {
  const [activeSection, setActiveSection] = useState<DocSection>("getting-started");

  const renderContent = () => {
    switch (activeSection) {
      case "getting-started":
        return <GettingStartedContent />;
      case "sdk":
        return <SDKContent />;
      case "api":
        return <APIContent />;
      case "chains":
        return <ChainsContent />;
      case "security":
        return <SecurityContent />;
      case "faq":
        return <FAQContent />;
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-background via-background to-background" />
      
      <div className="relative z-10 min-h-screen">
        <nav className="sticky top-0 z-50 flex items-center justify-between p-4 sm:p-6 border-b border-border/30 glass-effect">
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
              <Badge variant="outline" className="ml-2 border-neon-cyan/50 text-neon-cyan">
                Docs
              </Badge>
            </div>
          </div>
          
          <Link href="/bridge">
            <Button className="cyber-button text-primary-foreground font-body font-semibold" data-testid="button-launch-bridge">
              Launch Bridge
              <ExternalLink className="w-4 h-4 ml-2" />
            </Button>
          </Link>
        </nav>

        <div className="flex">
          <aside className="hidden lg:block w-64 border-r border-border/30 min-h-[calc(100vh-80px)] sticky top-20 self-start">
            <ScrollArea className="h-[calc(100vh-80px)]">
              <div className="p-4 space-y-1">
                {sections.map((section) => {
                  const Icon = section.icon;
                  const isActive = activeSection === section.id;
                  return (
                    <button
                      key={section.id}
                      onClick={() => setActiveSection(section.id)}
                      className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-left transition-colors ${
                        isActive 
                          ? "bg-neon-cyan/10 text-neon-cyan border border-neon-cyan/30" 
                          : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                      }`}
                      data-testid={`nav-${section.id}`}
                    >
                      <Icon className="w-4 h-4" />
                      <span className="font-body text-sm">{section.label}</span>
                    </button>
                  );
                })}
              </div>
            </ScrollArea>
          </aside>

          <main className="flex-1 p-6 lg:p-10 max-w-4xl">
            <div className="lg:hidden mb-6">
              <ScrollArea className="w-full">
                <div className="flex gap-2 pb-2">
                  {sections.map((section) => {
                    const Icon = section.icon;
                    const isActive = activeSection === section.id;
                    return (
                      <button
                        key={section.id}
                        onClick={() => setActiveSection(section.id)}
                        className={`flex items-center gap-2 px-3 py-2 rounded-md whitespace-nowrap text-sm ${
                          isActive 
                            ? "bg-neon-cyan/10 text-neon-cyan border border-neon-cyan/30" 
                            : "text-muted-foreground border border-border/30"
                        }`}
                        data-testid={`nav-mobile-${section.id}`}
                      >
                        <Icon className="w-4 h-4" />
                        <span className="font-body">{section.label}</span>
                      </button>
                    );
                  })}
                </div>
              </ScrollArea>
            </div>

            <motion.div
              key={activeSection}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
            >
              {renderContent()}
            </motion.div>
          </main>
        </div>
      </div>
    </div>
  );
}
