import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { TechTextEngine } from './tech-text.engine';

const FRAME = 1000 / 60;

describe('TechTextEngine intro', () => {
  let now: number;
  let frames: FrameRequestCallback[];
  let report: (...visible: boolean[]) => void;
  let scrambled: string[];
  let engine: TechTextEngine;

  /** Runs the animation and returns the letters the last frame scrambled. */
  const play = (seconds: number): string[] => {
    for (let i = 0; i < seconds * 60; i++) {
      now += FRAME;
      const due = frames;
      frames = [];
      if (due.length) scrambled = [];
      due.forEach((frame) => frame(now));
    }
    return scrambled;
  };

  beforeEach(() => {
    now = 0;
    frames = [];
    scrambled = [];
    vi.spyOn(performance, 'now').mockImplementation(() => now);
    vi.stubGlobal('requestAnimationFrame', (frame: FrameRequestCallback) => frames.push(frame));
    vi.stubGlobal('cancelAnimationFrame', () => (frames = []));
    vi.stubGlobal('ResizeObserver', class {
      observe() {}
      disconnect() {}
    });
    vi.stubGlobal('IntersectionObserver', class {
      constructor(callback: IntersectionObserverCallback) {
        report = (...visible) =>
          callback(
            visible.map((isIntersecting) => ({ isIntersecting }) as IntersectionObserverEntry),
            this as unknown as IntersectionObserver,
          );
      }
      observe() {}
      disconnect() {}
    });

    const container = document.createElement('div');
    Object.defineProperties(container, { clientWidth: { value: 900 }, clientHeight: { value: 160 } });
    const canvas = document.createElement('canvas');
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(function (this: HTMLCanvasElement) {
      const isName = this === canvas;
      return new Proxy({} as Record<string, unknown>, {
        get: (target, key: string) => {
          if (key === 'measureText') {
            return (text: string) => ({
              width: text.length * 40,
              actualBoundingBoxLeft: 0,
              actualBoundingBoxRight: text.length * 40,
              actualBoundingBoxAscent: 60,
              actualBoundingBoxDescent: 0,
            });
          }
          if (key === 'createRadialGradient') return () => ({ addColorStop() {} });
          if (key === 'fillText') {
            return (text: string) => {
              // Finished letters are drawn as pictures, so single characters here are scrambled ones.
              if (isName && text.length === 1) scrambled.push(text);
            };
          }
          return target[key] ?? (() => undefined);
        },
        set: (target, key: string, value) => {
          target[key] = value;
          return true;
        },
      }) as unknown as CanvasRenderingContext2D;
    } as unknown as HTMLCanvasElement['getContext']);

    engine = new TechTextEngine(container, canvas, { text: 'AHMAD KOLLAB', intro: 'scramble', introDuration: 2.7 });
  });

  afterEach(() => {
    engine.dispose();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('finishes when the name is visible from the start', () => {
    expect(play(0.5).length).toBeGreaterThan(0);
    report(true);
    expect(play(4)).toEqual([]);
  });

  it('finishes when the name slides into view later', () => {
    play(0.1);
    report(false);
    expect(play(1).length).toBeGreaterThan(0);
    report(true);
    expect(play(4)).toEqual([]);
  });

  it('finishes when a busy page reports leaving and entering at once', () => {
    expect(play(0.1).length).toBeGreaterThan(0);
    report(false, true);
    expect(play(4)).toEqual([]);
  });
});
