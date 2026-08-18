/**
 * HeroUI creates the HTML typography and CTA overlays
 * that sit seamlessly over the continuous cinematic background animation.
 */
export function createHeroUI(): HTMLElement {
  const overlayContainer = document.createElement('div');
  overlayContainer.className = 'hero-ui-layer';

  overlayContainer.innerHTML = `
    <!-- Minimal Premium Initial Loading State (Fades out when Frame 1 is ready) -->
    <div class="hero-initial-loader" id="hero-loader" aria-hidden="true">
      <div class="loader-pulse"></div>
      <span class="loader-text">AI SYSTEM INITIALIZING</span>
    </div>

    <!-- Main Hero Content -->
    <div class="hero-content-wrapper">
      <div class="hero-content">
        <!-- Eyebrow Badge -->
        <div class="hero-eyebrow" role="status">
          <span class="pulse-indicator">
            <span class="pulse-ring"></span>
            <span class="pulse-dot"></span>
          </span>
          <span class="eyebrow-text">AI THAT UNDERSTANDS YOU</span>
        </div>

        <!-- Main Headline -->
        <h1 class="hero-title">
          <span class="title-line">TOO MANY CHOICES.</span>
          <span class="title-line gradient-text">ONE CLEARER DIRECTION.</span>
        </h1>

        <!-- Supporting Description -->
        <p class="hero-description">
          Life doesn't come with a roadmap. LifeGuide AI processes your goals, constraints, 
          and the chaotic noise of the world to illuminate your optimal path forward.
        </p>

        <!-- CTA Action Buttons -->
        <div class="hero-actions">
          <button class="btn btn-primary" id="hero-start-journey-btn" aria-label="Start Your Journey">
            <span class="btn-glow"></span>
            <span class="btn-text">Start Your Journey</span>
            <svg class="btn-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M5 12h14M12 5l7 7-7 7"/>
            </svg>
          </button>

          <a href="#dashboard" class="btn btn-secondary" id="hero-explore-demo-btn" aria-label="Explore Simulation">
            <svg class="btn-icon-left" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <polygon points="5 3 19 12 5 21 5 3"/>
            </svg>
            <span class="btn-text">Explore Simulation</span>
          </a>
        </div>

        <!-- Ambient Status HUD Pill -->
        <div class="hero-hud-pill" aria-label="Engine Status Indicator">
          <div class="hud-item">
            <span class="hud-dot active"></span>
            <span class="hud-label">NEURAL MATRIX ACTIVE</span>
          </div>
          <div class="hud-divider"></div>
          <div class="hud-item">
            <span class="hud-metric">710 FRAMES</span>
            <span class="hud-sub">CINEMATIC SEQUENCE</span>
          </div>
          <div class="hud-divider"></div>
          <div class="hud-item">
            <span class="hud-metric">30 FPS</span>
            <span class="hud-sub">AUTOPLAY ENGINE</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Cinematic Overlays -->
    <div class="hero-cinematic-overlay" aria-hidden="true"></div>
    <div class="hero-vignette-overlay" aria-hidden="true"></div>
  `;

  return overlayContainer;
}
