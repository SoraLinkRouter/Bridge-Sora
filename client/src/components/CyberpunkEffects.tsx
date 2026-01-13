import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";

interface Particle {
  id: number;
  x: number;
  y: number;
  size: number;
  speedX: number;
  speedY: number;
  opacity: number;
  color: string;
}

interface FloatingShape {
  id: number;
  type: "cube" | "pyramid" | "orb" | "hexagon";
  x: number;
  y: number;
  size: number;
  rotation: number;
  rotationSpeed: number;
  floatSpeed: number;
  floatOffset: number;
  color: string;
}

export function ParticleField({ count = 50, className = "" }: { count?: number; className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Particle[]>([]);
  const animationRef = useRef<number>();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resizeCanvas = () => {
      canvas.width = canvas.offsetWidth * window.devicePixelRatio;
      canvas.height = canvas.offsetHeight * window.devicePixelRatio;
      ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
    };

    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    const colors = ["#00d4ff", "#ff0080", "#00ff88", "#ffaa00"];
    
    particlesRef.current = Array.from({ length: count }, (_, i) => ({
      id: i,
      x: Math.random() * canvas.offsetWidth,
      y: Math.random() * canvas.offsetHeight,
      size: Math.random() * 3 + 1,
      speedX: (Math.random() - 0.5) * 0.5,
      speedY: (Math.random() - 0.5) * 0.5,
      opacity: Math.random() * 0.5 + 0.2,
      color: colors[Math.floor(Math.random() * colors.length)],
    }));

    const animate = () => {
      ctx.clearRect(0, 0, canvas.offsetWidth, canvas.offsetHeight);

      particlesRef.current.forEach((particle) => {
        particle.x += particle.speedX;
        particle.y += particle.speedY;

        if (particle.x < 0) particle.x = canvas.offsetWidth;
        if (particle.x > canvas.offsetWidth) particle.x = 0;
        if (particle.y < 0) particle.y = canvas.offsetHeight;
        if (particle.y > canvas.offsetHeight) particle.y = 0;

        ctx.beginPath();
        ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
        ctx.fillStyle = particle.color;
        ctx.globalAlpha = particle.opacity;
        ctx.fill();

        ctx.beginPath();
        ctx.arc(particle.x, particle.y, particle.size * 2, 0, Math.PI * 2);
        const gradient = ctx.createRadialGradient(
          particle.x, particle.y, 0,
          particle.x, particle.y, particle.size * 2
        );
        gradient.addColorStop(0, particle.color);
        gradient.addColorStop(1, "transparent");
        ctx.fillStyle = gradient;
        ctx.globalAlpha = particle.opacity * 0.3;
        ctx.fill();
      });

      ctx.globalAlpha = 0.1;
      ctx.strokeStyle = "#00d4ff";
      ctx.lineWidth = 0.5;
      
      particlesRef.current.forEach((p1, i) => {
        particlesRef.current.slice(i + 1).forEach((p2) => {
          const dx = p1.x - p2.x;
          const dy = p1.y - p2.y;
          const distance = Math.sqrt(dx * dx + dy * dy);
          
          if (distance < 100) {
            ctx.globalAlpha = (1 - distance / 100) * 0.1;
            ctx.beginPath();
            ctx.moveTo(p1.x, p1.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.stroke();
          }
        });
      });

      ctx.globalAlpha = 1;
      animationRef.current = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      window.removeEventListener("resize", resizeCanvas);
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [count]);

  return (
    <canvas
      ref={canvasRef}
      className={`absolute inset-0 w-full h-full pointer-events-none ${className}`}
      style={{ opacity: 0.6 }}
    />
  );
}

export function FloatingShapes({ count = 8, className = "" }: { count?: number; className?: string }) {
  const [shapes, setShapes] = useState<FloatingShape[]>([]);

  useEffect(() => {
    const types: FloatingShape["type"][] = ["cube", "pyramid", "orb", "hexagon"];
    const colors = ["#00d4ff", "#ff0080", "#00ff88", "#8b5cf6"];
    
    setShapes(
      Array.from({ length: count }, (_, i) => ({
        id: i,
        type: types[Math.floor(Math.random() * types.length)],
        x: Math.random() * 100,
        y: Math.random() * 100,
        size: Math.random() * 40 + 20,
        rotation: Math.random() * 360,
        rotationSpeed: (Math.random() - 0.5) * 2,
        floatSpeed: Math.random() * 2 + 3,
        floatOffset: Math.random() * Math.PI * 2,
        color: colors[Math.floor(Math.random() * colors.length)],
      }))
    );
  }, [count]);

  const renderShape = (shape: FloatingShape) => {
    const baseStyle = {
      width: shape.size,
      height: shape.size,
      borderColor: shape.color,
      boxShadow: `0 0 20px ${shape.color}40, inset 0 0 10px ${shape.color}20`,
    };

    switch (shape.type) {
      case "cube":
        return (
          <div
            style={{
              ...baseStyle,
              border: `2px solid ${shape.color}`,
              background: `linear-gradient(135deg, ${shape.color}10, transparent)`,
            }}
            className="rounded-md"
          />
        );
      case "pyramid":
        return (
          <div
            style={{
              width: 0,
              height: 0,
              borderLeft: `${shape.size / 2}px solid transparent`,
              borderRight: `${shape.size / 2}px solid transparent`,
              borderBottom: `${shape.size}px solid ${shape.color}40`,
              filter: `drop-shadow(0 0 10px ${shape.color})`,
            }}
          />
        );
      case "orb":
        return (
          <div
            style={{
              ...baseStyle,
              border: `2px solid ${shape.color}`,
              background: `radial-gradient(circle at 30% 30%, ${shape.color}40, transparent)`,
            }}
            className="rounded-full"
          />
        );
      case "hexagon":
        return (
          <div
            style={{
              width: shape.size,
              height: shape.size * 0.866,
              background: `${shape.color}20`,
              clipPath: "polygon(25% 0%, 75% 0%, 100% 50%, 75% 100%, 25% 100%, 0% 50%)",
              border: `2px solid ${shape.color}`,
              boxShadow: `0 0 15px ${shape.color}60`,
            }}
          />
        );
    }
  };

  return (
    <div className={`absolute inset-0 overflow-hidden pointer-events-none ${className}`}>
      {shapes.map((shape) => (
        <motion.div
          key={shape.id}
          className="absolute"
          style={{
            left: `${shape.x}%`,
            top: `${shape.y}%`,
          }}
          animate={{
            y: [0, -20, 0],
            rotate: [shape.rotation, shape.rotation + 360],
            scale: [1, 1.05, 1],
          }}
          transition={{
            y: {
              duration: shape.floatSpeed,
              repeat: Infinity,
              ease: "easeInOut",
            },
            rotate: {
              duration: 20 / Math.abs(shape.rotationSpeed || 1),
              repeat: Infinity,
              ease: "linear",
            },
            scale: {
              duration: shape.floatSpeed * 1.5,
              repeat: Infinity,
              ease: "easeInOut",
            },
          }}
        >
          {renderShape(shape)}
        </motion.div>
      ))}
    </div>
  );
}

export function NeonGrid({ className = "" }: { className?: string }) {
  return (
    <div className={`absolute inset-0 overflow-hidden pointer-events-none ${className}`}>
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: `
            linear-gradient(rgba(0, 212, 255, 0.03) 1px, transparent 1px),
            linear-gradient(90deg, rgba(0, 212, 255, 0.03) 1px, transparent 1px)
          `,
          backgroundSize: "50px 50px",
          maskImage: "linear-gradient(to bottom, transparent, black 20%, black 80%, transparent)",
        }}
      />
      <motion.div
        className="absolute inset-0"
        style={{
          background: "linear-gradient(180deg, transparent 0%, rgba(0, 212, 255, 0.05) 50%, transparent 100%)",
          height: "200%",
        }}
        animate={{ y: ["-50%", "0%"] }}
        transition={{
          duration: 8,
          repeat: Infinity,
          ease: "linear",
        }}
      />
    </div>
  );
}

export function CircuitLines({ className = "" }: { className?: string }) {
  const paths = [
    "M0,50 L30,50 L30,20 L70,20 L70,80 L100,80",
    "M0,30 L20,30 L20,70 L50,70 L50,40 L100,40",
    "M0,70 L40,70 L40,30 L60,30 L60,60 L80,60 L80,20 L100,20",
    "M0,90 L25,90 L25,50 L55,50 L55,85 L100,85",
  ];

  return (
    <div className={`absolute inset-0 overflow-hidden pointer-events-none ${className}`}>
      <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
        {paths.map((path, i) => (
          <g key={i}>
            <path
              d={path}
              fill="none"
              stroke="rgba(0, 212, 255, 0.1)"
              strokeWidth="0.2"
            />
            <motion.path
              d={path}
              fill="none"
              stroke="url(#circuitGradient)"
              strokeWidth="0.3"
              strokeDasharray="5 15"
              initial={{ strokeDashoffset: 0 }}
              animate={{ strokeDashoffset: -20 }}
              transition={{
                duration: 3 + i,
                repeat: Infinity,
                ease: "linear",
              }}
            />
          </g>
        ))}
        <defs>
          <linearGradient id="circuitGradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="transparent" />
            <stop offset="50%" stopColor="#00d4ff" />
            <stop offset="100%" stopColor="transparent" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  );
}

export function GlowingOrbs({ count = 5, className = "" }: { count?: number; className?: string }) {
  const [orbs, setOrbs] = useState<Array<{ id: number; x: number; y: number; size: number; color: string; delay: number }>>([]);

  useEffect(() => {
    const colors = ["#00d4ff", "#ff0080", "#8b5cf6"];
    setOrbs(
      Array.from({ length: count }, (_, i) => ({
        id: i,
        x: Math.random() * 100,
        y: Math.random() * 100,
        size: Math.random() * 150 + 100,
        color: colors[i % colors.length],
        delay: Math.random() * 5,
      }))
    );
  }, [count]);

  return (
    <div className={`absolute inset-0 overflow-hidden pointer-events-none ${className}`}>
      {orbs.map((orb) => (
        <motion.div
          key={orb.id}
          className="absolute rounded-full"
          style={{
            left: `${orb.x}%`,
            top: `${orb.y}%`,
            width: orb.size,
            height: orb.size,
            background: `radial-gradient(circle, ${orb.color}20 0%, transparent 70%)`,
            filter: "blur(40px)",
          }}
          animate={{
            scale: [1, 1.3, 1],
            opacity: [0.3, 0.6, 0.3],
            x: [0, 30, 0],
            y: [0, -20, 0],
          }}
          transition={{
            duration: 8 + orb.delay,
            repeat: Infinity,
            ease: "easeInOut",
            delay: orb.delay,
          }}
        />
      ))}
    </div>
  );
}

export function CyberpunkBackground({ 
  showParticles = true,
  showShapes = true,
  showGrid = true,
  showCircuits = false,
  showOrbs = true,
  className = "" 
}: { 
  showParticles?: boolean;
  showShapes?: boolean;
  showGrid?: boolean;
  showCircuits?: boolean;
  showOrbs?: boolean;
  className?: string;
}) {
  return (
    <div className={`absolute inset-0 overflow-hidden ${className}`}>
      {showOrbs && <GlowingOrbs count={4} />}
      {showGrid && <NeonGrid />}
      {showCircuits && <CircuitLines />}
      {showShapes && <FloatingShapes count={6} />}
      {showParticles && <ParticleField count={40} />}
    </div>
  );
}
