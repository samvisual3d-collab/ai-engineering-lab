/**
 * Module 1: Overview — Interactive 3-Layer AI Engineering Architecture
 */
(function (root) {
  'use strict';

  const AILab = (root.AILab = root.AILab || {});

  function render(state) {
    const { esc } = AILab.UI;
    const stages = AILab.ScenariosData.OVERVIEW_EVOLUTION;
    const activeStage = stages[state.overviewStage] || stages[0];
    const matrix = AILab.ScenariosData.DECISION_MATRIX;

    return `
      <section class="module-hero" style="--hero-accent:linear-gradient(90deg, var(--prompt), var(--context), var(--harness))">
        <div class="hero-top">
          <div>
            <span class="hero-kicker kicker-prompt">${AILab.Icons.layers(14)} Модуль 1 · Вступ</span>
            <h2>Від звичайного чату до контрольованої AI-системи</h2>
            <p>
              Сучасна AI-інженерія тримається на трьох взаємопов'язаних шарах: <strong>Prompt</strong> керує метою,
              <strong>Context</strong> забезпечує точними фактами, а <strong>Harness</strong> дає інструменти й перевіряє результат.
            </p>
          </div>
        </div>
      </section>

      <div class="card" style="margin-bottom:20px">
        <div class="card-header">
          <div>
            <h3 class="card-title">Жива еволюція одного запиту (клікай по етапах)</h3>
            <p class="card-subtitle">Наскрізний приклад: «AI-помічник ліцею для підготовки до НМТ-2026»</p>
          </div>
          <span class="badge badge-${esc(activeStage.badgeTone)}">${esc(activeStage.badge)}</span>
        </div>

        <div class="evolution-tabs">
          ${stages
            .map(
              (st, idx) => `
                <button
                  type="button"
                  class="evo-btn ${idx === state.overviewStage ? 'active' : ''}"
                  style="--evo-color:${st.color};--evo-bg:${st.bg}"
                  data-action="overview-stage"
                  data-key="${idx}"
                >
                  <div class="evo-step-tag">${esc(st.stepTag)}</div>
                  <div class="evo-title">${esc(st.title)}</div>
                </button>
              `
            )
            .join('')}
        </div>

        <div class="two-col">
          <div style="background:var(--bg-subtle);border-radius:var(--radius-md);padding:16px;border:1px solid var(--border-subtle)">
            <div style="font-size:0.75rem;font-weight:800;text-transform:uppercase;color:var(--ink-muted);margin-bottom:6px">
              Що подаємо в систему
            </div>
            <div style="font-weight:600;color:var(--ink-primary);margin-bottom:10px">${esc(activeStage.question)}</div>
            <div style="font-size:0.84rem;color:var(--ink-secondary)">${esc(activeStage.whatHappens)}</div>
          </div>

          <div style="background:var(--bg-surface);border-radius:var(--radius-md);padding:16px;border:1.5px solid ${activeStage.color}">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
              <span style="font-size:0.75rem;font-weight:800;text-transform:uppercase;color:${activeStage.color}">
                Відповідь симуляції
              </span>
              <span class="badge badge-info">Симуляція</span>
            </div>
            <div style="font-size:0.93rem;font-weight:600;margin-bottom:10px">${esc(activeStage.aiOutput)}</div>
            <div style="font-size:0.82rem;color:var(--ink-secondary);padding-top:8px;border-top:1px solid var(--border-subtle)">
              <strong>Висновок:</strong> ${esc(activeStage.insight)}
            </div>
          </div>
        </div>
      </div>

      <div class="three-col" style="margin-bottom:20px">
        <div class="card" style="border-top:4px solid var(--prompt)">
          <span class="badge badge-prompt" style="margin-bottom:8px">1 · Prompt Engineering</span>
          <h3 style="margin:0 0 6px;font-size:1.02rem">Як ми ставимо завдання</h3>
          <p style="margin:0 0 12px;font-size:0.86rem;color:var(--ink-secondary)">
            Визначає ціль, критерії успіху та баланс між свободою моделі (<em>Goal-driven</em>) і суворими правилами (<em>Instruction-driven</em>).
          </p>
          <button type="button" class="btn btn-secondary" style="width:100%" data-nav="prompt">
            Відкрити Prompt Lab ${AILab.Icons.arrowRight(15)}
          </button>
        </div>

        <div class="card" style="border-top:4px solid var(--context)">
          <span class="badge badge-context" style="margin-bottom:8px">2 · Context Engineering</span>
          <h3 style="margin:0 0 6px;font-size:1.02rem">Що саме «бачить» модель</h3>
          <p style="margin:0 0 12px;font-size:0.86rem;color:var(--ink-secondary)">
            Керує вікном контексту: дає актуальні факти, прибирає застаріле й суперечливе та захищає від <em>Context Rot</em>.
          </p>
          <button type="button" class="btn btn-secondary" style="width:100%" data-nav="context">
            Відкрити Context Lab ${AILab.Icons.arrowRight(15)}
          </button>
        </div>

        <div class="card" style="border-top:4px solid var(--harness)">
          <span class="badge badge-harness" style="margin-bottom:8px">3 · Harness Engineering</span>
          <h3 style="margin:0 0 6px;font-size:1.02rem">У чому працює модель</h3>
          <p style="margin:0 0 12px;font-size:0.86rem;color:var(--ink-secondary)">
            Оточує AI інструментами, правилами безпеки (<em>Guides</em>), автоперевірками та циклом виправлення помилок (<em>Sensors</em>).
          </p>
          <button type="button" class="btn btn-secondary" style="width:100%" data-nav="harness">
            Відкрити Harness Lab ${AILab.Icons.arrowRight(15)}
          </button>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <div>
            <h3 class="card-title">Шпаргалка інженера: який шар потрібен саме зараз?</h3>
            <p class="card-subtitle">Не переписуй промпт 10 разів, якщо проблема насправді в контексті чи відсутності перевірок</p>
          </div>
        </div>
        <div style="overflow-x:auto">
          <table class="clean-table">
            <thead>
              <tr>
                <th>Симптом збою AI</th>
                <th>Рівень проблеми</th>
                <th>Інженерне рішення</th>
              </tr>
            </thead>
            <tbody>
              ${matrix
                .map(
                  (row) => `
                    <tr>
                      <td><strong>${esc(row.symptom)}</strong></td>
                      <td><span class="badge badge-${esc(row.accent)}">${esc(row.layer)}</span></td>
                      <td>${esc(row.action)}</td>
                    </tr>
                  `
                )
                .join('')}
            </tbody>
          </table>
        </div>
      </div>

      ${AILab.UI.renderFooterNav(null, { id: 'prompt', shortTitle: 'Prompt Engineering' })}
    `;
  }

  AILab.OverviewModule = { render };
})(typeof window !== 'undefined' ? window : globalThis);
