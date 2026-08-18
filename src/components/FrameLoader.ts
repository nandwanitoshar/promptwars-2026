import { HeroConfig } from '../config/heroConfig';

export class FrameLoader {
  private config: HeroConfig;
  private frames: (HTMLImageElement | null)[] = [];
  private isLoaded: boolean[] = [];
  private loadPromises: (Promise<HTMLImageElement> | null)[] = [];
  
  private loadedCount = 0;
  private initialReady = false;
  private allReady = false;

  private onInitialReadyCallbacks: (() => void)[] = [];
  private onProgressCallbacks: ((progress: number, loaded: number, total: number) => void)[] = [];
  private onAllLoadedCallbacks: (() => void)[] = [];

  constructor(config: HeroConfig) {
    this.config = config;
    this.frames = new Array(config.totalFrames).fill(null);
    this.isLoaded = new Array(config.totalFrames).fill(false);
    this.loadPromises = new Array(config.totalFrames).fill(null);
  }

  /**
   * Start loading process: first initial burst, then background progressive streaming.
   */
  public start(): void {
    this.preloadInitialBurst();
  }

  /**
   * Fast-start: preloads the first frame immediately, then the initial burst.
   */
  private async preloadInitialBurst(): Promise<void> {
    const burstCount = Math.min(this.config.initialPreloadCount, this.config.totalFrames);
    
    // Load frame 0 with highest priority
    try {
      await this.loadFrame(0);
      this.initialReady = true;
      this.triggerInitialReady();
    } catch (err) {
      console.warn('Frame 0 load error, continuing burst:', err);
      this.initialReady = true;
      this.triggerInitialReady();
    }

    // Load remaining initial burst frames
    const initialPromises: Promise<HTMLImageElement>[] = [];
    for (let i = 1; i < burstCount; i++) {
      initialPromises.push(this.loadFrame(i));
    }

    Promise.allSettled(initialPromises).then(() => {
      // Start background stream for the rest of the sequence
      this.streamRemainingFrames();
    });
  }

  /**
   * Asynchronously loads a single frame with caching and decode.
   */
  public loadFrame(index: number): Promise<HTMLImageElement> {
    if (index < 0 || index >= this.config.totalFrames) {
      return Promise.reject(new Error(`Invalid frame index ${index}`));
    }

    if (this.loadPromises[index]) {
      return this.loadPromises[index]!;
    }

    const promise = new Promise<HTMLImageElement>((resolve, reject) => {
      const img = new Image();
      const frameNum = this.config.startIndex + index;
      const url = this.config.getFrameUrl(frameNum);
      let handled = false;

      const handleSuccess = async () => {
        if (handled) return;
        handled = true;

        try {
          if ('decode' in img) {
            await img.decode().catch(() => {});
          }
        } catch {
          // ignore decode errors
        }

        this.frames[index] = img;
        this.isLoaded[index] = true;
        this.loadedCount++;

        const progress = this.loadedCount / this.config.totalFrames;
        this.triggerProgress(progress, this.loadedCount, this.config.totalFrames);

        if (!this.initialReady && index === 0) {
          this.initialReady = true;
          this.triggerInitialReady();
        }

        if (this.loadedCount >= this.config.totalFrames && !this.allReady) {
          this.allReady = true;
          this.triggerAllLoaded();
        }

        resolve(img);
      };

      img.onload = () => handleSuccess();
      img.onerror = (e) => {
        if (handled) return;
        handled = true;
        console.error(`Failed to load frame ${frameNum} from ${url}`, e);
        reject(e);
      };

      // Set source after event listeners
      img.src = url;

      // Handle already-cached images
      if (img.complete && img.naturalWidth > 0) {
        handleSuccess();
      }
    });

    this.loadPromises[index] = promise;
    return promise;
  }

  /**
   * Background loader using a controlled concurrency queue.
   */
  private async streamRemainingFrames(): Promise<void> {
    const queue: number[] = [];
    for (let i = 0; i < this.config.totalFrames; i++) {
      if (!this.isLoaded[i] && !this.loadPromises[i]) {
        queue.push(i);
      }
    }

    let activeWorkers = 0;
    const maxWorkers = Math.max(1, this.config.concurrency);

    const next = () => {
      if (queue.length === 0) return;
      while (activeWorkers < maxWorkers && queue.length > 0) {
        const frameIndex = queue.shift()!;
        activeWorkers++;
        this.loadFrame(frameIndex)
          .catch(() => {})
          .finally(() => {
            activeWorkers--;
            next();
          });
      }
    };

    next();
  }

  /**
   * Get a frame image by 0-based index.
   * If the requested frame is not yet ready, falls back to the closest loaded frame
   * to guarantee seamless rendering with zero white flashes or blank frames.
   */
  public getFrame(index: number): HTMLImageElement | null {
    if (this.isLoaded[index] && this.frames[index]) {
      return this.frames[index];
    }

    // Search backwards for the nearest loaded frame
    for (let i = index - 1; i >= 0; i--) {
      if (this.isLoaded[i] && this.frames[i]) {
        return this.frames[i];
      }
    }

    // Search forward if no prior frame exists
    for (let i = index + 1; i < this.config.totalFrames; i++) {
      if (this.isLoaded[i] && this.frames[i]) {
        return this.frames[i];
      }
    }

    return this.frames[0] || null;
  }

  public isFrameReady(index: number): boolean {
    return this.isLoaded[index] === true;
  }

  public getProgress(): number {
    return this.loadedCount / this.config.totalFrames;
  }

  public onInitialReady(cb: () => void): void {
    if (this.initialReady) {
      cb();
    }
    this.onInitialReadyCallbacks.push(cb);
  }

  public onProgress(cb: (progress: number, loaded: number, total: number) => void): void {
    this.onProgressCallbacks.push(cb);
  }

  public onAllLoaded(cb: () => void): void {
    if (this.allReady) {
      cb();
    }
    this.onAllLoadedCallbacks.push(cb);
  }

  private triggerInitialReady(): void {
    this.onInitialReadyCallbacks.forEach((cb) => cb());
  }

  private triggerProgress(progress: number, loaded: number, total: number): void {
    this.onProgressCallbacks.forEach((cb) => cb(progress, loaded, total));
  }

  private triggerAllLoaded(): void {
    this.onAllLoadedCallbacks.forEach((cb) => cb());
  }

  public destroy(): void {
    this.frames = [];
    this.isLoaded = [];
    this.loadPromises = [];
    this.onInitialReadyCallbacks = [];
    this.onProgressCallbacks = [];
    this.onAllLoadedCallbacks = [];
  }
}
