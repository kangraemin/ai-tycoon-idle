// hints.js - Context-aware hint system (AI Tycoon)

const HINTS = [
  {
    id: 'write-code',
    check: () => gameState.totalLoc < 10,
    text: 'Tap the editor to write code!',
    screen: 'editor',
    icon: 'code',
  },
  {
    id: 'compile-code',
    check: () => {
      if (!(gameState.loc >= 10 && gameState.compute < 10)) return false;
      const activeMission = typeof getCurrentMission === 'function' ? getCurrentMission() : null;
      return !(activeMission && activeMission.id === 'compile');
    },
    text: 'Compile your code to earn Compute!',
    screen: null,
    icon: 'memory',
  },
  {
    id: 'buy-upgrade',
    check: () => {
      if (typeof UPGRADE_DEFS === 'undefined') return false;
      for (const cat of Object.keys(UPGRADE_DEFS)) {
        for (const id of Object.keys(UPGRADE_DEFS[cat])) {
          if (typeof getUpgradeCost === 'function' && gameState.compute >= getUpgradeCost(cat, id)) return true;
        }
      }
      return false;
    },
    text: 'You can afford an upgrade!',
    screen: 'upgrade',
    icon: 'trending_up',
  },
  {
    id: 'do-research',
    check: () => gameState.papers >= 10,
    text: 'Research new AI models!',
    screen: 'research',
    icon: 'science',
  },
  {
    id: 'try-challenge',
    check: () => gameState.tokens >= 1 && typeof canStartChallenge === 'function' && canStartChallenge(),
    text: 'Try a coding challenge!',
    screen: 'editor',
    icon: 'emoji_events',
  },
  {
    id: 'discover-challenge',
    check: () => {
      const tutorialDone = typeof TUTORIAL_STEPS !== 'undefined' && gameState.tutorialStep >= TUTORIAL_STEPS.length;
      const neverPlayed = !gameState.challengeStats || gameState.challengeStats.played === 0;
      const notOnCooldown = typeof getChallengeCooldown === 'function' && getChallengeCooldown() === 0;
      return tutorialDone && neverPlayed && notOnCooldown;
    },
    text: 'New: Challenge mode — beat the clock for bonus rewards!',
    screen: 'editor',
    icon: 'emoji_events',
  },
  {
    id: 'try-fusion',
    check: () => typeof getOwnedModels === 'function' && getOwnedModels().length >= 2,
    text: 'Try fusing two models!',
    screen: 'fusion',
    icon: 'merge',
  },
  {
    id: 'career-ready',
    check: () => typeof canPromote === 'function' && canPromote(),
    text: 'You can advance your career!',
    screen: 'career',
    icon: 'work',
  },
  {
    id: 'gpu-expand',
    check: () => {
      const owned = typeof getOwnedModels === 'function' ? getOwnedModels().length : 0;
      return owned >= getEffectiveGpuSlots() && gameState.compute >= (typeof getGpuSlotCost === 'function' ? getGpuSlotCost() : Infinity);
    },
    text: 'GPU slots full — expand to fit more models!',
    screen: 'models',
    icon: 'developer_board',
  },
  {
    id: 'fix-event',
    check: () => typeof isHaltActive === 'function' && isHaltActive(),
    text: 'Production halted! Fix the event now!',
    screen: null,
    icon: 'warning',
  },
  {
    id: 'train-tab',
    check: () => gameState.editorTab !== 'train' && gameState.stats && gameState.stats.totalCompiles >= 2 && gameState.papers < 50,
    text: 'Switch to train.js tab to earn Papers!',
    screen: 'editor',
    icon: 'code',
  },
  {
    id: 'level-up-model',
    check: () => {
      if (typeof MODEL_DEFS === 'undefined' || typeof getOwnedModels !== 'function') return false;
      const owned = getOwnedModels();
      return owned.some(m => m.count >= 2);
    },
    text: 'Duplicate models? Fuse them to level up!',
    screen: 'fusion',
    icon: 'merge',
  },
  {
    id: 'explore-codex',
    check: () => gameState.discoveredFusions && gameState.discoveredFusions.length >= 1 && gameState.discoveredFusions.length < 7,
    text: 'Discover more fusion recipes in the Codex!',
    screen: 'fusion',
    icon: 'auto_stories',
  },
  {
    id: 'challenge-s-rank',
    check: () => gameState.challengeStats && gameState.challengeStats.played >= 3 && gameState.challengeStats.bestGrade !== 'S',
    text: 'Aim for an S-rank in challenges for bonus Papers!',
    screen: 'editor',
    icon: 'star',
  },
  {
    id: 'earn-compute',
    check: () => gameState.loc > 0 && gameState.compute < 100,
    text: 'Compile code to earn Compute for upgrades',
    screen: null,
    icon: 'memory',
  },
  {
    id: 'keep-coding',
    check: () => true,
    text: 'Keep coding to build your AI empire!',
    screen: 'editor',
    icon: 'code',
  },
];

let currentHint = null;

function updateHintBanner() {
  const banner = document.getElementById('hint-banner');
  if (!banner) return;

  if (typeof isTutorialActive === 'function' && isTutorialActive()) {
    banner.style.display = 'none';
    return;
  }

  // event-banner가 활성화되어 있으면 hint-banner 숨김 (배너 중첩 방지)
  const eventBanner = document.getElementById('event-banner');
  if (eventBanner && eventBanner.style.display !== 'none') {
    banner.style.display = 'none';
    return;
  }

  // 미션카드가 이미 같은 화면을 가리키는 hint만 억제 (CTA 충돌 방지)
  // 다른 화면을 가리키는 hint(예: try-fusion)는 억제하지 않음
  const activeMission = typeof getCurrentMission === 'function' ? getCurrentMission() : null;

  for (const hint of HINTS) {
    try {
      if (hint.check()) {
        // Suppress only when mission already guides to the same destination
        if (activeMission && activeMission.screen && activeMission.screen === hint.screen) {
          continue;
        }
        if (currentHint !== hint.id) {
          currentHint = hint.id;
          banner.innerHTML = '<span class="material-symbols-outlined hint-icon">' + hint.icon + '</span><span class="hint-text">' + hint.text + '</span><span class="material-symbols-outlined hint-arrow">chevron_right</span>';
          banner.dataset.screen = hint.screen || '';
          banner.style.display = 'flex';
        }
        return;
      }
    } catch (e) { /* ignore */ }
  }

  banner.style.display = 'none';
  currentHint = null;
}
