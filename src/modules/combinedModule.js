/**
 * Module 5: Combined AI Laboratory
 *
 * Demonstrates interaction of Prompt + Context + Harness in one unified mission,
 * showing the Bottleneck Law (system reliability is bounded by its weakest layer)
 * plus 1-click presets for classroom teacher demos.
 */
(function (root) {
  'use strict';

  const AILab = (root.AILab = root.AILab || {});

  function renderLayerControls(state) {
    const { renderToggleItem } = AILab.UI;
    const cfg = state.combinedLab.config;
    const tab = state.combinedLab.activeTab;

    if (tab === 'prompt') {
      return `
        <div class="lab-stack">
          <div class="segmented" style="width:100%">
            <button type="button" class="segmented-btn ${cfg.prompt.modelType === 'reasoning' ? 'active' : ''}" data-action="combined-prompt-field" data-key="modelType:reasoning">Reasoning-модель</button>
            <button type="button" class="segmented-btn ${cfg.prompt.modelType === 'standard' ? 'active' : ''}" data-action="combined-prompt-field" data-key="modelType:standard">Швидка модель</button>
          </div>
          <div class="segmented" style="width:100%">
            <button type="button" class="segmented-btn ${cfg.prompt.approach === 'goal' ? 'active' : ''}" data-action="combined-prompt-field" data-key="approach:goal">Goal-driven</button>
            <button type="button" class="segmented-btn ${cfg.prompt.approach === 'instruction' ? 'active' : ''}" data-action="combined-prompt-field" data-key="approach:instruction">Instruction-driven</button>
          </div>
          <div class="toggle-list">
            ${renderToggleItem({ action: 'combined-toggle', key: 'prompt.clearGoal', checked: cfg.prompt.clearGoal, title: 'Чітка ціль', desc: 'План підготовки до НМТ-2026 + оцінка шансів вступу' })}
            ${renderToggleItem({ action: 'combined-toggle', key: 'prompt.successCriteria', checked: cfg.prompt.successCriteria, title: 'Критерії успіху', desc: 'Реалістичний графік, без вигаданих балів і води' })}
            ${renderToggleItem({ action: 'combined-toggle', key: 'prompt.outputFormat', checked: cfg.prompt.outputFormat, title: 'Структурований формат', desc: 'Таблиця тижнів + блок розрахунку балу' })}
            ${renderToggleItem({ action: 'combined-toggle', key: 'prompt.microManagement', checked: cfg.prompt.microManagement, variant: 'danger', title: 'Зайвий мікроменеджмент', desc: 'Жорсткі штучні правила довжини й стилю' })}
          </div>
        </div>
      `;
    }

    if (tab === 'context') {
      return `
        <div class="toggle-list">
          ${renderToggleItem({ action: 'combined-toggle', key: 'context.freshRules2026', checked: cfg.context.freshRules2026, accent: 'var(--context)', accentSoft: 'var(--context-soft)', title: 'Наказ МОН НМТ-2026', desc: 'Актуальні 4 предмети, пороги й вагові коефіцієнти', badge: 'Актуальне', badgeTone: 'ok' })}
          ${renderToggleItem({ action: 'combined-toggle', key: 'context.studentScores', checked: cfg.context.studentScores, accent: 'var(--context)', accentSoft: 'var(--context-soft)', title: 'Пробні бали учня (172 / 184 / 165 / 178)', desc: 'Особисті результати для персонального плану', badge: 'Актуальне', badgeTone: 'ok' })}
          ${renderToggleItem({ action: 'combined-toggle', key: 'context.staleRules2022', checked: cfg.context.staleRules2022, variant: 'danger', title: 'Стара пам\'ятка НМТ-2022', desc: 'Застаріле правило про 3 предмети', badge: 'Застаріле', badgeTone: 'danger' })}
          ${renderToggleItem({ action: 'combined-toggle', key: 'context.forumRumor', checked: cfg.context.forumRumor, variant: 'warning', title: 'Чутка з форуму', desc: 'Суперечить офіційному наказу МОН', badge: 'Суперечливе', badgeTone: 'warn' })}
          ${renderToggleItem({ action: 'combined-toggle', key: 'context.noiseArchive', checked: cfg.context.noiseArchive, variant: 'warning', title: 'Архів протоколів (4500 токенів шуму)', desc: 'Викликає Context Rot без стиснення', badge: 'Шум', badgeTone: 'neutral' })}
          ${renderToggleItem({ action: 'combined-toggle', key: 'context.compaction', checked: cfg.context.compaction, accent: 'var(--context)', accentSoft: 'var(--context-soft)', title: 'Стиснення шуму (Compaction)', desc: 'Фільтрує нерелевантні фрагменти перед подачею моделі', badge: 'Оптимізація', badgeTone: 'context' })}
        </div>
      `;
    }

    return `
      <div class="toggle-list">
        ${renderToggleItem({ action: 'combined-toggle', key: 'harness.calculatorTool', checked: cfg.harness.calculatorTool, accent: 'var(--harness)', accentSoft: 'var(--harness-soft)', title: 'Інструмент-калькулятор формули НМТ', desc: 'Точне обчислення 175.9 замість усної арифметики LLM', badge: 'Guide', badgeTone: 'harness' })}
        ${renderToggleItem({ action: 'combined-toggle', key: 'harness.policyGuard', checked: cfg.harness.policyGuard, accent: 'var(--harness)', accentSoft: 'var(--harness-soft)', title: 'Правила безпеки (Policy Guard)', desc: 'Заборона вигадувати бали чи коефіцієнти', badge: 'Guide', badgeTone: 'harness' })}
        ${renderToggleItem({ action: 'combined-toggle', key: 'harness.validator', checked: cfg.harness.validator, accent: 'var(--harness)', accentSoft: 'var(--harness-soft)', title: 'Валідатор результату', desc: 'Звіряє діапазон балів, поріг 170 і наявність усіх 4 предметів', badge: 'Sensor', badgeTone: 'ok' })}
        ${renderToggleItem({ action: 'combined-toggle', key: 'harness.retryLoop', checked: cfg.harness.retryLoop, accent: 'var(--harness)', accentSoft: 'var(--harness-soft)', title: 'Цикл самовиправлення (Retry)', desc: 'Автоматично виправляє знайдену валідатором помилку', badge: 'Sensor', badgeTone: 'ok' })}
        ${renderToggleItem({ action: 'combined-toggle', key: 'harness.stepBudget', checked: cfg.harness.stepBudget, accent: 'var(--harness)', accentSoft: 'var(--harness-soft)', title: 'Ліміт кроків (макс. 4)', desc: 'Захист від зациклення агента', badge: 'Guide', badgeTone: 'harness' })}
      </div>
    `;
  }

  function render(state) {
    const { esc, renderMetricsGrid, renderVerdict, renderXRayOutput, renderFooterNav } = AILab.UI;
    const sim = AILab.provider.runCombined(state.combinedLab.config);
    const presets = Object.values(AILab.CombinedLabEngine.PRESETS);
    const activeTab = state.combinedLab.activeTab;

    return `
      <section class="module-hero" style="--hero-accent:linear-gradient(90deg, var(--prompt), var(--context), var(--harness))">
        <span class="hero-kicker kicker-combined">${AILab.Icons.flask(14)} Модуль 5 · Спільна AI Laboratory</span>
        <h2>Інтеграційний полігон: усі три шари в одній системі</h2>
        <p>
          Експериментуй із повноцінним <strong>AI-консультантом ліцею</strong>. Спробуй швидкі пресети або налаштуй
          кожен шар окремо — і переконайся в «законі найслабшої ланки»: жоден шар сам по собі не замінює інші два.
        </p>
      </section>

      <!-- Teacher Quick Demo Presets -->
      <div class="card" style="margin-bottom:18px">
        <div class="card-header" style="margin-bottom:10px">
          <div>
            <h3 class="card-title">Швидкі сценарії для експерименту (1 клік)</h3>
            <p class="card-subtitle">Зручно для порівняння на уроці: натискай по черзі 1 → 2 → 3 → 4</p>
          </div>
        </div>
        <div class="evolution-tabs" style="margin-bottom:0">
          ${presets
            .map(
              (pr) => `
                <button
                  type="button"
                  class="evo-btn ${state.combinedLab.activePreset === pr.id ? 'active' : ''}"
                  data-action="combined-preset"
                  data-key="${esc(pr.id)}"
                >
                  <div class="evo-title" style="font-size:0.86rem;margin-top:0">${esc(pr.label)}</div>
                  <div style="font-size:0.76rem;color:var(--ink-muted);margin-top:4px">${esc(pr.description)}</div>
                </button>
              `
            )
            .join('')}
        </div>
      </div>

      <div class="lab-grid">
        <!-- Left Layered Controls -->
        <div class="card lab-stack">
          <div>
            <div class="card-title" style="margin-bottom:10px">Налаштуй кожен шар системи</div>
            <div class="segmented" style="width:100%">
              <button type="button" class="segmented-btn ${activeTab === 'prompt' ? 'active' : ''}" data-action="combined-tab" data-key="prompt">
                1. Prompt (${sim.scores.prompt}%)
              </button>
              <button type="button" class="segmented-btn ${activeTab === 'context' ? 'active' : ''}" data-action="combined-tab" data-key="context">
                2. Context (${sim.scores.context}%)
              </button>
              <button type="button" class="segmented-btn ${activeTab === 'harness' ? 'active' : ''}" data-action="combined-tab" data-key="harness">
                3. Harness (${sim.scores.harness}%)
              </button>
            </div>
          </div>

          ${renderLayerControls(state)}
        </div>

        <!-- Right System Telemetry & Pipeline X-Ray -->
        <div class="lab-stack">
          <div class="card lab-stack">
            ${renderMetricsGrid([
              { label: 'Загальна надійність', value: sim.scores.overall, display: `${sim.scores.overall}%` },
              { label: 'Шар Prompt', value: sim.scores.prompt, display: `${sim.scores.prompt}%` },
              { label: 'Шар Context', value: sim.scores.context, display: `${sim.scores.context}%` },
              { label: 'Шар Harness', value: sim.scores.harness, display: `${sim.scores.harness}%` }
            ])}

            ${renderVerdict(sim.verdict)}

            <div>
              <h4 class="card-title" style="font-size:0.9rem;margin-bottom:8px">Діагностика по шарах конвеєра</h4>
              <div class="trace-list">
                ${sim.stages
                  .map(
                    (st, i) => `
                      <div class="trace-step status-${esc(st.status)}">
                        <div class="trace-num">${i + 1}</div>
                        <div>
                          <div class="trace-title">${esc(st.title)}</div>
                          <div class="trace-detail">${esc(st.summary)}</div>
                        </div>
                        <span class="badge badge-${st.status === 'ok' ? 'ok' : st.status === 'warn' ? 'warn' : 'danger'}">${st.score}%</span>
                      </div>
                    `
                  )
                  .join('')}
              </div>
            </div>

            ${renderXRayOutput(sim.outputSegments, 'Симульований результат об\'єднаної AI-системи')}
          </div>
        </div>
      </div>

      ${renderFooterNav(
        { id: 'harness', shortTitle: 'Harness Engineering' },
        { id: 'challenge', shortTitle: 'Перевірка знань' }
      )}
    `;
  }

  AILab.CombinedModule = { render };
})(typeof window !== 'undefined' ? window : globalThis);
