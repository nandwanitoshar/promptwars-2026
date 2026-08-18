/**
 * HERO ANIMATION CONFIGURATION
 * 
 * Central configuration object for the continuous cinematic JPG frame player.
 * Easily adjust FPS, frame counts, paths, and caching parameters from here.
 */
export interface HeroConfig {
  /** Directory containing the frame images */
  frameDirectory: string;
  /** Total number of frames in the sequence */
  totalFrames: number;
  /** 1-based start index of the frame filenames */
  startIndex: number;
  /** Playback speed in frames per second */
  fps: number;
  /** Autoplay on page load without user interaction */
  autoplay: boolean;
  /** Seamlessly loop back to frame 1 upon reaching the last frame */
  loop: boolean;
  /** Number of initial frames to burst preload before beginning playback */
  initialPreloadCount: number;
  /** Number of concurrent background network requests */
  concurrency: number;
  /** Function resolving frame index to static asset URL */
  getFrameUrl: (index: number) => string;
}

export const HERO_CONFIG: HeroConfig = {
  frameDirectory: '/frames/',
  totalFrames: 710,
  startIndex: 1,
  fps: 30,
  autoplay: true,
  loop: true,
  initialPreloadCount: 30,
  concurrency: 6,
  getFrameUrl: (index: number): string => {
    const padded = String(index).padStart(4, '0');
    return `/frames/frame-${padded}.jpg`;
  },
};
