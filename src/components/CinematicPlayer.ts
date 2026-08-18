import { HeroConfig } from '../config/heroConfig';
import { FrameLoader } from './FrameLoader';

export class CinematicPlayer {
  private container: HTMLElement;
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private config: HeroConfig;
  private loader: FrameLoader;

  private currentFrame = 0;
  private isPlaying = false;
  private animationFrameId: number | null = null;
  private lastFrameTimestamp = 0;
  private prefersReducedMotion = false;
  private resizeObserver: ResizeObserver | null = null;

  // Frame transition callbacks
  private onFrameChangeCallbacks: ((frameIndex: number, totalFrames: number) => void)[] = [];

  constructor(container: HTMLElement, config: HeroConfig, loader: FrameLoader) {
    this.container = container;
    this.config = config;
    this.loader = loader;

    // Create Canvas Element
    this.canvas = document.createElement('canvas');
    this.canvas.className = 'cinematic-canvas';
    this.canvas.setAttribute('aria-hidden', 'true');
    this.canvas.style.position = 'absolute';
    this.canvas.style.top = '0';
    this.canvas.style.left = '0';
    this.canvas.style.width = '100%';
    this.canvas.style.height = '100%';
    this.canvas.style.display = 'block';
    this.canvas.style.zIndex = '1';
    this.canvas.style.pointerEvents = 'none';

    this.container.appendChild(this.canvas);

    const context = this.canvas.getContext('2d');
    if (!context) {
      throw new Error('Failed to get 2D context from canvas');
    }
    this.ctx = context;

    this.init();
  }

  private init(): void {
    // Check user preference for reduced motion
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    this.prefersReducedMotion = motionQuery.matches;
    motionQuery.addEventListener('change', (e) => {
      this.prefersReducedMotion = e.matches;
      if (this.prefersReducedMotion) {
        this.pause();
        this.renderFrame(0);
      } else if (this.config.autoplay) {
        this.play();
      }
    });

    // Initial resize setup
    this.handleResize();

    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver(() => this.handleResize());
      this.resizeObserver.observe(this.container);
    }
    window.addEventListener('resize', this.onWindowResize);

    // Handle tab visibility to save resources
    document.addEventListener('visibilitychange', this.onVisibilityChange);

    // Start playing as soon as initial frame is ready
    this.loader.onInitialReady(() => {
      this.renderFrame(this.currentFrame);
      if (this.config.autoplay && !this.prefersReducedMotion) {
        this.play();
      }
    });

    // Also trigger render & play immediately
    if (this.config.autoplay && !this.prefersReducedMotion) {
      this.play();
    }
  }

  private onWindowResize = (): void => {
    this.handleResize();
  };

  private onVisibilityChange = (): void => {
    if (document.hidden) {
      this.pause();
    } else {
      if (this.config.autoplay && !this.prefersReducedMotion) {
        this.lastFrameTimestamp = performance.now();
        this.play();
      }
    }
  };

  /**
   * Resizes the canvas to match container with devicePixelRatio scaling
   */
  public handleResize(): void {
    const width = this.container.clientWidth || window.innerWidth || document.documentElement.clientWidth || 1920;
    const height = this.container.clientHeight || window.innerHeight || document.documentElement.clientHeight || 1080;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    this.canvas.width = Math.max(1, Math.round(width * dpr));
    this.canvas.height = Math.max(1, Math.round(height * dpr));

    this.renderCurrentFrame();
  }

  /**
   * Starts or resumes frame playback
   */
  public play(): void {
    if (this.isPlaying || this.prefersReducedMotion) return;
    this.isPlaying = true;
    this.lastFrameTimestamp = performance.now();
    this.loop();
  }

  /**
   * Pauses frame playback
   */
  public pause(): void {
    this.isPlaying = false;
    if (this.animationFrameId !== null) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }
  }

  /**
   * Set target playback FPS dynamically
   */
  public setFPS(fps: number): void {
    if (fps > 0) {
      this.config.fps = fps;
    }
  }

  /**
   * Main requestAnimationFrame continuous playback loop with precise delta-time
   */
  private loop = (): void => {
    if (!this.isPlaying) return;

    const now = performance.now();
    const elapsed = now - this.lastFrameTimestamp;
    const frameInterval = 1000 / this.config.fps;

    if (elapsed >= frameInterval) {
      const framesToAdvance = Math.floor(elapsed / frameInterval);
      this.lastFrameTimestamp = now - (elapsed % frameInterval);

      if (this.config.loop) {
        this.currentFrame = (this.currentFrame + framesToAdvance) % this.config.totalFrames;
      } else {
        this.currentFrame = Math.min(this.currentFrame + framesToAdvance, this.config.totalFrames - 1);
        if (this.currentFrame >= this.config.totalFrames - 1) {
          this.pause();
        }
      }

      this.renderFrame(this.currentFrame);
      this.triggerFrameChange(this.currentFrame, this.config.totalFrames);
    }

    this.animationFrameId = requestAnimationFrame(this.loop);
  };

  /**
   * Renders the specified frame index onto the canvas with object-fit: cover
   */
  public renderFrame(index: number): void {
    const img = this.loader.getFrame(index);
    if (!img) return;

    if (this.canvas.width <= 1 || this.canvas.height <= 1) {
      this.handleResize();
    }

    const canvasWidth = this.canvas.width;
    const canvasHeight = this.canvas.height;

    if (canvasWidth === 0 || canvasHeight === 0) return;

    const imgWidth = img.naturalWidth || 1920;
    const imgHeight = img.naturalHeight || 1080;
    const imgAspect = imgWidth / imgHeight;
    const canvasAspect = canvasWidth / canvasHeight;

    let drawWidth: number;
    let drawHeight: number;
    let offsetX = 0;
    let offsetY = 0;

    // object-fit: cover calculation
    if (canvasAspect > imgAspect) {
      drawWidth = canvasWidth;
      drawHeight = canvasWidth / imgAspect;
      offsetX = 0;
      offsetY = (canvasHeight - drawHeight) / 2;
    } else {
      drawHeight = canvasHeight;
      drawWidth = canvasHeight * imgAspect;
      offsetX = (canvasWidth - drawWidth) / 2;
      offsetY = 0;
    }

    this.ctx.imageSmoothingEnabled = true;
    this.ctx.imageSmoothingQuality = 'high';

    // Clear and draw frame onto canvas
    this.ctx.clearRect(0, 0, canvasWidth, canvasHeight);
    this.ctx.drawImage(img, offsetX, offsetY, drawWidth, drawHeight);
  }

  public renderCurrentFrame(): void {
    this.renderFrame(this.currentFrame);
  }

  public getCurrentFrame(): number {
    return this.currentFrame;
  }

  public onFrameChange(cb: (frameIndex: number, totalFrames: number) => void): void {
    this.onFrameChangeCallbacks.push(cb);
  }

  private triggerFrameChange(frameIndex: number, totalFrames: number): void {
    this.onFrameChangeCallbacks.forEach((cb) => cb(frameIndex, totalFrames));
  }

  public destroy(): void {
    this.pause();
    window.removeEventListener('resize', this.onWindowResize);
    document.removeEventListener('visibilitychange', this.onVisibilityChange);
    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
    }
    if (this.canvas && this.canvas.parentElement) {
      this.canvas.parentElement.removeChild(this.canvas);
    }
    this.onFrameChangeCallbacks = [];
  }
}
