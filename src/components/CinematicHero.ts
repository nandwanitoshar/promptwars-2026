import { HERO_CONFIG, HeroConfig } from '../config/heroConfig';
import { FrameLoader } from './FrameLoader';
import { CinematicPlayer } from './CinematicPlayer';
import { createHeroUI } from './HeroUI';

export class CinematicHero {
  private container: HTMLElement;
  private config: HeroConfig;
  private loader: FrameLoader;
  private player: CinematicPlayer;

  constructor(targetElement: HTMLElement, customConfig?: Partial<HeroConfig>) {
    this.container = targetElement;
    this.config = { ...HERO_CONFIG, ...customConfig };

    // Setup hero container structure
    this.container.classList.add('hero-cinematic-container');

    // Initialize Frame Loader
    this.loader = new FrameLoader(this.config);

    // Initialize Canvas Player
    this.player = new CinematicPlayer(this.container, this.config, this.loader);

    // Attach Hero UI Text & Overlays
    const heroUI = createHeroUI();
    this.container.appendChild(heroUI);

    // Smoothly fade out the initial loader once frame 1 is decoded & ready
    this.loader.onInitialReady(() => {
      const loaderEl = this.container.querySelector('.hero-initial-loader');
      if (loaderEl) {
        loaderEl.classList.add('fade-out');
        setTimeout(() => {
          if (loaderEl && loaderEl.parentNode) {
            loaderEl.parentNode.removeChild(loaderEl);
          }
        }, 600);
      }
    });

    // Start loading frame sequence
    this.loader.start();
  }

  public getPlayer(): CinematicPlayer {
    return this.player;
  }

  public getLoader(): FrameLoader {
    return this.loader;
  }

  public destroy(): void {
    this.player.destroy();
    this.loader.destroy();
    this.container.innerHTML = '';
  }
}
