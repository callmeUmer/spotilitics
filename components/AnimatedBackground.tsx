'use client';

import { useEffect, useRef } from 'react';

export default function AnimatedBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const bars: { x: number; height: number; speed: number; maxHeight: number }[] = [];
    const barCount = 50;
    const barWidth = canvas.width / barCount;

    // Initialize bars
    for (let i = 0; i < barCount; i++) {
      bars.push({
        x: i * barWidth,
        height: Math.random() * 200,
        speed: 0.5 + Math.random() * 1.5,
        maxHeight: 100 + Math.random() * 200,
      });
    }

    let animationFrame: number;

    function animate() {
      if (!ctx || !canvas) return;

      ctx.fillStyle = '#121212';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      bars.forEach((bar, index) => {
        // Create gradient for each bar
        const gradient = ctx.createLinearGradient(0, canvas.height, 0, canvas.height - bar.height);

        // Alternate colors for visual variety
        if (index % 3 === 0) {
          gradient.addColorStop(0, 'rgba(29, 185, 84, 0.1)');
          gradient.addColorStop(1, 'rgba(29, 185, 84, 0.5)');
        } else if (index % 3 === 1) {
          gradient.addColorStop(0, 'rgba(138, 43, 226, 0.1)');
          gradient.addColorStop(1, 'rgba(138, 43, 226, 0.5)');
        } else {
          gradient.addColorStop(0, 'rgba(30, 215, 96, 0.1)');
          gradient.addColorStop(1, 'rgba(30, 215, 96, 0.5)');
        }

        ctx.fillStyle = gradient;
        ctx.fillRect(bar.x, canvas.height - bar.height, barWidth - 2, bar.height);

        // Animate bar height
        bar.height = Math.abs(Math.sin(Date.now() * 0.001 * bar.speed) * bar.maxHeight);
      });

      animationFrame = requestAnimationFrame(animate);
    }

    animate();

    const handleResize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animationFrame);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 -z-10"
      style={{ opacity: 0.3 }}
    />
  );
}
