/**
 * Module 2: Modern Prompt Engineering Lab
 *
 * Interactive comparison of Goal-driven vs Instruction-driven across
 * Standard vs Reasoning models and Open-ended vs Strict-format tasks.
 */
(function (root) {
  'use strict';

  const AILab = (root.AILab = root.AILab || {});

  function render(state) {
    const { esc, renderMetricsGrid, renderVerdict, renderXRayOutput, renderToggleItem, renderExamplesAndPractice, renderFooterNav } = AILab.UI;
    const pState = state.promptLab;
    const sim = AILab.provider.runPrompt(pState);
    const scenarios = Object.values(AILab.PromptEngine.SCENARIO_META);

    return `
      <section class="module-hero" style="--hero-accent:var(--prompt)">
        <span class="hero-kicker kicker-prompt">${AILab.Icons.sparkles(14)} Модуль 2 · Prompt Engineering</span>
        <h2>Сучасний Prompt Engineering: мета проти мікроменеджменту</h2>
        <p>
          У роботі з сучасними моделями (особливо <strong>reasoning-моделями</strong>) не існує єдиної «чарівної формули».
          Довший промпт не завжди кращий, а коротший — не завжди ефективніший. Якість залежить від <strong>задачі</strong>,
          <strong>типу моделі</strong> та потрібного <strong>рівня контролю</strong>.
        </p>
      </section>

      <div class="lab-grid">
        <!-- Left Controls Panel -->
        <div class="card lab-stack">
          <div>
            <div class="card-title" style="margin-bottom:8px">1. Обери навчальний сценарій</div>
            <div class="segmented" style="width:100%">
              ${scenarios
                .map(
                  (sc) => `
                    <button
                      type="button"
                      class="segmented-btn ${pState.scenarioId === sc.id ? 'active' : ''}"
                      data-action="prompt-scenario"
                      data-key="${esc(sc.id)}"
                    >${esc(sc.shortTitle)}</button>
                  `
                )
                .join('')}
            </div>
            <p class="card-subtitle" style="margin-top:8px"><strong>Задача:</strong> ${esc(sim.scenario.userGoal)}</p>
          </div>

          <div>
            <div class="card-title" style="margin-bottom:8px">2. Тип AI-моделі</div>
            <div class="segmented" style="width:100%">
              <button type="button" class="segmented-btn ${pState.modelType === 'reasoning' ? 'active' : ''}" data-action="prompt-model" data-key="reasoning">
                ${AILab.Icons.cpu(15)} Reasoning / Thinking
              </button>
              <button type="button" class="segmented-btn ${pState.modelType === 'standard' ? 'active' : ''}" data-action="prompt-model" data-key="standard">
                Швидка базова модель
              </button>
            </div>
            <p class="card-subtitle" style="margin-top:6px">
              ${
                pState.modelType === 'reasoning'
                  ? 'Модель сама будує внутрішній план міркувань (OpenAI o-серія, Claude Thinking, Gemini Thinking).'
                  : 'Швидка модель без глибокого внутрішнього планування — сильніше спирається на структуру інструкцій.'
              }
            </p>
          </div>

          <div>
            <div class="card-title" style="margin-bottom:8px">3. Підхід до формулювання</div>
            <div class="segmented" style="width:100%">
              <button type="button" class="segmented-btn ${pState.approach === 'goal' ? 'active' : ''}" data-action="prompt-approach" data-key="goal">
                Goal-driven (Ціль + свобода)
              </button>
              <button type="button" class="segmented-btn ${pState.approach === 'instruction' ? 'active' : ''}" data-action="prompt-approach" data-key="instruction">
                Instruction-driven (Кроки)
              </button>
            </div>
          </div>

          <div>
            <div class="card-title" style="margin-bottom:8px">4. Компоненти запиту (вмикай і перевіряй вплив)</div>
            <div class="toggle-list">
              ${renderToggleItem({
                action: 'prompt-toggle',
                key: 'clearGoal',
                checked: pState.controls.clearGoal,
                title: 'Чітко сформульована ціль',
                desc: 'Що саме має вийти в результаті та для кого',
                badge: 'База',
                badgeTone: 'prompt'
              })}
              ${renderToggleItem({
                action: 'prompt-toggle',
                key: 'successCriteria',
                checked: pState.controls.successCriteria,
                title: 'Критерії успіху та обмеження',
                desc: 'Як відрізнити хороший результат від слабкого (не диктуючи кроки)',
                badge: 'Рекомендовано',
                badgeTone: 'ok'
              })}
              ${renderToggleItem({
                action: 'prompt-toggle',
                key: 'outputFormat',
                checked: pState.controls.outputFormat,
                title: 'Явний формат виходу + розділювачі (<tag>)',
                desc: 'JSON-схема, структура блоків, чіткі межі даних',
                badge: sim.scenario.needsStrictFormat ? 'Критично тут' : 'Опційно',
                badgeTone: sim.scenario.needsStrictFormat ? 'ok' : 'neutral'
              })}
              ${renderToggleItem({
                action: 'prompt-toggle',
                key: 'microManagement',
                checked: pState.controls.microManagement,
                variant: 'danger',
                title: 'Жорсткий мікроменеджмент кожного кроку',
                desc: 'Дрібні штучні вимоги («рівно 37 слів», заборона альтернатив)',
                badge: 'Ризик переобмеження',
                badgeTone: 'danger'
              })}
              ${renderToggleItem({
                action: 'prompt-toggle',
                key: 'legacyCoT',
                checked: pState.controls.legacyCoT,
                variant: 'warning',
                title: 'Legacy-фраза «Думай крок за кроком»',
                desc: 'Старий прийом, що дублює внутрішнє мислення reasoning-моделей',
                badge: pState.modelType === 'reasoning' ? 'Зайве для Reasoning' : 'Для базових',
                badgeTone: pState.modelType === 'reasoning' ? 'warn' : 'neutral'
              })}
              ${renderToggleItem({
                action: 'prompt-toggle',
                key: 'excessiveExamples',
                checked: pState.controls.excessiveExamples,
                variant: 'warning',
                title: '5+ однотипних прикладів (надмірний few-shot)',
                desc: 'Сильно збільшує обсяг запиту й може звузити творчий пошук',
                badge: '+170 токенів',
                badgeTone: 'warn'
              })}
            </div>
          </div>
        </div>

        <!-- Right Output & X-Ray Telemetry Panel -->
        <div class="lab-stack">
          <div class="card lab-stack">
            ${renderMetricsGrid([
              { label: 'Якість рішення', value: sim.metrics.quality, display: `${sim.metrics.quality}%` },
              { label: 'Гнучкість / оптимум', value: sim.metrics.flexibility, display: `${sim.metrics.flexibility}%` },
              { label: 'Відповідність формату', value: sim.metrics.formatCompliance, display: `${sim.metrics.formatCompliance}%` },
              {
                label: `Довжина (${sim.metrics.promptLengthLabel})`,
                value: Math.min(100, Math.round((sim.metrics.tokenCost / 420) * 100)),
                display: `${sim.metrics.tokenCost} ток.`,
                invert: true
              }
            ])}

            ${renderVerdict(sim.verdict)}

            <div>
              <div class="card-header" style="margin-bottom:8px">
                <h4 class="card-title" style="font-size:0.9rem">Зібраний промпт (що реально бачить модель)</h4>
                <span class="badge badge-prompt">${esc(pState.approach === 'goal' ? 'Goal-driven' : 'Instruction-driven')}</span>
              </div>
              <div class="prompt-preview">
                ${sim.promptBlocks
                  .map(
                    (b) => `
                      <div class="prompt-block tone-${esc(b.tone)}">
                        <div class="prompt-block-tag">
                          <span>${esc(b.label)}</span>
                          <span>${esc(b.note)}</span>
                        </div>
                        <div>${esc(b.text)}</div>
                      </div>
                    `
                  )
                  .join('')}
              </div>
            </div>

            ${renderXRayOutput(sim.responseSegments, 'Симульований результат моделі (причинно-наслідковий розбір)')}
          </div>
        </div>
      </div>

      ${renderExamplesAndPractice(AILab.ScenariosData.MODULE_EXAMPLES.prompt)}
      ${renderFooterNav(
        { id: 'overview', shortTitle: 'Вступ' },
        { id: 'context', shortTitle: 'Context Engineering' }
      )}
    `;
  }

  AILab.PromptModule = { render };
})(typeof window !== 'undefined' ? window : globalThis);
