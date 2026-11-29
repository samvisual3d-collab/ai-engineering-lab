/**
 * AI Engineering Lab — Main Application Shell & State Controller
 * Zero external runtime dependencies · Local-only progress storage (no personal data)
 */
(function (root) {
  'use strict';

  const AILab = (root.AILab = root.AILab || {});
  const STORAGE_KEY = 'ai_engineering_lab_progress_v1';

  const MODULES = [
    { id: 'overview', num: '1', shortTitle: 'Вступ', title: '1. Вступ: Три шари AI-інженерії', accent: 'prompt' },
    { id: 'prompt', num: '2', shortTitle: 'Prompt Engineering', title: '2. Prompt Engineering Lab', accent: 'prompt' },
    { id: 'context', num: '3', shortTitle: 'Context Engineering', title: '3. Context Engineering Lab', accent: 'context' },
    { id: 'harness', num: '4', shortTitle: 'Harness Engineering', title: '4. Harness Engineering Lab', accent: 'harness' },
    { id: 'combined', num: '5', shortTitle: 'Спільна AI Laboratory', title: '5. Спільна AI Laboratory', accent: 'combined' },
    { id: 'challenge', num: '6', shortTitle: 'Перевірка знань', title: '6. Діагностичний челендж', accent: 'challenge' }
  ];

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function createInitialChallengeFixStates() {
    const map = {};
    AILab.ChallengesData.forEach((t) => {
      if (t.type === 'interactive_fix') {
        map[t.id] = deepClone(t.initialState);
      }
    });
    return map;
  }

  function loadProgress() {
    try {
      const raw = root.localStorage.getItem(STORAGE_KEY);
      if (!raw) return { visited: ['overview'], challengeResults: {} };
      const parsed = JSON.parse(raw);
      return {
        visited: Array.isArray(parsed.visited) ? parsed.visited : ['overview'],
        challengeResults: parsed.challengeResults && typeof parsed.challengeResults === 'object' ? parsed.challengeResults : {}
      };
    } catch (_e) {
      return { visited: ['overview'], challengeResults: {} };
    }
  }

  function saveProgress() {
    try {
      root.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          visited: Array.from(state.visited),
          challengeResults: state.challenge.results
        })
      );
    } catch (_e) {
      // Ignore storage errors in private mode
    }
  }

  const saved = loadProgress();
  let replayTimer = null;

  const state = {
    activeModule: 'overview',
    projectorMode: false,
    mobileMenuOpen: false,
    showSimModal: false,
    visited: new Set(saved.visited),
    overviewStage: 0,
    // Start each lab in an instructive "flawed" state so students immediately fix & learn!
    promptLab: {
      scenarioId: 'study_project',
      modelType: 'reasoning',
      approach: 'instruction',
      controls: {
        clearGoal: true,
        successCriteria: false,
        outputFormat: false,
        microManagement: true,
        legacyCoT: true,
        excessiveExamples: false
      }
    },
    contextLab: {
      scenarioId: 'nmt_rules',
      selectedSourceIds: ['mon_2026', 'old_2022', 'archive_noise'],
      compaction: false,
      structuredDates: false
    },
    harnessLab: {
      scenarioId: 'nmt_calculator',
      toolAccess: false,
      policyGuard: false,
      stepBudget: false,
      outputValidator: false,
      retryLoop: false,
      humanApproval: false,
      isPlaying: false,
      visibleStepCount: null
    },
    combinedLab: {
      activePreset: 'good_prompt_bad_context',
      activeTab: 'context',
      config: deepClone(AILab.CombinedLabEngine.PRESETS.good_prompt_bad_context.config)
    },
    challenge: {
      currentIndex: 0,
      pickedOptions: {},
      results: Object.assign({}, saved.challengeResults),
      fixStates: createInitialChallengeFixStates()
    }
  };

  function stopHarnessReplay() {
    if (replayTimer) {
      clearInterval(replayTimer);
      replayTimer = null;
    }
    state.harnessLab.isPlaying = false;
    state.harnessLab.visibleStepCount = null;
  }

  function startHarnessReplay() {
    stopHarnessReplay();
    const sim = AILab.provider.runHarness(state.harnessLab);
    state.harnessLab.isPlaying = true;
    state.harnessLab.visibleStepCount = 1;
    renderApp();

    replayTimer = setInterval(() => {
      if (state.harnessLab.visibleStepCount >= sim.trace.length) {
        stopHarnessReplay();
        renderApp();
        return;
      }
      state.harnessLab.visibleStepCount += 1;
      renderApp();
    }, 520);
  }

  function navigateTo(moduleId) {
    if (!MODULES.some((m) => m.id === moduleId)) return;
    stopHarnessReplay();
    state.activeModule = moduleId;
    state.visited.add(moduleId);
    state.mobileMenuOpen = false;
    saveProgress();
    renderApp();
    root.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function renderActiveModule() {
    switch (state.activeModule) {
      case 'prompt':
        return AILab.PromptModule.render(state);
      case 'context':
        return AILab.ContextModule.render(state);
      case 'harness':
        return AILab.HarnessModule.render(state);
      case 'combined':
        return AILab.CombinedModule.render(state);
      case 'challenge':
        return AILab.ChallengeModule.render(state);
      case 'overview':
      default:
        return AILab.OverviewModule.render(state);
    }
  }

  function renderSimModal() {
    if (!state.showSimModal) return '';
    return `
      <div class="modal-backdrop" data-action="close-sim-backdrop">
        <div class="modal-card" role="dialog" aria-modal="true" aria-labelledby="sim-modal-title">
          <div class="card-header">
            <h3 id="sim-modal-title" class="card-title">${AILab.Icons.info(20)} Про навчальну симуляцію</h3>
            <button type="button" class="btn btn-secondary" style="padding:5px 10px" data-action="close-sim-modal" aria-label="Закрити вікно">✕</button>
          </div>
          <p style="margin:0 0 10px;font-size:0.9rem;color:var(--ink-secondary)">
            У цьому застосунку <strong>не використовується зовнішній платний AI API</strong>. Усі відповіді,
            метрики та журнали виконання обчислює <strong>локальний детермінований симуляційний рушій</strong> у вашому браузері.
          </p>
          <ul style="margin:0 0 14px;padding-left:20px;font-size:0.86rem;color:var(--ink-secondary)">
            <li><strong>Навіщо так зроблено:</strong> експерименти працюють миттєво, 100% офлайн, без реєстрації, ключів API та збирання персональних даних.</li>
            <li><strong>Педагогічна перевага:</strong> учень завжди бачить чіткий причинно-наслідковий зв'язок (X-Ray), чому саме виникла помилка або покращився результат.</li>
            <li><strong>Важливо пам'ятати:</strong> реальні LLM (ChatGPT, Claude, Gemini) є ймовірнісними, тому в реальних системах перевірки <em>Context</em> і <em>Harness</em> ще важливіші!</li>
          </ul>
          <button type="button" class="btn btn-primary" style="width:100%" data-action="close-sim-modal">Зрозуміло, продовжити експерименти</button>
        </div>
      </div>
    `;
  }

  function renderApp() {
    const appEl = document.getElementById('app');
    if (!appEl) return;

    document.body.classList.toggle('projector-mode', state.projectorMode);

    const { esc } = AILab.UI;
    const currentMod = MODULES.find((m) => m.id === state.activeModule) || MODULES[0];
    const solvedTasks = AILab.ChallengesData.filter((t) => state.challenge.results[t.id] === true).length;
    const progressPct = Math.round(((state.visited.size + solvedTasks) / (MODULES.length + AILab.ChallengesData.length)) * 100);

    appEl.innerHTML = `
      <div class="app-shell">
        ${state.mobileMenuOpen ? '<div class="sidebar-overlay" data-action="toggle-menu"></div>' : ''}

        <aside class="app-sidebar ${state.mobileMenuOpen ? 'open' : ''}" aria-label="Навігація модулями">
          <div class="brand-header">
            <div class="brand-logo">${AILab.Icons.layers(20)}</div>
            <div>
              <div class="brand-name">AI Engineering Lab</div>
              <div class="brand-sub">Інформатика · 11 клас</div>
            </div>
          </div>

          <div class="nav-section-label">Навчальний маршрут</div>
          <ul class="nav-list">
            ${MODULES.map((mod) => {
              const isActive = mod.id === state.activeModule;
              const isVisited = state.visited.has(mod.id);
              return `
                <li>
                  <button
                    type="button"
                    class="nav-item-btn ${isActive ? 'active' : ''}"
                    data-accent="${esc(mod.accent)}"
                    data-nav="${esc(mod.id)}"
                  >
                    <span class="nav-step-num"><span>${esc(mod.num)}</span></span>
                    <span class="nav-label-wrap">
                      <span class="nav-label-main">${esc(mod.shortTitle)}</span>
                    </span>
                    ${isVisited ? '<span class="nav-done-dot" title="Переглянуто"></span>' : ''}
                  </button>
                </li>
              `;
            }).join('')}
          </ul>

          <div class="sidebar-footer">
            <div class="progress-card">
              <div class="progress-row">
                <span>Прогрес лабораторії</span>
                <span>${progressPct}%</span>
              </div>
              <div class="progress-bar-track">
                <div class="progress-bar-fill" style="width:${progressPct}%"></div>
              </div>
              <div style="font-size:0.72rem;color:var(--ink-muted);margin-top:6px">
                Модулі: ${state.visited.size}/${MODULES.length} · Челендж: ${solvedTasks}/${AILab.ChallengesData.length}
              </div>
              <button type="button" class="sidebar-reset-btn" data-action="reset-all">Скинути локальний прогрес</button>
            </div>
          </div>
        </aside>

        <header class="app-topbar">
          <div class="topbar-left">
            <button type="button" class="mobile-menu-btn" data-action="toggle-menu" aria-label="Відкрити меню">
              ${AILab.Icons.menu(19)}
            </button>
            <div class="topbar-title-group">
              <h1 class="topbar-module-title">${esc(currentMod.title)}</h1>
            </div>
          </div>

          <div class="topbar-right">
            <button type="button" class="sim-pill" data-action="open-sim-modal" title="Дізнатися, як працює локальна симуляція">
              <span class="dot"></span>
              <span>Симуляція</span>
              <span class="sim-pill-long">· Без API і збору даних</span>
            </button>
            <button
              type="button"
              class="btn-projector ${state.projectorMode ? 'active' : ''}"
              data-action="toggle-projector"
              aria-pressed="${state.projectorMode ? 'true' : 'false'}"
              title="Збільшити шрифт і контраст для показу на інтерактивній дошці або проєкторі"
            >
              ${AILab.Icons.monitor(16)}
              <span>${state.projectorMode ? 'Проєктор: УВІМК' : 'Режим проєктора'}</span>
            </button>
          </div>
        </header>

        <main class="app-main">
          ${renderActiveModule()}
        </main>
      </div>
      ${renderSimModal()}
    `;
  }

  function handleAction(action, key) {
    switch (action) {
      case 'toggle-projector':
        state.projectorMode = !state.projectorMode;
        renderApp();
        return;

      case 'toggle-menu':
        state.mobileMenuOpen = !state.mobileMenuOpen;
        renderApp();
        return;

      case 'open-sim-modal':
        state.showSimModal = true;
        renderApp();
        return;

      case 'close-sim-modal':
        state.showSimModal = false;
        renderApp();
        return;

      case 'reset-all':
        state.visited = new Set([state.activeModule]);
        state.challenge.pickedOptions = {};
        state.challenge.results = {};
        state.challenge.fixStates = createInitialChallengeFixStates();
        saveProgress();
        renderApp();
        return;

      case 'overview-stage':
        state.overviewStage = Number(key) || 0;
        renderApp();
        return;

      // Prompt Lab
      case 'prompt-scenario':
        state.promptLab.scenarioId = key;
        renderApp();
        return;
      case 'prompt-model':
        state.promptLab.modelType = key;
        renderApp();
        return;
      case 'prompt-approach':
        state.promptLab.approach = key;
        renderApp();
        return;
      case 'prompt-toggle':
        state.promptLab.controls[key] = !state.promptLab.controls[key];
        renderApp();
        return;

      // Context Lab
      case 'context-scenario': {
        state.contextLab.scenarioId = key;
        const sc = AILab.ContextEngine.CONTEXT_SCENARIOS[key];
        if (sc) {
          // Select first fresh + stale + noise by default for rich instant experiment
          state.contextLab.selectedSourceIds = sc.sources
            .filter((s) => s.kind === 'stale' || s.kind === 'noise' || s === sc.sources[0])
            .map((s) => s.id);
        }
        renderApp();
        return;
      }
      case 'context-source': {
        const idx = state.contextLab.selectedSourceIds.indexOf(key);
        if (idx >= 0) state.contextLab.selectedSourceIds.splice(idx, 1);
        else state.contextLab.selectedSourceIds.push(key);
        renderApp();
        return;
      }
      case 'context-option':
        state.contextLab[key] = !state.contextLab[key];
        renderApp();
        return;

      // Harness Lab
      case 'harness-scenario':
        stopHarnessReplay();
        state.harnessLab.scenarioId = key;
        renderApp();
        return;
      case 'harness-toggle':
        stopHarnessReplay();
        state.harnessLab[key] = !state.harnessLab[key];
        renderApp();
        return;
      case 'harness-replay':
        startHarnessReplay();
        return;

      // Combined Lab
      case 'combined-preset': {
        const pr = AILab.CombinedLabEngine.PRESETS[key];
        if (pr) {
          state.combinedLab.activePreset = pr.id;
          state.combinedLab.config = deepClone(pr.config);
        }
        renderApp();
        return;
      }
      case 'combined-tab':
        state.combinedLab.activeTab = key;
        renderApp();
        return;
      case 'combined-prompt-field': {
        const [field, value] = key.split(':');
        state.combinedLab.activePreset = null;
        state.combinedLab.config.prompt[field] = value;
        renderApp();
        return;
      }
      case 'combined-toggle': {
        const [layer, field] = key.split('.');
        state.combinedLab.activePreset = null;
        state.combinedLab.config[layer][field] = !state.combinedLab.config[layer][field];
        renderApp();
        return;
      }

      // Diagnostic Challenge
      case 'challenge-goto':
        state.challenge.currentIndex = Number(key) || 0;
        renderApp();
        return;
      case 'challenge-reset':
        state.challenge.currentIndex = 0;
        state.challenge.pickedOptions = {};
        state.challenge.results = {};
        state.challenge.fixStates = createInitialChallengeFixStates();
        saveProgress();
        renderApp();
        return;
      case 'challenge-pick': {
        const task = AILab.ChallengesData[state.challenge.currentIndex];
        if (task && task.type === 'diagnosis') {
          state.challenge.pickedOptions[task.id] = key;
          state.challenge.results[task.id] = key === task.correctId;
          saveProgress();
          renderApp();
        }
        return;
      }
      case 'fix-prompt-approach': {
        const task = AILab.ChallengesData[state.challenge.currentIndex];
        state.challenge.fixStates[task.id].approach = key;
        delete state.challenge.results[task.id];
        renderApp();
        return;
      }
      case 'fix-prompt-toggle': {
        const task = AILab.ChallengesData[state.challenge.currentIndex];
        const ctrls = state.challenge.fixStates[task.id].controls;
        ctrls[key] = !ctrls[key];
        delete state.challenge.results[task.id];
        renderApp();
        return;
      }
      case 'fix-context-source': {
        const task = AILab.ChallengesData[state.challenge.currentIndex];
        const list = state.challenge.fixStates[task.id].selectedSourceIds;
        const pos = list.indexOf(key);
        if (pos >= 0) list.splice(pos, 1);
        else list.push(key);
        delete state.challenge.results[task.id];
        renderApp();
        return;
      }
      case 'fix-context-opt': {
        const task = AILab.ChallengesData[state.challenge.currentIndex];
        state.challenge.fixStates[task.id][key] = !state.challenge.fixStates[task.id][key];
        delete state.challenge.results[task.id];
        renderApp();
        return;
      }
      case 'fix-harness-toggle': {
        const task = AILab.ChallengesData[state.challenge.currentIndex];
        state.challenge.fixStates[task.id][key] = !state.challenge.fixStates[task.id][key];
        delete state.challenge.results[task.id];
        renderApp();
        return;
      }
      case 'challenge-verify-fix': {
        const task = AILab.ChallengesData[state.challenge.currentIndex];
        if (task && task.type === 'interactive_fix') {
          const fs = state.challenge.fixStates[task.id];
          const sim =
            task.engine === 'prompt'
              ? AILab.provider.runPrompt(fs)
              : task.engine === 'context'
              ? AILab.provider.runContext(fs)
              : AILab.provider.runHarness(fs);
          state.challenge.results[task.id] = Boolean(task.check(sim));
          saveProgress();
          renderApp();
        }
        return;
      }
      default:
        return;
    }
  }

  function init() {
    document.addEventListener('click', (e) => {
      const navBtn = e.target.closest('[data-nav]');
      if (navBtn) {
        navigateTo(navBtn.getAttribute('data-nav'));
        return;
      }
      const actionBtn = e.target.closest('[data-action]');
      if (actionBtn) {
        const action = actionBtn.getAttribute('data-action');
        if (action === 'close-sim-backdrop') {
          if (e.target === actionBtn) {
            handleAction('close-sim-modal', null);
          }
          return;
        }
        handleAction(action, actionBtn.getAttribute('data-key'));
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && state.showSimModal) {
        state.showSimModal = false;
        renderApp();
      }
    });

    renderApp();
  }

  AILab.App = { init, state, navigateTo };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(typeof window !== 'undefined' ? window : globalThis);
