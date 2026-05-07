import { useMemo } from "react";

interface Particle {
  id: number;
  x: number;
  y: number;
  size: number;
  opacity: number;
  duration: number;
  delay: number;
  color: string;
}

const COLORS = ["#ffffff", "#00E5A0", "#4D7CFE", "#8B5CF6"];

export function ParticleField() {
  const particles = useMemo<Particle[]>(() => {
    return Array.from({ length: 80 }, (_, i) => ({
      id: i,
      x: (i * 13.7 + 7) % 100,
      y: (i * 17.3 + 11) % 100,
      size: i % 3 === 0 ? 2 : 1,
      opacity: 0.1 + (i % 5) * 0.1,
      duration: 3 + (i % 4) * 1.5,
      delay: (i % 8) * 0.4,
      color: COLORS[i % COLORS.length],
    }));
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
      {particles.map((p) => (
        <div
          key={p.id}
          className="absolute rounded-full"
          style={{
            left: `${p.x}%`,
            top: `${p.y}%`,
            width: p.size,
            height: p.size,
            backgroundColor: p.color,
            opacity: p.opacity,
            animation: `starTwinkle ${p.duration}s ease-in-out ${p.delay}s infinite`,
          }}
        />
      ))}
    </div>
  );
}
