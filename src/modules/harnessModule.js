/**
 * Module 4: Harness Engineering Lab
 *
 * Visual construction of a controlled AI system (Guides + Sensors),
 * interactive step-by-step execution trace playback, and over-engineering check.
 */
(function (root) {
  'use strict';

  const AILab = (root.AILab = root.AILab || {});

  const OUTCOME_BADGES = {
    verified_success: { label: 'Підтверджений успіх', tone: 'ok' },
    blocked_error: { label: 'Помилку заблоковано', tone: 'warn' },
    unverified_ok: { label: 'Без автоперевірки', tone: 'warn' },
    over_engineered: { label: 'Over-engineering', tone: 'warn' },
    silent_failure: { label: 'Тихий збій (помилка пройшла!)', tone: 'danger' }
  };

  function render(state) {
    const { esc, renderMetricsGrid, renderVerdict, renderToggleItem, renderExamplesAndPractice, renderFooterNav } = AILab.UI;
    const hState = state.harnessLab;
    const sim = AILab.provider.runHarness(hState);
    const scenarios = Object.values(AILab.HarnessEngine.HARNESS_SCENARIOS);
    const ob = OUTCOME_BADGES[sim.outcome] || OUTCOME_BADGES.silent_failure;

    const visibleSteps =
      hState.visibleStepCount == null
        ? sim.trace.length
        : Math.min(sim.trace.length, hState.visibleStepCount);

    const activeTrace = sim.trace.slice(0, visibleSteps);
    const currentRunningNode =
      hState.isPlaying && activeTrace.length > 0
        ? activeTrace[activeTrace.length - 1].nodeId
        : null;

    const nodeClass = (id, isEnabled, isCore) => {
      const cls = ['pipe-node'];
      if (isCore) cls.push('core');
      else if (isEnabled) cls.push('enabled');
      if (currentRunningNode === id) cls.push('running');
      else if (!hState.isPlaying) {
        if (sim.nodeStates[id] === 'passed') cls.push('passed');
        if (sim.nodeStates[id] === 'failed') cls.push('failed');
      }
      return cls.join(' ');
    };

    return `
      <section class="module-hero" style="--hero-accent:var(--harness)">
        <span class="hero-kicker kicker-harness">${AILab.Icons.shield(14)} Модуль 4 · Harness Engineering</span>
        <h2>Harness Engineering: Agent = Model + Harness</h2>
        <p>
          Модель — це «мозок», але реальну надійність створює <strong>Harness («упряжка»)</strong> навколо неї:
          <strong>Guides</strong> (інструменти, правила безпеки, ліміт кроків до дії) та <strong>Sensors</strong>
          (автоперевірки, тести й цикл виправлення помилок після дії).
        </p>
      </section>

      <div class="lab-grid">
        <!-- Left Harness Constructor -->
        <div class="card lab-stack">
          <div>
            <div class="card-title" style="margin-bottom:8px">1. Обери інженерну задачу</div>
            <div class="segmented" style="width:100%">
              ${scenarios
                .map(
                  (sc) => `
                    <button
                      type="button"
                      class="segmented-btn ${hState.scenarioId === sc.id ? 'active' : ''}"
                      data-action="harness-scenario"
                      data-key="${esc(sc.id)}"
                    >${esc(sc.shortTitle)}</button>
                  `
                )
                .join('')}
            </div>
            <div style="margin-top:10px;padding:10px 12px;background:var(--harness-soft);border:1px solid var(--harness-border);border-radius:var(--radius-sm);font-size:0.84rem">
              <strong>Задача:</strong> ${esc(sim.scenario.taskPrompt)}
            </div>
          </div>

          <div>
            <div class="card-title" style="margin-bottom:8px">2. Guides (рамки та інструменти до дії)</div>
            <div class="toggle-list">
              ${renderToggleItem({
                action: 'harness-toggle',
                key: 'toolAccess',
                checked: hState.toolAccess,
                accent: 'var(--harness)',
                accentSoft: 'var(--harness-soft)',
                title: 'Інструменти (Калькулятор / Тест-раннер)',
                desc: 'Делегує точні обчислення й запуск тестів коду, а не здогадкам LLM',
                badge: 'Guide',
                badgeTone: 'harness'
              })}
              ${renderToggleItem({
                action: 'harness-toggle',
                key: 'policyGuard',
                checked: hState.policyGuard,
                accent: 'var(--harness)',
                accentSoft: 'var(--harness-soft)',
                title: 'Правила безпеки й дозволів (Policy Guard)',
                desc: 'Обмежує файли, забороняє вигадувати формули й ризиковані дії',
                badge: 'Guide',
                badgeTone: 'harness'
              })}
              ${renderToggleItem({
                action: 'harness-toggle',
                key: 'stepBudget',
                checked: hState.stepBudget,
                accent: 'var(--harness)',
                accentSoft: 'var(--harness-soft)',
                title: 'Ліміт кроків і бюджету (макс. 4 ітерації)',
                desc: 'Захищає систему від нескінченного циклу та перевитрати ресурсів',
                badge: 'Guide',
                badgeTone: 'harness'
              })}
            </div>
          </div>

          <div>
            <div class="card-title" style="margin-bottom:8px">3. Sensors (перевірка й виправлення після дії)</div>
            <div class="toggle-list">
              ${renderToggleItem({
                action: 'harness-toggle',
                key: 'outputValidator',
                checked: hState.outputValidator,
                accent: 'var(--harness)',
                accentSoft: 'var(--harness-soft)',
                title: 'Автоматичний валідатор / автотести',
                desc: 'Перевіряє формулу, схему й крайові випадки до показу користувачу',
                badge: 'Sensor',
                badgeTone: 'ok'
              })}
              ${renderToggleItem({
                action: 'harness-toggle',
                key: 'retryLoop',
                checked: hState.retryLoop,
                accent: 'var(--harness)',
                accentSoft: 'var(--harness-soft)',
                title: 'Цикл самовиправлення (Retry Loop)',
                desc: 'Повертає точний лог помилки моделі для автоматичної 2-ї спроби',
                badge: 'Sensor',
                badgeTone: 'ok'
              })}
              ${renderToggleItem({
                action: 'harness-toggle',
                key: 'humanApproval',
                checked: hState.humanApproval,
                accent: 'var(--harness)',
                accentSoft: 'var(--harness-soft)',
                title: 'Підтвердження людиною (Human-in-the-loop)',
                desc: 'Зупиняє виконання перед фінальною дією для схвалення людиною',
                badge: 'Контроль',
                badgeTone: 'info'
              })}
            </div>
          </div>
        </div>

        <!-- Right Visual Pipeline & Step-by-Step Trace -->
        <div class="lab-stack">
          <div class="card lab-stack">
            <div class="card-header" style="margin-bottom:0">
              <div>
                <h4 class="card-title">Візуальний конвеєр AI-системи</h4>
                <p class="card-subtitle">Натисни «Запустити покроково», щоб побачити проходження сигналу</p>
              </div>
              <button type="button" class="btn btn-harness" data-action="harness-replay">
                ${AILab.Icons.play(15)} Запустити покроково
              </button>
            </div>

            <div class="pipeline-diagram">
              <div class="${nodeClass('input', true, false)}">
                1. Запит
                <small>Вхідні дані</small>
              </div>
              <div class="${nodeClass('guides', hState.policyGuard || hState.stepBudget, false)}">
                2. Guides
                <small>${hState.policyGuard || hState.stepBudget ? 'Активні рамки' : 'Вимкнено'}</small>
              </div>
              <div class="${nodeClass('model', true, true)}">
                3. AI-модель
                <small>Міркування</small>
              </div>
              <div class="${nodeClass('tools', hState.toolAccess, false)}">
                4. Інструменти
                <small>${hState.toolAccess ? 'Кальк. / Тести' : 'Вимкнено'}</small>
              </div>
              <div class="${nodeClass('sensors', hState.outputValidator || hState.retryLoop || hState.humanApproval, false)}">
                5. Sensors
                <small>${hState.outputValidator ? (hState.retryLoop ? 'Перевірка + Retry' : 'Лише перевірка') : 'Без перевірки!'}</small>
              </div>
            </div>

            ${renderMetricsGrid([
              { label: 'Надійність результату', value: sim.metrics.reliability, display: `${sim.metrics.reliability}%` },
              { label: 'Керованість і безпека', value: sim.metrics.safety, display: `${sim.metrics.safety}%` },
              { label: 'Ефективність', value: sim.metrics.efficiency, display: `${sim.metrics.efficiency}%` },
              {
                label: 'Затримка виконання',
                value: Math.min(100, Math.round((sim.metrics.latencySec / 8) * 100)),
                display: `${sim.metrics.latencySec} с`,
                invert: true
              }
            ])}

            ${renderVerdict(sim.verdict)}

            <div>
              <div class="card-header" style="margin-bottom:8px">
                <h4 class="card-title" style="font-size:0.9rem">Журнал виконання (Execution Trace)</h4>
                <span class="badge badge-${esc(ob.tone)}">${esc(ob.label)}</span>
              </div>
              <div class="trace-list">
                ${activeTrace
                  .map(
                    (st) => `
                      <div class="trace-step status-${esc(st.status)}">
                        <div class="trace-num">${st.step}</div>
                        <div>
                          <div class="trace-title">${esc(st.title)}</div>
                          <div class="trace-detail">${esc(st.detail)}</div>
                        </div>
                        <span class="badge badge-neutral">${esc(st.actor)}</span>
                      </div>
                    `
                  )
                  .join('')}
              </div>

              <div style="margin-top:12px;padding:12px 14px;border-radius:var(--radius-md);border:1.5px solid ${
                sim.outcome === 'silent_failure' ? 'var(--danger)' : sim.outcome === 'verified_success' ? 'var(--ok)' : 'var(--warn)'
              };background:var(--bg-surface)">
                <div style="font-size:0.75rem;font-weight:800;text-transform:uppercase;color:var(--ink-muted);margin-bottom:4px">
                  Фінальний результат для користувача (симуляція)
                </div>
                <div style="font-weight:700;font-size:0.95rem">${esc(sim.finalOutput)}</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      ${renderExamplesAndPractice(AILab.ScenariosData.MODULE_EXAMPLES.harness)}
      ${renderFooterNav(
        { id: 'context', shortTitle: 'Context Engineering' },
        { id: 'combined', shortTitle: 'Спільна AI Laboratory' }
      )}
    `;
  }

  AILab.HarnessModule = { render };
})(typeof window !== 'undefined' ? window : globalThis);
