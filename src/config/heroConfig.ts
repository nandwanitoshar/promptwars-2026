/**
 * Hero Cinematic JPG Frame Animation Configuration
 * Single source of truth for frame count, FPS, and playback parameters.
 */
export interface HeroConfig {
  /** Target playback frames per second (e.g. 24, 30, 60) */
  fps: number;
  /** Total number of frames in the sequence */
  totalFrames: number;
  /** Frame numbering start index (1 for frame-0001) */
  startIndex: number;
  /** Function to resolve the URL for a given 1-based frame index */
  getFrameUrl: (index: number) => string;
  /** Number of initial frames required before starting playback */
  initialPreloadCount: number;
  /** Max concurrent background image downloads */
  concurrency: number;
  /** Native video/image aspect ratio (1920 / 1080) */
  aspectRatio: number;
  /** Autoplay without user interaction */
  autoplay: boolean;
  /** Continuous seamless loop */
  loop: boolean;
}

export const HERO_CONFIG: HeroConfig = {
  // === PLAYBACK SPEED CONFIGURATION (Change speed here) ===
  fps: 30,

  // === FRAME SEQUENCE DEFINITION ===
  totalFrames: 710,
  startIndex: 1,
  getFrameUrl: (index: number) => `/frames/frame-${String(index).padStart(4, '0')}.jpg`,

  // === PRELOADING & PERFORMANCE TUNING ===
  initialPreloadCount: 30, // Preload ~1 second of video before starting playback
  concurrency: 6, // Parallel network streaming slots
  aspectRatio: 1920 / 1080, // 16:9 HD standard

  autoplay: true,
  loop: true,
};
