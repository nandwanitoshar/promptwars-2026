import { CinematicHero } from './components/CinematicHero';

/**
 * Initializes the merged Google Stitch + Antigravity Cinematic website
 */
function initializeApp(): void {
  // 1. Initialize Continuous Cinematic JPG Frame Animation Hero
  const heroElement = document.getElementById('hero');
  if (heroElement && !(heroElement as unknown as { _initialized?: boolean })._initialized) {
    (heroElement as unknown as { _initialized?: boolean })._initialized = true;
    console.log('Initializing Antigravity 710-Frame Cinematic Hero at 30 FPS...');
    const hero = new CinematicHero(heroElement);
    (window as unknown as { cinematicHero: CinematicHero }).cinematicHero = hero;
  }

  // 2. Setup Scroll Reveal Animations (for sections below the hero)
  setupScrollReveals();

  // 3. Setup Strategy Comparison Tool
  setupStrategyComparison();

  // 4. Setup Onboarding Modal Dialog
  setupOnboardingModal();

  // 5. Setup AI Copilot Assistant Chat
  setupAICopilot();
}

/**
 * Scroll reveal observer for content sections below the hero
 */
function setupScrollReveals(): void {
  const reveals = document.querySelectorAll('.reveal');

  if (typeof IntersectionObserver !== 'undefined') {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('active');
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );

    reveals.forEach((el) => observer.observe(el));
  } else {
    // Fallback for older browsers
    const checkReveals = () => {
      const windowHeight = window.innerHeight;
      reveals.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top < windowHeight - 80) {
          el.classList.add('active');
        }
      });
    };
    window.addEventListener('scroll', checkReveals);
    checkReveals();
  }
}

/**
 * Strategy comparison tab switcher data & interaction
 */
function setupStrategyComparison(): void {
  const tabs = document.querySelectorAll<HTMLButtonElement>('.strategy-tab');
  const effortEl = document.getElementById('compare-effort');
  const effortDescEl = document.getElementById('compare-effort-desc');
  const roiEl = document.getElementById('compare-roi');
  const roiDescEl = document.getElementById('compare-roi-desc');
  const gapEl = document.getElementById('compare-gap');
  const gapDescEl = document.getElementById('compare-gap-desc');

  const roleData: Record<string, { effort: string; effortDesc: string; roi: string; roiDesc: string; gap: string; gapDesc: string }> = {
    'ai-engineer': {
      effort: 'Medium (6h/week)',
      effortDesc: 'High leverage using prior coding & math knowledge.',
      roi: '+240% Growth',
      roiDesc: 'Fastest compound salary scaling trajectory.',
      gap: '78% Complete',
      gapDesc: 'Only minor gaps in vector indexing & AI deployment.',
    },
    'data-scientist': {
      effort: 'High (12h/week)',
      effortDesc: 'Requires in-depth statistical modeling & research focus.',
      roi: '+160% Growth',
      roiDesc: 'Steady enterprise demand with established salary tiers.',
      gap: '55% Complete',
      gapDesc: 'Requires extensive data warehousing & statistical theory.',
    },
    'product-designer': {
      effort: 'Low-Med (5h/week)',
      effortDesc: 'Leverages visual intuition and user empathy skills.',
      roi: '+135% Growth',
      roiDesc: 'Solid growth with focus on AI/UX design paradigms.',
      gap: '85% Complete',
      gapDesc: 'Rapid portfolio ramp with high initial output.',
    },
  };

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      tabs.forEach((t) => t.classList.remove('active'));
      tab.classList.add('active');

      const role = tab.getAttribute('data-role');
      if (role && roleData[role]) {
        const data = roleData[role];
        if (effortEl) effortEl.textContent = data.effort;
        if (effortDescEl) effortDescEl.textContent = data.effortDesc;
        if (roiEl) roiEl.textContent = data.roi;
        if (roiDescEl) roiDescEl.textContent = data.roiDesc;
        if (gapEl) gapEl.textContent = data.gap;
        if (gapDescEl) gapDescEl.textContent = data.gapDesc;
      }
    });
  });
}

/**
 * Onboarding Modal Dialog controller
 */
function setupOnboardingModal(): void {
  const modal = document.getElementById('onboarding-modal');
  const openButtons = [
    document.getElementById('nav-get-started-btn'),
    document.getElementById('hero-start-journey-btn'),
    document.getElementById('nav-sign-in-btn'),
  ];
  const closeBtn = document.getElementById('close-onboarding-btn');
  const form = document.getElementById('onboarding-form') as HTMLFormElement;

  const openModal = () => {
    if (modal) modal.classList.add('open');
  };

  const closeModal = () => {
    if (modal) modal.classList.remove('open');
  };

  openButtons.forEach((btn) => {
    if (btn) btn.addEventListener('click', openModal);
  });

  if (closeBtn) closeBtn.addEventListener('click', closeModal);

  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal && modal.classList.contains('open')) {
      closeModal();
    }
  });

  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      closeModal();

      // Smooth scroll to personalized dashboard
      const dashboard = document.getElementById('dashboard');
      if (dashboard) {
        dashboard.scrollIntoView({ behavior: 'smooth' });
      }
    });
  }
}

/**
 * AI Copilot Assistant Chatbot Interactivity
 */
function setupAICopilot(): void {
  const triggerBtn = document.getElementById('chat-trigger-btn');
  const drawer = document.getElementById('chat-drawer');
  const closeBtn = document.getElementById('close-chat-btn');
  const chatForm = document.getElementById('chat-form') as HTMLFormElement;
  const chatInput = document.getElementById('chat-input') as HTMLInputElement;
  const messagesContainer = document.getElementById('chat-messages');

  if (triggerBtn && drawer) {
    triggerBtn.addEventListener('click', () => {
      drawer.classList.toggle('open');
      if (drawer.classList.contains('open') && chatInput) {
        chatInput.focus();
      }
    });
  }

  if (closeBtn && drawer) {
    closeBtn.addEventListener('click', () => {
      drawer.classList.remove('open');
    });
  }

  if (chatForm && chatInput && messagesContainer) {
    chatForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const text = chatInput.value.trim();
      if (!text) return;

      // Append user bubble
      const userBubble = document.createElement('div');
      userBubble.className = 'chat-bubble-user p-3 max-w-[88%] ml-auto';
      userBubble.textContent = text;
      messagesContainer.appendChild(userBubble);
      chatInput.value = '';

      messagesContainer.scrollTop = messagesContainer.scrollHeight;

      // Simulate AI Copilot response
      setTimeout(() => {
        const aiBubble = document.createElement('div');
        aiBubble.className = 'chat-bubble-ai p-3 max-w-[88%]';
        
        const lower = text.toLowerCase();
        if (lower.includes('career') || lower.includes('job') || lower.includes('salary')) {
          aiBubble.textContent = 'Based on your background and high market velocity, AI Systems Engineering offers the highest compensation trajectory ($165k-$210k) with a 6-month ramp.';
        } else if (lower.includes('roadmap') || lower.includes('learn') || lower.includes('start')) {
          aiBubble.textContent = 'I recommend starting with Sprint 1: Agentic Architectures & Vector DBs. Check the personalized roadmap in your dashboard above for detailed milestones!';
        } else {
          aiBubble.textContent = 'LifeGuide AI has registered your query. Every variable in your profile is factored into your next-best-action trajectory.';
        }

        messagesContainer.appendChild(aiBubble);
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
      }, 500);
    });
  }
}

// Start application
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initializeApp);
} else {
  initializeApp();
}
