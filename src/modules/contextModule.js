/**
 * Module 3: Context Engineering Lab
 *
 * Interactive management of information sources, Attention Budget meter,
 * Context Rot demonstration, Compaction, and Source Attribution tracing.
 */
(function (root) {
  'use strict';

  const AILab = (root.AILab = root.AILab || {});

  const KIND_META = {
    fresh: { badge: 'Актуальне', tone: 'ok', variant: '' },
    stale: { badge: 'Застаріле', tone: 'danger', variant: 'danger' },
    contradictory: { badge: 'Суперечливе', tone: 'warn', variant: 'warning' },
    noise: { badge: 'Зайвий шум', tone: 'neutral', variant: 'warning' }
  };

  function render(state) {
    const { esc, renderMetricsGrid, renderVerdict, renderXRayOutput, renderToggleItem, renderExamplesAndPractice, renderFooterNav } = AILab.UI;
    const cState = state.contextLab;
    const sim = AILab.provider.runContext(cState);
    const scenarios = Object.values(AILab.ContextEngine.CONTEXT_SCENARIOS);
    const selectedSet = new Set(cState.selectedSourceIds);
    const ws = sim.windowStats;

    const pctFresh = (ws.freshTokens / ws.maxTokens) * 100;
    const pctStale = (ws.staleTokens / ws.maxTokens) * 100;
    const pctConflict = (ws.conflictTokens / ws.maxTokens) * 100;
    const pctNoise = (ws.noiseTokens / ws.maxTokens) * 100;

    return `
      <section class="module-hero" style="--hero-accent:var(--context)">
        <span class="hero-kicker kicker-context">${AILab.Icons.database(14)} Модуль 3 · Context Engineering</span>
        <h2>Context Engineering: бюджет уваги та боротьба з шумом</h2>
        <p>
          <strong>Контекст</strong> — це все, що лежить у «робочій пам'яті» AI під час відповіді. За підходом Anthropic,
          мета інженера — підібрати <strong>мінімальний набір високосигнальних токенів</strong>. Відсутній, застарілий,
          суперечливий або занадто шумний контекст (<em>Context Rot</em>) руйнує точність навіть із найкращим промптом.
        </p>
      </section>

      <div class="lab-grid">
        <!-- Left Sources Selector -->
        <div class="card lab-stack">
          <div>
            <div class="card-title" style="margin-bottom:8px">1. Обери ситуацію</div>
            <div class="segmented" style="width:100%">
              ${scenarios
                .map(
                  (sc) => `
                    <button
                      type="button"
                      class="segmented-btn ${cState.scenarioId === sc.id ? 'active' : ''}"
                      data-action="context-scenario"
                      data-key="${esc(sc.id)}"
                    >${esc(sc.shortTitle)}</button>
                  `
                )
                .join('')}
            </div>
            <div style="margin-top:10px;padding:10px 12px;background:var(--context-soft);border:1px solid var(--context-border);border-radius:var(--radius-sm);font-size:0.86rem">
              <strong>Запит користувача:</strong> «${esc(sim.scenario.question)}»
            </div>
          </div>

          <div>
            <div class="card-title" style="margin-bottom:8px">2. Джерела у вікні контексту (вмикай / вимикай)</div>
            <div class="toggle-list">
              ${sim.scenario.sources
                .map((src) => {
                  const km = KIND_META[src.kind] || KIND_META.noise;
                  const tokLabel =
                    src.kind === 'noise' && cState.compaction
                      ? `${Math.round(src.tokens * 0.12)} ток. (стиснуто з ${src.tokens})`
                      : `${src.tokens} ток.`;
                  return renderToggleItem({
                    action: 'context-source',
                    key: src.id,
                    checked: selectedSet.has(src.id),
                    variant: km.variant,
                    accent: 'var(--context)',
                    accentSoft: 'var(--context-soft)',
                    title: src.title,
                    desc: `${src.summary} · Дата: ${src.date} · ${tokLabel}`,
                    badge: km.badge,
                    badgeTone: km.tone
                  });
                })
                .join('')}
            </div>
          </div>

          <div>
            <div class="card-title" style="margin-bottom:8px">3. Інженерні техніки очищення контексту</div>
            <div class="toggle-list">
              ${renderToggleItem({
                action: 'context-option',
                key: 'compaction',
                checked: cState.compaction,
                accent: 'var(--context)',
                accentSoft: 'var(--context-soft)',
                title: 'Стиснення шуму (Compaction)',
                desc: 'Стискає довгі архіви та логи на ~88%, залишаючи лише суть',
                badge: 'Anthropic Best Practice',
                badgeTone: 'context'
              })}
              ${renderToggleItem({
                action: 'context-option',
                key: 'structuredDates',
                checked: cState.structuredDates,
                accent: 'var(--context)',
                accentSoft: 'var(--context-soft)',
                title: 'XML-розділювачі + явні дати джерел',
                desc: 'Допомагає моделі відрізнити новий документ від старого',
                badge: 'Метадані',
                badgeTone: 'info'
              })}
            </div>
          </div>
        </div>

        <!-- Right Attention Budget & Attributed Output -->
        <div class="lab-stack">
          <div class="card lab-stack">
            <!-- Attention Window Meter -->
            <div>
              <div class="card-header" style="margin-bottom:4px">
                <h4 class="card-title" style="font-size:0.94rem">Вікно контексту (Бюджет уваги)</h4>
                <span class="badge ${ws.contextRotLevel >= 45 ? 'badge-danger' : ws.signalRatio >= 80 ? 'badge-ok' : 'badge-warn'}">
                  ${ws.usedTokens} / ${ws.maxTokens} токенів (${ws.fillPercent}%)
                </span>
              </div>
              <div class="context-meter-bar" role="img" aria-label="Склад контекстного вікна">
                <div class="cm-seg cm-fresh" style="width:${pctFresh}%"></div>
                <div class="cm-seg cm-stale" style="width:${pctStale}%"></div>
                <div class="cm-seg cm-conflict" style="width:${pctConflict}%"></div>
                <div class="cm-seg cm-noise" style="width:${pctNoise}%"></div>
              </div>
              <div class="meter-legend">
                <span class="legend-item"><span class="legend-swatch cm-fresh"></span>Корисний сигнал (${ws.freshTokens})</span>
                <span class="legend-item"><span class="legend-swatch cm-stale"></span>Застаріле (${ws.staleTokens})</span>
                <span class="legend-item"><span class="legend-swatch cm-conflict"></span>Суперечливе (${ws.conflictTokens})</span>
                <span class="legend-item"><span class="legend-swatch cm-noise"></span>Шум (${ws.noiseTokens})</span>
              </div>
            </div>

            ${renderMetricsGrid([
              { label: 'Точність фактів', value: sim.metrics.accuracy, display: `${sim.metrics.accuracy}%` },
              { label: 'Ризик галюцинацій', value: sim.metrics.hallucinationRisk, display: `${sim.metrics.hallucinationRisk}%`, invert: true },
              { label: 'Сигнал / обсяг', value: sim.metrics.signalToNoise, display: `${sim.metrics.signalToNoise}%` },
              { label: 'Здоров\'я уваги', value: sim.metrics.attentionHealth, display: `${sim.metrics.attentionHealth}%` }
            ])}

            ${renderVerdict(sim.verdict)}

            ${renderXRayOutput(sim.responseSegments, 'Симульована відповідь AI із трасуванням джерел')}
          </div>
        </div>
      </div>

      ${renderExamplesAndPractice(AILab.ScenariosData.MODULE_EXAMPLES.context)}
      ${renderFooterNav(
        { id: 'prompt', shortTitle: 'Prompt Engineering' },
        { id: 'harness', shortTitle: 'Harness Engineering' }
      )}
    `;
  }

  AILab.ContextModule = { render };
})(typeof window !== 'undefined' ? window : globalThis);
