"use client";

import { useEffect, useRef } from "react";

const STAR_COUNT = 120;

type Star = {
  x: number;
  y: number;
  size: number;
  duration: number;
  delay: number;
};

function generateStars(count: number): Star[] {
  return Array.from({ length: count }, () => ({
    x: Math.random() * 100,
    y: Math.random() * 100,
    size: Math.random() * 2 + 0.5,
    duration: Math.random() * 4 + 2,
    delay: Math.random() * 5,
  }));
}

export default function StarBackground() {
  const starsRef = useRef<Star[]>(generateStars(STAR_COUNT));

  useEffect(() => {}, []);

  return (
    <div
      className="fixed inset-0 pointer-events-none overflow-hidden"
      aria-hidden="true"
    >
      {starsRef.current.map((star, i) => (
        <div
          key={i}
          className="star"
          style={{
            left: `${star.x}%`,
            top: `${star.y}%`,
            width: `${star.size}px`,
            height: `${star.size}px`,
            "--duration": `${star.duration}s`,
            "--delay": `${star.delay}s`,
          } as React.CSSProperties}
        />
      ))}
    </div>
  );
}
