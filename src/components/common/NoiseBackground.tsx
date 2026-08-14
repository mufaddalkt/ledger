import React, { useEffect, useState } from 'react';

export const NoiseBackground: React.FC = () => {
  const [mousePos, setMousePos] = useState({ x: 50, y: 50 });

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const x = (e.clientX / window.innerWidth) * 100;
      const y = (e.clientY / window.innerHeight) * 100;
      setMousePos({ x, y });
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      {/* Dynamic Cursor Parallax Glow */}
      <div
        className="absolute w-[600px] h-[600px] rounded-full blur-[140px] opacity-15 transition-all duration-700 ease-out"
        style={{
          background: 'radial-gradient(circle, #C8FF00 0%, transparent 70%)',
          left: `${mousePos.x}%`,
          top: `${mousePos.y}%`,
          transform: 'translate(-50%, -50%)',
        }}
      />

      {/* Ambient Gradient Blobs */}
      <div className="absolute -top-40 -left-40 w-96 h-96 bg-lime/10 rounded-full blur-[120px] animate-blob-spin" />
      <div className="absolute top-1/3 -right-40 w-[500px] h-[500px] bg-violet-600/10 rounded-full blur-[150px] animate-pulse-subtle" />
      <div className="absolute -bottom-40 left-1/4 w-[450px] h-[450px] bg-orange-accent/8 rounded-full blur-[140px]" />

      {/* Subtle Noise Texture overlay */}
      <div className="absolute inset-0 bg-noise opacity-40" />
    </div>
  );
};
