import confetti from 'canvas-confetti';

export function firePRConfetti() {
  const duration = 1800;
  const end = Date.now() + duration;

  const frame = () => {
    confetti({
      particleCount: 4,
      angle: 60,
      spread: 60,
      origin: { x: 0, y: 0.7 },
      colors: ['#10b981', '#f59e0b', '#3b82f6', '#ec4899'],
    });
    confetti({
      particleCount: 4,
      angle: 120,
      spread: 60,
      origin: { x: 1, y: 0.7 },
      colors: ['#10b981', '#f59e0b', '#3b82f6', '#ec4899'],
    });
    if (Date.now() < end) {
      requestAnimationFrame(frame);
    }
  };
  frame();
}

export function fireWinConfetti() {
  confetti({
    particleCount: 55,
    spread: 70,
    origin: { y: 0.75 },
    colors: ['#10b981', '#34d399', '#fbbf24'],
  });
}
