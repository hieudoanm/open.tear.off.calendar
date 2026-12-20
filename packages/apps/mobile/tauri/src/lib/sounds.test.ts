import { afterEach, describe, expect, it, vi } from 'vitest';

const importSounds = async () => {
  vi.resetModules();
  return import('@/lib/sounds');
};

describe('sound effects without a browser audio stack', () => {
  it('degrades silently when AudioContext is unavailable', async () => {
    const { primeAudio, playTearSound, playChime } = await importSounds();
    expect(() => primeAudio()).not.toThrow();
    expect(() => playTearSound()).not.toThrow();
    expect(() => playChime()).not.toThrow();
  });
});

describe('sound effects with a mocked audio stack', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  const makeNode = () => {
    const node: Record<string, unknown> = {
      start: vi.fn(),
      stop: vi.fn(),
      type: '',
      frequency: {
        value: 0,
        setValueAtTime: vi.fn(),
        exponentialRampToValueAtTime: vi.fn(),
      },
      gain: {
        value: 0,
        setValueAtTime: vi.fn(),
        linearRampToValueAtTime: vi.fn(),
        exponentialRampToValueAtTime: vi.fn(),
      },
      Q: { value: 0 },
    };
    node.connect = vi.fn(() => node);
    return node;
  };

  const mockAudioContext = (state = 'running') => ({
    state,
    sampleRate: 44100,
    currentTime: 0,
    destination: {},
    resume: vi.fn(),
    createBuffer: vi.fn((channels: number, length: number) => ({
      getChannelData: () => new Float32Array(length),
    })),
    createBufferSource: vi.fn(makeNode),
    createBiquadFilter: vi.fn(makeNode),
    createOscillator: vi.fn(makeNode),
    createGain: vi.fn(makeNode),
  });

  const stubAudio = (context: unknown) => {
    vi.stubGlobal(
      'AudioContext',
      vi.fn(function FakeAudioContext() {
        return context;
      })
    );
  };

  it('plays the tear sound through the graph', async () => {
    const context = mockAudioContext();
    stubAudio(context);
    const { playTearSound } = await importSounds();
    expect(() => playTearSound()).not.toThrow();
    expect(context.createBufferSource).toHaveBeenCalled();
    expect(context.createBiquadFilter).toHaveBeenCalled();
  });

  it('plays both chime oscillators', async () => {
    const context = mockAudioContext();
    stubAudio(context);
    const { playChime } = await importSounds();
    expect(() => playChime()).not.toThrow();
    expect(context.createOscillator).toHaveBeenCalledTimes(2);
  });

  it('resumes a suspended context', async () => {
    const context = mockAudioContext('suspended');
    stubAudio(context);
    const { primeAudio } = await importSounds();
    primeAudio();
    expect(context.resume).toHaveBeenCalled();
  });

  it('reuses the shared context across plays', async () => {
    const context = mockAudioContext();
    stubAudio(context);
    const { playChime, primeAudio } = await importSounds();
    primeAudio();
    playChime();
    expect(context.createOscillator).toHaveBeenCalledTimes(2);
  });
});
