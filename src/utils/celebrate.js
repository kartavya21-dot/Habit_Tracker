import confetti from 'canvas-confetti';
import successAudioUrl from '../assets/success.mp3';

let celebrationAudio = null;

export function playSuccessSound() {
  try {
    if (!celebrationAudio) {
      celebrationAudio = new Audio(successAudioUrl);
      celebrationAudio.volume = 0.75;
    }
    celebrationAudio.currentTime = 0;
    celebrationAudio.play().catch(() => {});
  } catch {
    // Ignore audio errors when playback is restricted
  }
}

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
