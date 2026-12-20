let sharedContext: AudioContext | null = null;

const audioContext = (): AudioContext | null => {
  try {
    sharedContext ??= new AudioContext();
    if (sharedContext.state === 'suspended') void sharedContext.resume();
    return sharedContext;
  } catch {
    return null;
  }
};

export const primeAudio = (): void => {
  audioContext();
};

export const playTearSound = (): void => {
  const context = audioContext();
  if (!context) return;
  const duration = 0.45;
  const buffer = context.createBuffer(
    1,
    context.sampleRate * duration,
    context.sampleRate
  );
  const data = buffer.getChannelData(0);
  for (let index = 0; index < data.length; index += 1) {
    const progress = index / data.length;
    data[index] =
      (Math.random() * 2 - 1) *
      (1 - progress) ** 1.5 *
      (progress < 0.08 ? progress / 0.08 : 1);
  }
  const source = context.createBufferSource();
  source.buffer = buffer;
  const filter = context.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(2400, context.currentTime);
  filter.frequency.exponentialRampToValueAtTime(
    500,
    context.currentTime + duration
  );
  filter.Q.value = 0.9;
  const gain = context.createGain();
  gain.gain.setValueAtTime(0.4, context.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + duration);
  source.connect(filter).connect(gain).connect(context.destination);
  source.start();
};

export const playChime = (): void => {
  const context = audioContext();
  if (!context) return;
  const now = context.currentTime;
  for (const [frequency, volume, delay] of [
    [880, 0.18, 0],
    [1320, 0.08, 0.02],
  ] as const) {
    const oscillator = context.createOscillator();
    oscillator.type = 'sine';
    oscillator.frequency.value = frequency;
    const gain = context.createGain();
    gain.gain.setValueAtTime(0, now + delay);
    gain.gain.linearRampToValueAtTime(volume, now + delay + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + delay + 1.6);
    oscillator.connect(gain).connect(context.destination);
    oscillator.start(now + delay);
    oscillator.stop(now + delay + 1.7);
  }
};
