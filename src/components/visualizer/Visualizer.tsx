import { useEffect, useRef } from 'react';
import { VisualizerType } from '../../types/audio';
import { usePlayerStore } from '../../stores/playerStore';
import { getAudioEngine } from '../../hooks/useAudioEngine';

interface VisualizerProps {
  type: VisualizerType;
  className?: string;
}

export function Visualizer({ type, className = '' }: VisualizerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number>();
  const particlesRef = useRef<Particle[]>([]);

  const isPlaying = usePlayerStore((state) => state.isPlaying);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resizeCanvas = () => {
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width * window.devicePixelRatio;
      canvas.height = rect.height * window.devicePixelRatio;
      ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    const draw = () => {
      const engine = getAudioEngine();
      const rect = canvas.getBoundingClientRect();
      const width = rect.width;
      const height = rect.height;

      ctx.clearRect(0, 0, width, height);

      if (engine && isPlaying) {
        switch (type) {
          case 'bar':
            drawBarVisualizer(ctx, engine, width, height);
            break;
          case 'wave':
            drawWaveVisualizer(ctx, engine, width, height);
            break;
          case 'ring':
            drawRingVisualizer(ctx, engine, width, height);
            break;
          case 'particle':
            drawParticleVisualizer(ctx, engine, width, height, particlesRef.current);
            break;
        }
      } else {
        drawIdleVisualizer(ctx, width, height, type);
      }

      animationRef.current = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [type, isPlaying]);

  return (
    <canvas
      ref={canvasRef}
      className={`w-full h-full ${className}`}
    />
  );
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  hue: number;
}

function drawBarVisualizer(ctx: CanvasRenderingContext2D, engine: any, width: number, height: number) {
  const dataArray = engine.getFrequencyData();
  const barCount = 64;
  const barWidth = width / barCount - 2;
  const step = Math.floor(dataArray.length / barCount);

  for (let i = 0; i < barCount; i++) {
    const dataIndex = i * step;
    const value = dataArray[dataIndex] / 255;
    const barHeight = value * height * 0.8;

    const gradient = ctx.createLinearGradient(0, height - barHeight, 0, height);
    gradient.addColorStop(0, '#8b5cf6');
    gradient.addColorStop(0.5, '#ec4899');
    gradient.addColorStop(1, '#f97316');

    ctx.fillStyle = gradient;
    ctx.shadowColor = '#8b5cf6';
    ctx.shadowBlur = 10;

    const x = i * (barWidth + 2);
    const y = height - barHeight;

    ctx.beginPath();
    ctx.roundRect(x, y, barWidth, barHeight, 2);
    ctx.fill();
  }

  ctx.shadowBlur = 0;
}

function drawWaveVisualizer(ctx: CanvasRenderingContext2D, engine: any, width: number, height: number) {
  const dataArray = engine.getTimeDomainData();
  const sliceWidth = width / dataArray.length;

  ctx.lineWidth = 2;
  ctx.strokeStyle = '#8b5cf6';
  ctx.shadowColor = '#8b5cf6';
  ctx.shadowBlur = 15;
  ctx.beginPath();

  for (let i = 0; i < dataArray.length; i++) {
    const v = dataArray[i] / 128.0;
    const y = (v * height) / 2;
    const x = i * sliceWidth;

    if (i === 0) {
      ctx.moveTo(x, y);
    } else {
      ctx.lineTo(x, y);
    }
  }

  ctx.lineTo(width, height / 2);
  ctx.stroke();

  ctx.shadowBlur = 0;

  const gradient = ctx.createLinearGradient(0, 0, 0, height);
  gradient.addColorStop(0, 'rgba(139, 92, 246, 0.3)');
  gradient.addColorStop(1, 'rgba(236, 72, 153, 0.1)');

  ctx.lineTo(width, height / 2);
  ctx.lineTo(0, height / 2);
  ctx.fillStyle = gradient;
  ctx.fill();
}

function drawRingVisualizer(ctx: CanvasRenderingContext2D, engine: any, width: number, height: number) {
  const dataArray = engine.getFrequencyData();
  const centerX = width / 2;
  const centerY = height / 2;
  const radius = Math.min(width, height) * 0.3;
  const barCount = 128;
  const step = Math.floor(dataArray.length / barCount);

  for (let i = 0; i < barCount; i++) {
    const dataIndex = i * step;
    const value = dataArray[dataIndex] / 255;
    const barHeight = value * radius * 0.8;

    const angle = (i / barCount) * Math.PI * 2 - Math.PI / 2;

    const innerX = centerX + Math.cos(angle) * radius;
    const innerY = centerY + Math.sin(angle) * radius;
    const outerX = centerX + Math.cos(angle) * (radius + barHeight);
    const outerY = centerY + Math.sin(angle) * (radius + barHeight);

    const gradient = ctx.createLinearGradient(innerX, innerY, outerX, outerY);
    gradient.addColorStop(0, '#8b5cf6');
    gradient.addColorStop(1, '#ec4899');

    ctx.strokeStyle = gradient;
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.shadowColor = '#8b5cf6';
    ctx.shadowBlur = 8;

    ctx.beginPath();
    ctx.moveTo(innerX, innerY);
    ctx.lineTo(outerX, outerY);
    ctx.stroke();
  }

  ctx.shadowBlur = 0;

  ctx.beginPath();
  ctx.arc(centerX, centerY, radius * 0.7, 0, Math.PI * 2);
  const centerGradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, radius * 0.7);
  centerGradient.addColorStop(0, 'rgba(139, 92, 246, 0.3)');
  centerGradient.addColorStop(1, 'rgba(236, 72, 153, 0.1)');
  ctx.fillStyle = centerGradient;
  ctx.fill();
}

function drawParticleVisualizer(ctx: CanvasRenderingContext2D, engine: any, width: number, height: number, particles: Particle[]) {
  const dataArray = engine.getFrequencyData();
  const bassValue = dataArray.slice(0, 10).reduce((a: number, b: number) => a + b, 0) / 10 / 255;
  const midValue = dataArray.slice(20, 40).reduce((a: number, b: number) => a + b, 0) / 20 / 255;

  const centerX = width / 2;
  const centerY = height / 2;

  const pulseRadius = 50 + bassValue * 100;
  const gradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, pulseRadius);
  gradient.addColorStop(0, 'rgba(139, 92, 246, 0.6)');
  gradient.addColorStop(0.5, 'rgba(236, 72, 153, 0.3)');
  gradient.addColorStop(1, 'rgba(249, 115, 22, 0)');

  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(centerX, centerY, pulseRadius, 0, Math.PI * 2);
  ctx.fill();

  if (particles.length < 200 && Math.random() < 0.5) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 0.5 + bassValue * 3;
    particles.push({
      x: centerX + Math.cos(angle) * pulseRadius * 0.5,
      y: centerY + Math.sin(angle) * pulseRadius * 0.5,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 1,
      maxLife: 60 + Math.random() * 60,
      size: 2 + midValue * 4,
      hue: 260 + Math.random() * 60,
    });
  }

  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];

    p.x += p.vx;
    p.y += p.vy;
    p.life -= 1 / p.maxLife;

    if (p.life <= 0) {
      particles.splice(i, 1);
      continue;
    }

    const alpha = p.life;
    ctx.fillStyle = `hsla(${p.hue}, 100%, 70%, ${alpha})`;
    ctx.shadowColor = `hsla(${p.hue}, 100%, 70%, ${alpha})`;
    ctx.shadowBlur = 10;

    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.shadowBlur = 0;
}

function drawIdleVisualizer(ctx: CanvasRenderingContext2D, width: number, height: number, type: VisualizerType) {
  const centerX = width / 2;
  const centerY = height / 2;
  const time = Date.now() / 1000;

  if (type === 'bar') {
    const barCount = 64;
    const barWidth = width / barCount - 2;

    for (let i = 0; i < barCount; i++) {
      const waveHeight = Math.sin(time * 2 + i * 0.2) * 10 + 10;
      const barHeight = Math.abs(waveHeight);

      ctx.fillStyle = 'rgba(139, 92, 246, 0.3)';
      const x = i * (barWidth + 2);
      const y = height / 2 - barHeight / 2;

      ctx.beginPath();
      ctx.roundRect(x, y, barWidth, barHeight, 2);
      ctx.fill();
    }
  } else if (type === 'wave') {
    ctx.lineWidth = 2;
    ctx.strokeStyle = 'rgba(139, 92, 246, 0.3)';
    ctx.beginPath();

    for (let x = 0; x < width; x += 2) {
      const y = height / 2 + Math.sin(x * 0.02 + time) * 10;
      if (x === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    }
    ctx.stroke();
  } else if (type === 'ring') {
    const radius = Math.min(width, height) * 0.25;

    ctx.strokeStyle = 'rgba(139, 92, 246, 0.3)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
    ctx.stroke();

    for (let i = 0; i < 32; i++) {
      const angle = (i / 32) * Math.PI * 2 - Math.PI / 2 + time * 0.5;
      const barHeight = 10 + Math.sin(time * 3 + i) * 5;

      const innerX = centerX + Math.cos(angle) * radius;
      const innerY = centerY + Math.sin(angle) * radius;
      const outerX = centerX + Math.cos(angle) * (radius + barHeight);
      const outerY = centerY + Math.sin(angle) * (radius + barHeight);

      ctx.strokeStyle = 'rgba(139, 92, 246, 0.4)';
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(innerX, innerY);
      ctx.lineTo(outerX, outerY);
      ctx.stroke();
    }
  } else if (type === 'particle') {
    const radius = 40 + Math.sin(time * 2) * 5;
    const gradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, radius);
    gradient.addColorStop(0, 'rgba(139, 92, 246, 0.3)');
    gradient.addColorStop(1, 'rgba(139, 92, 246, 0)');
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
    ctx.fill();
  }
}
