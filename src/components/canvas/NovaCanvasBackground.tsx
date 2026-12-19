import React, { useEffect, useRef } from 'react';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  pulseSpeed: number;
  pulsePhase: number;
  color: string;
  glowColor: string;
  type: 'cell' | 'molecule' | 'stardust';
  connections: number[];
}

interface NovaShockwave {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  color: string;
}

export const NovaCanvasBackground: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
      initParticles();
    };

    window.addEventListener('resize', handleResize);

    // Mouse and touch interaction coordinates
    const pointer = {
      x: -1000,
      y: -1000,
      radius: 180,
      isDown: false,
    };

    const handlePointerMove = (e: MouseEvent | TouchEvent) => {
      if ('touches' in e && e.touches.length > 0) {
        pointer.x = e.touches[0].clientX;
        pointer.y = e.touches[0].clientY;
      } else if ('clientX' in e) {
        pointer.x = e.clientX;
        pointer.y = e.clientY;
      }
    };

    const shockwaves: NovaShockwave[] = [];

    const triggerShockwave = (x: number, y: number) => {
      const colors = ['#00f5d4', '#d946ef', '#a855f7', '#38bdf8'];
      const chosenColor = colors[Math.floor(Math.random() * colors.length)];
      shockwaves.push({
        x,
        y,
        radius: 10,
        maxRadius: 220,
        alpha: 0.9,
        color: chosenColor,
      });
      if (shockwaves.length > 8) shockwaves.shift();
    };

    const handlePointerDown = (e: MouseEvent | TouchEvent) => {
      pointer.isDown = true;
      handlePointerMove(e);
      triggerShockwave(pointer.x, pointer.y);
    };

    const handlePointerUp = () => {
      pointer.isDown = false;
    };

    window.addEventListener('mousemove', handlePointerMove);
    window.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('mouseup', handlePointerUp);
    window.addEventListener('touchmove', handlePointerMove, { passive: true });
    window.addEventListener('touchstart', handlePointerDown, { passive: true });
    window.addEventListener('touchend', handlePointerUp);

    // Color palette for cells and molecules
    const cellColors = [
      { core: '#00f5d4', glow: 'rgba(0, 245, 212, 0.45)' }, // Cyber cyan
      { core: '#d946ef', glow: 'rgba(217, 70, 239, 0.45)' }, // Nova magenta
      { core: '#818cf8', glow: 'rgba(129, 140, 248, 0.45)' }, // Stellar violet
      { core: '#38bdf8', glow: 'rgba(56, 189, 248, 0.45)' }, // Azure blue
      { core: '#34d399', glow: 'rgba(52, 211, 153, 0.45)' }, // Phosphor emerald
    ];

    let particles: Particle[] = [];

    const initParticles = () => {
      particles = [];
      const count = Math.min(Math.floor((width * height) / 16000), 85);

      for (let i = 0; i < count; i++) {
        const colorSet = cellColors[Math.floor(Math.random() * cellColors.length)];
        const isCell = Math.random() > 0.4;
        const isStardust = !isCell && Math.random() > 0.5;

        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.45,
          vy: (Math.random() - 0.5) * 0.45,
          radius: isCell ? 3.5 + Math.random() * 3.5 : isStardust ? 1.2 : 2.2,
          pulseSpeed: 0.02 + Math.random() * 0.03,
          pulsePhase: Math.random() * Math.PI * 2,
          color: colorSet.core,
          glowColor: colorSet.glow,
          type: isCell ? 'cell' : isStardust ? 'stardust' : 'molecule',
          connections: [],
        });
      }
    };

    initParticles();

    // Render loop
    let lastTime = performance.now();

    const render = (currentTime: number) => {
      const dt = (currentTime - lastTime) / 1000;
      lastTime = currentTime;

      // Base background: Deep cosmic void with subtle dark nebula gradients
      ctx.fillStyle = '#05070f';
      ctx.fillRect(0, 0, width, height);

      // Radial subtle nebula glow in background center and corners
      const bgGrad = ctx.createRadialGradient(
        width * 0.5,
        height * 0.4,
        50,
        width * 0.5,
        height * 0.5,
        Math.max(width, height) * 0.85
      );
      bgGrad.addColorStop(0, 'rgba(16, 22, 45, 0.7)');
      bgGrad.addColorStop(0.5, 'rgba(10, 13, 26, 0.9)');
      bgGrad.addColorStop(1, '#05070f');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      // Render expanding nova shockwaves
      for (let i = shockwaves.length - 1; i >= 0; i--) {
        const sw = shockwaves[i];
        sw.radius += 180 * dt;
        sw.alpha -= 1.1 * dt;

        if (sw.alpha <= 0 || sw.radius >= sw.maxRadius) {
          shockwaves.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.beginPath();
        ctx.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2);
        ctx.strokeStyle = sw.color;
        ctx.lineWidth = 2.5;
        ctx.globalAlpha = Math.max(0, sw.alpha);
        ctx.shadowColor = sw.color;
        ctx.shadowBlur = 15;
        ctx.stroke();
        ctx.restore();
      }

      // Update particle positions and interactions
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.pulsePhase += p.pulseSpeed;

        // Position update
        p.x += p.vx;
        p.y += p.vy;

        // Bounce gently at screen edges
        if (p.x < 0) {
          p.x = 0;
          p.vx *= -1;
        } else if (p.x > width) {
          p.x = width;
          p.vx *= -1;
        }
        if (p.y < 0) {
          p.y = 0;
          p.vy *= -1;
        } else if (p.y > height) {
          p.y = height;
          p.vy *= -1;
        }

        // Mouse deflection & attraction
        const dx = pointer.x - p.x;
        const dy = pointer.y - p.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist > 0.001 && dist < pointer.radius) {
          const force = (1 - dist / pointer.radius) * 1.8;
          p.x -= (dx / dist) * force;
          p.y -= (dy / dist) * force;
        }
      }

      // Draw molecular bonds (covalent links between proximate nodes)
      const maxDistance = 140;
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const p1 = particles[i];
          const p2 = particles[j];

          const dx = p1.x - p2.x;
          const dy = p1.y - p2.y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < maxDistance) {
            const bondAlpha = (1 - dist / maxDistance) * 0.28;
            ctx.save();
            ctx.beginPath();
            ctx.moveTo(p1.x, p1.y);
            ctx.lineTo(p2.x, p2.y);

            // Glowing molecular bond
            const lineGrad = ctx.createLinearGradient(p1.x, p1.y, p2.x, p2.y);
            lineGrad.addColorStop(0, p1.color);
            lineGrad.addColorStop(1, p2.color);

            ctx.strokeStyle = lineGrad;
            ctx.globalAlpha = bondAlpha;
            ctx.lineWidth = 1;
            ctx.stroke();
            ctx.restore();
          }
        }
      }

      // Draw cellular nodes and molecules
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const pulse = 1 + Math.sin(p.pulsePhase) * 0.22;
        const currentRadius = p.radius * pulse;

        ctx.save();

        if (p.type === 'cell') {
          // Cellular membrane (outer halo)
          ctx.beginPath();
          ctx.arc(p.x, p.y, currentRadius * 2.2, 0, Math.PI * 2);
          ctx.fillStyle = p.glowColor;
          ctx.globalAlpha = 0.25;
          ctx.fill();

          // Cell wall border with subtle glow
          ctx.beginPath();
          ctx.arc(p.x, p.y, currentRadius * 1.5, 0, Math.PI * 2);
          ctx.strokeStyle = p.color;
          ctx.lineWidth = 0.8;
          ctx.globalAlpha = 0.45;
          ctx.stroke();

          // Cell nucleus (dense bright center)
          ctx.beginPath();
          ctx.arc(p.x, p.y, currentRadius, 0, Math.PI * 2);
          ctx.fillStyle = p.color;
          ctx.globalAlpha = 0.9;
          ctx.shadowColor = p.color;
          ctx.shadowBlur = 10;
          ctx.fill();
        } else if (p.type === 'molecule') {
          // Molecule atom
          ctx.beginPath();
          ctx.arc(p.x, p.y, currentRadius, 0, Math.PI * 2);
          ctx.fillStyle = p.color;
          ctx.globalAlpha = 0.75;
          ctx.shadowColor = p.color;
          ctx.shadowBlur = 8;
          ctx.fill();
        } else {
          // Stardust twinkling point
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
          ctx.fillStyle = '#ffffff';
          ctx.globalAlpha = 0.4 + Math.sin(p.pulsePhase) * 0.3;
          ctx.fill();
        }

        ctx.restore();
      }

      animationFrameId = requestAnimationFrame(render);
    };

    animationFrameId = requestAnimationFrame(render);

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handlePointerMove);
      window.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('mouseup', handlePointerUp);
      window.removeEventListener('touchmove', handlePointerMove);
      window.removeEventListener('touchstart', handlePointerDown);
      window.removeEventListener('touchend', handlePointerUp);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-0"
    />
  );
};
