import { motion, useScroll, useTransform } from "framer-motion";
import { useRef, useState, useEffect } from "react";
import { Link } from "wouter";
import { 
  Zap, 
  Layers, 
  Clock, 
  Shield, 
  Code2, 
  Blocks, 
  ChevronRight,
  ExternalLink,
  Menu,
  X,
  Github
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { SiX, SiDiscord, SiTelegram } from "react-icons/si";

const navItems = [
  { label: "Features", href: "#features" },
  { label: "About", href: "#about" },
  { label: "Stats", href: "#stats" },
  { label: "Docs", href: "/docs", isRoute: true },
];

const features = [
  {
    icon: Zap,
    title: "Smart Routing Engine",
    description: "Automatically selects the most efficient bridge path based on cost, latency, and available liquidity.",
    color: "cyan",
  },
  {
    icon: Layers,
    title: "Multi-Bridge Aggregation",
    description: "Aggregates multiple bridge protocols into a single unified routing layer for optimal transfers.",
    color: "magenta",
  },
  {
    icon: Clock,
    title: "Fast Finality",
    description: "Optimized settlement mechanisms for faster cross-chain transfers with minimal waiting time.",
    color: "cyan",
  },
  {
    icon: Shield,
    title: "Security-First Architecture",
    description: "Built-in risk checks, validation layers, and failover routing for maximum security.",
    color: "magenta",
  },
  {
    icon: Code2,
    title: "Developer-Friendly SDK",
    description: "Easy integration for dApps, protocols, and infrastructure providers with comprehensive APIs.",
    color: "cyan",
  },
  {
    icon: Blocks,
    title: "Composable Cross-Chain",
    description: "Designed as a building block for DeFi, NFT, and Web3 infrastructure applications.",
    color: "magenta",
  },
];

const stats = [
  { value: 50, label: "Supported Chains", suffix: "+", prefix: "" },
  { value: 2, label: "Avg. Settlement Time", suffix: "s", prefix: "" },
  { value: 99.9, label: "Uptime", suffix: "%", prefix: "" },
  { value: 10, label: "Transactions Routed", suffix: "M+", prefix: "" },
];

function AnimatedCounter({ value, suffix, prefix }: { value: number; suffix: string; prefix: string }) {
  const [count, setCount] = useState(0);
  const [hasAnimated, setHasAnimated] = useState(false);
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasAnimated) {
          setHasAnimated(true);
          const duration = 2000;
          const steps = 60;
          const increment = value / steps;
          let current = 0;
          const timer = setInterval(() => {
            current += increment;
            if (current >= value) {
              setCount(value);
              clearInterval(timer);
            } else {
              setCount(current);
            }
          }, duration / steps);
        }
      },
      { threshold: 0.5 }
    );

    if (ref.current) {
      observer.observe(ref.current);
    }

    return () => observer.disconnect();
  }, [value, hasAnimated]);

  const displayValue = Number.isInteger(value) 
    ? Math.floor(count).toString() 
    : count.toFixed(1);

  return (
    <span ref={ref}>
      {prefix}{displayValue}{suffix}
    </span>
  );
}

function Navigation() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <>
      <motion.nav
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.5 }}
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          isScrolled ? "glass-effect border-b border-neon-cyan/20" : "bg-transparent"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 gap-4">
            <motion.a
              href="#"
              className="flex items-center gap-2"
              whileHover={{ scale: 1.02 }}
              data-testid="link-logo"
            >
              <img 
                src="/favicon.png" 
                alt="SoraLink Logo" 
                className="w-10 h-10 rounded-md object-cover"
              />
              <span className="font-display text-xl font-bold tracking-wider text-foreground">
                SORA<span className="text-neon-cyan">LINK</span>
              </span>
            </motion.a>

            <div className="hidden md:flex items-center gap-8">
              {navItems.map((item) => (
                'isRoute' in item && item.isRoute ? (
                  <Link key={item.label} href={item.href}>
                    <motion.span
                      className="font-body text-sm font-medium text-muted-foreground transition-colors relative group cursor-pointer"
                      whileHover={{ color: "hsl(var(--neon-cyan))" }}
                      data-testid={`link-nav-${item.label.toLowerCase()}`}
                    >
                      {item.label}
                      <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-neon-cyan transition-all duration-300 group-hover:w-full" />
                    </motion.span>
                  </Link>
                ) : (
                  <motion.a
                    key={item.label}
                    href={item.href}
                    className="font-body text-sm font-medium text-muted-foreground transition-colors relative group"
                    whileHover={{ color: "hsl(var(--neon-cyan))" }}
                    data-testid={`link-nav-${item.label.toLowerCase()}`}
                  >
                    {item.label}
                    <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-neon-cyan transition-all duration-300 group-hover:w-full" />
                  </motion.a>
                )
              ))}
            </div>

            <div className="hidden md:flex items-center gap-3">
              <Button
                variant="ghost"
                size="sm"
                className="text-muted-foreground font-body"
                data-testid="button-connect-wallet"
              >
                Connect Wallet
              </Button>
              <Link href="/bridge">
                <Button
                  size="sm"
                  className="cyber-button text-primary-foreground font-body font-semibold px-6"
                  data-testid="button-launch-app"
                >
                  Launch App
                </Button>
              </Link>
            </div>

            <button
              className="md:hidden p-2 text-foreground"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              data-testid={isMobileMenuOpen ? "button-mobile-menu-close" : "button-mobile-menu-open"}
              aria-label={isMobileMenuOpen ? "Close menu" : "Open menu"}
            >
              {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </motion.nav>

      {isMobileMenuOpen && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          className="fixed inset-0 z-40 glass-effect pt-20"
        >
          <div className="flex flex-col items-center gap-6 p-8">
            {navItems.map((item) => (
              'isRoute' in item && item.isRoute ? (
                <Link key={item.label} href={item.href}>
                  <span
                    className="font-display text-2xl font-bold text-foreground cursor-pointer"
                    onClick={() => setIsMobileMenuOpen(false)}
                    data-testid={`link-mobile-nav-${item.label.toLowerCase()}`}
                  >
                    {item.label}
                  </span>
                </Link>
              ) : (
                <a
                  key={item.label}
                  href={item.href}
                  className="font-display text-2xl font-bold text-foreground"
                  onClick={() => setIsMobileMenuOpen(false)}
                  data-testid={`link-mobile-nav-${item.label.toLowerCase()}`}
                >
                  {item.label}
                </a>
              )
            ))}
            <Link href="/bridge">
              <Button
                className="cyber-button text-primary-foreground font-body font-semibold px-8 mt-4"
                data-testid="button-mobile-launch-app"
              >
                Launch App
              </Button>
            </Link>
          </div>
        </motion.div>
      )}
    </>
  );
}

function HeroSection() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], ["0%", "50%"]);
  const opacity = useTransform(scrollYProgress, [0, 0.5], [1, 0]);

  return (
    <section
      ref={ref}
      className="relative min-h-screen flex items-center justify-center overflow-hidden pt-16"
      data-testid="section-hero"
    >
      <div 
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: "url('/hero-bg.png')" }}
      />
      
      <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-background/80 to-background" />
      
      
      <div className="floating-orb w-96 h-96 bg-neon-cyan top-20 -left-48" style={{ animationDelay: "0s" }} />
      <div className="floating-orb w-80 h-80 bg-neon-magenta top-40 -right-40" style={{ animationDelay: "2s" }} />
      <div className="floating-orb w-64 h-64 bg-neon-purple bottom-20 left-1/4" style={{ animationDelay: "4s" }} />
      
      <div className="scan-line" />

      <motion.div
        style={{ y, opacity }}
        className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center"
      >
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="mb-6"
        >
          <span className="inline-flex items-center gap-2 px-4 py-2 rounded-md border border-neon-cyan/30 bg-neon-cyan/5 text-neon-cyan font-mono text-sm">
            <span className="w-2 h-2 rounded-full bg-neon-cyan animate-pulse" />
            Cross-Chain Infrastructure
          </span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.1 }}
          className="font-display text-5xl sm:text-6xl lg:text-7xl font-bold tracking-tight mb-6"
          data-testid="text-hero-title"
        >
          <span className="text-foreground">THE FASTEST</span>
          <br />
          <span className="gradient-text">CROSS-CHAIN</span>
          <br />
          <span className="text-foreground">ROUTER</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="font-body text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed"
          data-testid="text-hero-description"
        >
          SoraLink Router dynamically selects the optimal path in real-time, 
          minimizing costs, latency, and execution risk across blockchain ecosystems.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.3 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-4"
        >
          <Link href="/bridge">
            <Button
              size="lg"
              className="cyber-button text-primary-foreground font-body font-semibold px-8 text-lg"
              data-testid="button-hero-start"
            >
              Start Bridging
              <ChevronRight className="w-5 h-5 ml-2" />
            </Button>
          </Link>
          <Link href="/docs">
            <Button
              size="lg"
              variant="outline"
              className="cyber-button-outline text-neon-cyan font-body font-semibold px-8 text-lg"
              data-testid="button-hero-docs"
            >
              Read Docs
              <ExternalLink className="w-4 h-4 ml-2" />
            </Button>
          </Link>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 0.6 }}
          className="mt-16 flex items-center justify-center gap-8 text-muted-foreground"
        >
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-green-500 animate-pulse" />
            <span className="font-mono text-sm">All Systems Operational</span>
          </div>
        </motion.div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1, delay: 0.8 }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2"
      >
        <motion.div
          animate={{ y: [0, 10, 0] }}
          transition={{ duration: 1.5, repeat: Infinity }}
          className="w-6 h-10 rounded-full border-2 border-neon-cyan/50 flex items-start justify-center p-1"
        >
          <div className="w-1.5 h-3 rounded-full bg-neon-cyan" />
        </motion.div>
      </motion.div>
    </section>
  );
}

function FeatureCard({ feature, index }: { feature: typeof features[0]; index: number }) {
  const Icon = feature.icon;
  const isCyan = feature.color === "cyan";

  return (
    <motion.div
      initial={{ opacity: 0, y: 50 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-100px" }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      className="cyber-card rounded-md p-6 group"
      data-testid={`card-feature-${index}`}
    >
      <div
        className={`w-14 h-14 rounded-md flex items-center justify-center mb-5 ${
          isCyan 
            ? "bg-neon-cyan/10 border border-neon-cyan/30" 
            : "bg-neon-magenta/10 border border-neon-magenta/30"
        }`}
      >
        <Icon
          className={`w-7 h-7 ${isCyan ? "text-neon-cyan" : "text-neon-magenta"}`}
        />
      </div>
      <h3
        className={`font-display text-xl font-bold mb-3 ${
          isCyan ? "text-neon-cyan" : "text-neon-magenta"
        }`}
        data-testid={`text-feature-title-${index}`}
      >
        {feature.title}
      </h3>
      <p className="font-body text-muted-foreground leading-relaxed" data-testid={`text-feature-desc-${index}`}>
        {feature.description}
      </p>
    </motion.div>
  );
}

function FeaturesSection() {
  return (
    <section id="features" className="py-24 relative" data-testid="section-features">
      <div className="absolute inset-0 cyber-grid-bg opacity-50" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <span className="font-mono text-sm text-neon-cyan tracking-widest uppercase">
            Core Features
          </span>
          <h2 className="font-display text-4xl sm:text-5xl font-bold mt-4 mb-6" data-testid="text-features-title">
            <span className="gradient-text">Powerful</span> Infrastructure
          </h2>
          <p className="font-body text-lg text-muted-foreground max-w-2xl mx-auto">
            Built with a modular architecture and an intelligent routing layer for 
            the most efficient cross-chain experience.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, index) => (
            <FeatureCard key={feature.title} feature={feature} index={index} />
          ))}
        </div>
      </div>
    </section>
  );
}

function AboutSection() {
  return (
    <section id="about" className="py-24 relative overflow-hidden" data-testid="section-about">
      <div className="floating-orb w-80 h-80 bg-neon-blue -right-40 top-20" style={{ animationDelay: "1s" }} />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <span className="font-mono text-sm text-neon-magenta tracking-widest uppercase">
              About SoraLink
            </span>
            <h2 className="font-display text-4xl sm:text-5xl font-bold mt-4 mb-6" data-testid="text-about-title">
              Unified Routing <span className="gradient-text">Layer</span>
            </h2>
            <div className="space-y-4 font-body text-muted-foreground leading-relaxed">
              <p data-testid="text-about-p1">
                SoraLink Router is a cross-chain bridging infrastructure designed to become 
                the fastest, most efficient, and most reliable route for moving assets 
                across blockchain ecosystems.
              </p>
              <p data-testid="text-about-p2">
                Built with a modular architecture, SoraLink doesn&apos;t just bridge tokens—it 
                dynamically selects the optimal path in real time, minimizing costs, latency, 
                and execution risk.
              </p>
              <p data-testid="text-about-p3">
                As the multi-chain landscape continues to fragment liquidity and users, 
                SoraLink Router serves as a critical connectivity layer that simplifies 
                cross-chain interactions for everyone.
              </p>
            </div>
            <div className="flex flex-wrap gap-4 mt-8">
              <Button
                className="cyber-button text-primary-foreground font-body font-semibold"
                data-testid="button-learn-more"
              >
                Learn More
                <ChevronRight className="w-4 h-4 ml-2" />
              </Button>
              <Button
                variant="outline"
                className="cyber-button-outline text-neon-cyan font-body font-semibold"
                data-testid="button-whitepaper"
              >
                Whitepaper
              </Button>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="relative"
          >
            <div className="aspect-square rounded-md border border-neon-cyan/20 bg-card/50 backdrop-blur-sm overflow-hidden">
              <div className="absolute inset-0 cyber-grid-bg" />
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="relative">
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                    className="w-64 h-64 rounded-full border border-neon-cyan/30"
                  />
                  <motion.div
                    animate={{ rotate: -360 }}
                    transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
                    className="absolute inset-4 rounded-full border border-neon-magenta/30"
                  />
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
                    className="absolute inset-8 rounded-full border border-neon-purple/30"
                  />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-20 h-20 rounded-md bg-gradient-to-br from-neon-cyan to-neon-magenta flex items-center justify-center">
                      <Layers className="w-10 h-10 text-background" />
                    </div>
                  </div>
                  
                  {[0, 60, 120, 180, 240, 300].map((angle, i) => (
                    <motion.div
                      key={angle}
                      className="absolute w-4 h-4 rounded-full bg-neon-cyan/50"
                      style={{
                        left: "50%",
                        top: "50%",
                        transform: `rotate(${angle}deg) translateX(120px) translateY(-50%)`,
                      }}
                      animate={{
                        opacity: [0.3, 1, 0.3],
                        scale: [0.8, 1.2, 0.8],
                      }}
                      transition={{
                        duration: 2,
                        repeat: Infinity,
                        delay: i * 0.3,
                      }}
                    />
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

function StatsSection() {
  return (
    <section id="stats" className="py-24 relative" data-testid="section-stats">
      <div className="absolute inset-0 bg-gradient-to-b from-background via-card/50 to-background" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <span className="font-mono text-sm text-neon-cyan tracking-widest uppercase">
            By The Numbers
          </span>
          <h2 className="font-display text-4xl sm:text-5xl font-bold mt-4" data-testid="text-stats-title">
            Trusted <span className="gradient-text">Performance</span>
          </h2>
        </motion.div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat, index) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="cyber-card rounded-md p-6 text-center"
              data-testid={`stat-card-${index}`}
            >
              <div className="font-display text-4xl sm:text-5xl font-bold gradient-text mb-2" data-testid={`stat-value-${index}`}>
                <AnimatedCounter value={stat.value} suffix={stat.suffix} prefix={stat.prefix} />
              </div>
              <div className="font-body text-muted-foreground" data-testid={`stat-label-${index}`}>
                {stat.label}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

function CTASection() {
  return (
    <section id="docs" className="py-24 relative overflow-hidden" data-testid="section-cta">
      <div className="floating-orb w-96 h-96 bg-neon-cyan -left-48 top-0" style={{ animationDelay: "0s" }} />
      <div className="floating-orb w-80 h-80 bg-neon-magenta -right-40 bottom-0" style={{ animationDelay: "3s" }} />
      
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="cyber-card rounded-md p-8 sm:p-12 text-center"
        >
          <h2 className="font-display text-3xl sm:text-4xl font-bold mb-6" data-testid="text-cta-title">
            Ready to <span className="gradient-text">Build</span>?
          </h2>
          <p className="font-body text-lg text-muted-foreground max-w-2xl mx-auto mb-8" data-testid="text-cta-desc">
            Start integrating SoraLink Router into your dApp today. 
            Our developer-friendly SDK makes cross-chain bridging simple.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/docs">
              <Button
                size="lg"
                className="cyber-button text-primary-foreground font-body font-semibold px-8"
                data-testid="button-cta-docs"
              >
                View Documentation
                <ExternalLink className="w-4 h-4 ml-2" />
              </Button>
            </Link>
            <Button
              size="lg"
              variant="outline"
              className="cyber-button-outline text-neon-cyan font-body font-semibold px-8"
              data-testid="button-cta-github"
            >
              <Github className="w-4 h-4 mr-2" />
              GitHub
            </Button>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="py-12 border-t border-border/50 relative" data-testid="section-footer">
      <div className="absolute inset-0 cyber-grid-bg opacity-30" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-md bg-gradient-to-br from-neon-cyan to-neon-magenta flex items-center justify-center">
                <Layers className="w-5 h-5 text-background" />
              </div>
              <span className="font-display text-xl font-bold tracking-wider">
                SORA<span className="text-neon-cyan">LINK</span>
              </span>
            </div>
            <p className="font-body text-muted-foreground max-w-sm mb-4">
              The fastest, most efficient cross-chain bridging infrastructure 
              for the multi-chain future.
            </p>
            <div className="flex items-center gap-4">
              <a
                href="https://x.com/soralinkrouter"
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 rounded-md border border-border flex items-center justify-center text-muted-foreground transition-all hover:border-neon-cyan hover:text-neon-cyan"
                data-testid="link-twitter"
              >
                <SiX className="w-5 h-5" />
              </a>
              <a
                href="#"
                className="w-10 h-10 rounded-md border border-border flex items-center justify-center text-muted-foreground transition-all hover:border-neon-cyan hover:text-neon-cyan"
                data-testid="link-discord"
              >
                <SiDiscord className="w-5 h-5" />
              </a>
              <a
                href="#"
                className="w-10 h-10 rounded-md border border-border flex items-center justify-center text-muted-foreground transition-all hover:border-neon-cyan hover:text-neon-cyan"
                data-testid="link-telegram"
              >
                <SiTelegram className="w-5 h-5" />
              </a>
              <a
                href="#"
                className="w-10 h-10 rounded-md border border-border flex items-center justify-center text-muted-foreground transition-all hover:border-neon-cyan hover:text-neon-cyan"
                data-testid="link-github"
              >
                <Github className="w-5 h-5" />
              </a>
            </div>
          </div>
          
          <div>
            <h4 className="font-display text-sm font-bold uppercase tracking-wider mb-4 text-foreground">
              Product
            </h4>
            <ul className="space-y-2">
              {[
                { label: "Bridge", href: "/bridge" },
                { label: "SDK", href: "/docs" },
                { label: "API", href: "/docs" },
                { label: "Docs", href: "/docs" },
              ].map((item) => (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    className="font-body text-muted-foreground transition-colors hover:text-neon-cyan"
                    data-testid={`link-footer-${item.label.toLowerCase()}`}
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-display text-sm font-bold uppercase tracking-wider mb-4 text-foreground">
              Resources
            </h4>
            <ul className="space-y-2">
              {["Blog", "Whitepaper", "Brand Kit", "Support"].map((item) => (
                <li key={item}>
                  <a
                    href="#"
                    className="font-body text-muted-foreground transition-colors hover:text-neon-cyan"
                    data-testid={`link-footer-${item.toLowerCase().replace(" ", "-")}`}
                  >
                    {item}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="pt-8 border-t border-border/50 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="font-body text-sm text-muted-foreground">
            2024 SoraLink Router. All rights reserved.
          </p>
          <div className="flex items-center gap-6">
            <a
              href="#"
              className="font-body text-sm text-muted-foreground transition-colors hover:text-neon-cyan"
              data-testid="link-privacy"
            >
              Privacy Policy
            </a>
            <a
              href="#"
              className="font-body text-sm text-muted-foreground transition-colors hover:text-neon-cyan"
              data-testid="link-terms"
            >
              Terms of Service
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default function Home() {
  return (
    <div className="min-h-screen bg-background text-foreground overflow-x-hidden">
      <Navigation />
      <HeroSection />
      <FeaturesSection />
      <AboutSection />
      <StatsSection />
      <CTASection />
      <Footer />
    </div>
  );
}
