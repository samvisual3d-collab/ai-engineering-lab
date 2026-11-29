/**
 * Module 6: Diagnostic Knowledge Check & Live Repair Challenges
 *
 * 4 Root-Cause Diagnosis questions + 4 Live Interactive System Repair labs.
 */
(function (root) {
  'use strict';

  const AILab = (root.AILab = root.AILab || {});

  function renderInteractiveFixControls(task, fixState) {
    const { renderToggleItem, renderMetricsGrid } = AILab.UI;

    if (task.engine === 'prompt') {
      const sim = AILab.provider.runPrompt(fixState);
      return {
        sim,
        html: `
          <div class="lab-stack" style="margin-top:12px">
            <div class="segmented">
              <button type="button" class="segmented-btn ${fixState.approach === 'goal' ? 'active' : ''}" data-action="fix-prompt-approach" data-key="goal">Goal-driven</button>
              <button type="button" class="segmented-btn ${fixState.approach === 'instruction' ? 'active' : ''}" data-action="fix-prompt-approach" data-key="instruction">Instruction-driven</button>
            </div>
            <div class="two-col">
              ${renderToggleItem({ action: 'fix-prompt-toggle', key: 'clearGoal', checked: fixState.controls.clearGoal, title: 'Чітка ціль' })}
              ${renderToggleItem({ action: 'fix-prompt-toggle', key: 'successCriteria', checked: fixState.controls.successCriteria, title: 'Критерії успіху' })}
              ${renderToggleItem({ action: 'fix-prompt-toggle', key: 'outputFormat', checked: fixState.controls.outputFormat, title: 'Явний формат / JSON-схема' })}
              ${renderToggleItem({ action: 'fix-prompt-toggle', key: 'microManagement', checked: fixState.controls.microManagement, variant: 'danger', title: 'Жорсткий мікроменеджмент' })}
              ${renderToggleItem({ action: 'fix-prompt-toggle', key: 'legacyCoT', checked: fixState.controls.legacyCoT, variant: 'warning', title: 'Legacy «Думай крок за кроком»' })}
              ${renderToggleItem({ action: 'fix-prompt-toggle', key: 'excessiveExamples', checked: fixState.controls.excessiveExamples, variant: 'warning', title: '5+ однотипних прикладів' })}
            </div>
            ${renderMetricsGrid([
              { label: 'Якість', value: sim.metrics.quality, display: `${sim.metrics.quality}%` },
              { label: 'Гнучкість', value: sim.metrics.flexibility, display: `${sim.metrics.flexibility}%` },
              { label: 'Формат', value: sim.metrics.formatCompliance, display: `${sim.metrics.formatCompliance}%` },
              { label: 'Токени', value: Math.min(100, Math.round((sim.metrics.tokenCost / 420) * 100)), display: `${sim.metrics.tokenCost}`, invert: true }
            ])}
          </div>
        `
      };
    }

    if (task.engine === 'context') {
      const sim = AILab.provider.runContext(fixState);
      const selected = new Set(fixState.selectedSourceIds);
      return {
        sim,
        html: `
          <div class="lab-stack" style="margin-top:12px">
            <div class="two-col">
              ${sim.scenario.sources
                .map((src) =>
                  renderToggleItem({
                    action: 'fix-context-source',
                    key: src.id,
                    checked: selected.has(src.id),
                    accent: 'var(--context)',
                    accentSoft: 'var(--context-soft)',
                    variant: src.kind === 'stale' ? 'danger' : src.kind === 'contradictory' || src.kind === 'noise' ? 'warning' : '',
                    title: src.title,
                    desc: `${src.tokens} ток.`
                  })
                )
                .join('')}
              ${renderToggleItem({
                action: 'fix-context-opt',
                key: 'compaction',
                checked: fixState.compaction,
                accent: 'var(--context)',
                accentSoft: 'var(--context-soft)',
                title: 'Стиснення шуму (Compaction)'
              })}
            </div>
            ${renderMetricsGrid([
              { label: 'Точність', value: sim.metrics.accuracy, display: `${sim.metrics.accuracy}%` },
              { label: 'Ризик галюцинацій', value: sim.metrics.hallucinationRisk, display: `${sim.metrics.hallucinationRisk}%`, invert: true },
              { label: 'Сигнал / обсяг', value: sim.metrics.signalToNoise, display: `${sim.metrics.signalToNoise}%` },
              { label: 'Увага', value: sim.metrics.attentionHealth, display: `${sim.metrics.attentionHealth}%` }
            ])}
          </div>
        `
      };
    }

    // harness
    const sim = AILab.provider.runHarness(fixState);
    return {
      sim,
      html: `
        <div class="lab-stack" style="margin-top:12px">
          <div class="two-col">
            ${renderToggleItem({ action: 'fix-harness-toggle', key: 'toolAccess', checked: fixState.toolAccess, accent: 'var(--harness)', accentSoft: 'var(--harness-soft)', title: 'Інструменти (Тест-раннер)' })}
            ${renderToggleItem({ action: 'fix-harness-toggle', key: 'policyGuard', checked: fixState.policyGuard, accent: 'var(--harness)', accentSoft: 'var(--harness-soft)', title: 'Правила безпеки (Policy Guard)' })}
            ${renderToggleItem({ action: 'fix-harness-toggle', key: 'stepBudget', checked: fixState.stepBudget, accent: 'var(--harness)', accentSoft: 'var(--harness-soft)', title: 'Ліміт кроків (макс. 4)' })}
            ${renderToggleItem({ action: 'fix-harness-toggle', key: 'outputValidator', checked: fixState.outputValidator, accent: 'var(--harness)', accentSoft: 'var(--harness-soft)', title: 'Валідатор / автотести' })}
            ${renderToggleItem({ action: 'fix-harness-toggle', key: 'retryLoop', checked: fixState.retryLoop, accent: 'var(--harness)', accentSoft: 'var(--harness-soft)', title: 'Цикл самовиправлення (Retry)' })}
            ${renderToggleItem({ action: 'fix-harness-toggle', key: 'humanApproval', checked: fixState.humanApproval, accent: 'var(--harness)', accentSoft: 'var(--harness-soft)', title: 'Підтвердження людиною' })}
          </div>
          ${renderMetricsGrid([
            { label: 'Надійність', value: sim.metrics.reliability, display: `${sim.metrics.reliability}%` },
            { label: 'Безпека', value: sim.metrics.safety, display: `${sim.metrics.safety}%` },
            { label: 'Ефективність', value: sim.metrics.efficiency, display: `${sim.metrics.efficiency}%` },
            { label: 'Статус', value: sim.outcome === 'verified_success' ? 100 : 25, display: sim.outcome === 'verified_success' ? 'OK' : 'Збій' }
          ])}
        </div>
      `
    };
  }

  function render(state) {
    const { esc, renderFooterNav } = AILab.UI;
    const tasks = AILab.ChallengesData;
    const cState = state.challenge;
    const idx = cState.currentIndex;
    const task = tasks[idx] || tasks[0];

    const solvedCount = tasks.filter((t) => cState.results[t.id] === true).length;
    const totalCount = tasks.length;

    let bodyHtml = '';
    if (task.type === 'diagnosis') {
      const picked = cState.pickedOptions[task.id];
      const answered = Boolean(picked);
      const isRight = picked === task.correctId;

      bodyHtml = `
        <div style="font-weight:700;margin-top:12px">${esc(task.question)}</div>
        <div class="quiz-options">
          ${task.options
            .map((opt) => {
              let cls = 'quiz-opt-btn';
              if (answered && opt.id === task.correctId) cls += ' selected-correct';
              else if (answered && opt.id === picked && opt.id !== task.correctId) cls += ' selected-wrong';
              return `
                <button
                  type="button"
                  class="${cls}"
                  data-action="challenge-pick"
                  data-key="${esc(opt.id)}"
                >${esc(opt.label)}</button>
              `;
            })
            .join('')}
        </div>
        ${
          answered
            ? `
              <div class="verdict-box ${isRight ? 'tone-optimal' : 'tone-poor'}" style="margin-top:14px">
                <div class="verdict-title" style="color:${isRight ? '#15803d' : '#b91c1c'}">
                  ${isRight ? AILab.Icons.checkCircle(18) : AILab.Icons.xCircle(18)}
                  <span>${isRight ? 'Правильний діагноз!' : 'Не зовсім — розберімо причину'}</span>
                </div>
                <div class="verdict-body">${esc(task.explanation)}</div>
              </div>
            `
            : ''
        }
      `;
    } else {
      const fixState = cState.fixStates[task.id];
      const rendered = renderInteractiveFixControls(task, fixState);
      const passed = task.check(rendered.sim);

      bodyHtml = `
        <div style="margin-top:10px;padding:10px 12px;border-radius:var(--radius-sm);background:var(--info-soft);border:1px solid var(--info-border);font-size:0.86rem">
          <strong>Критерій виконання:</strong> ${esc(task.goalHint)}
        </div>
        ${rendered.html}
        <div style="margin-top:14px;display:flex;align-items:center;gap:12px;flex-wrap:wrap">
          <button type="button" class="btn btn-primary" data-action="challenge-verify-fix">
            ${AILab.Icons.checkCircle(16)} Перевірити конфігурацію
          </button>
          ${
            cState.results[task.id] === true
              ? `<span class="badge badge-ok">✓ Зараховано!</span>`
              : cState.results[task.id] === false
              ? `<span class="badge badge-danger">✕ Ще не досягнуто критерію — змінюй перемикачі та перевір ще раз</span>`
              : ''
          }
        </div>
        ${
          passed && cState.results[task.id] === true
            ? `
              <div class="verdict-box tone-optimal" style="margin-top:12px">
                <div class="verdict-title" style="color:#15803d">${AILab.Icons.checkCircle(18)} <span>Систему успішно полагоджено!</span></div>
                <div class="verdict-body">${esc(task.successMessage)}</div>
              </div>
            `
            : ''
        }
      `;
    }

    const levelLabel =
      solvedCount >= 7
        ? 'AI Systems Architect (Високий рівень)'
        : solvedCount >= 5
        ? 'AI Engineer Practice (Достатній рівень)'
        : 'Дослідник-початківець (Продовжуй експерименти)';

    return `
      <section class="module-hero" style="--hero-accent:var(--ok)">
        <span class="hero-kicker kicker-challenge">${AILab.Icons.checkCircle(14)} Модуль 6 · Перевірка знань</span>
        <h2>Діагностичний челендж: «Полагодь зламаний AI»</h2>
        <p>
          Замість зазубрювання термінів — 4 кейси на діагностику збою та 4 живі міні-лабораторії, де потрібно
          самостійно налаштувати Prompt, Context або Harness до проходження інженерних критеріїв.
        </p>
      </section>

      <!-- Progress Selector Bar -->
      <div class="card" style="margin-bottom:18px">
        <div class="card-header" style="margin-bottom:10px">
          <div>
            <h3 class="card-title">Прогрес челенджу: ${solvedCount} / ${totalCount}</h3>
            <p class="card-subtitle">Поточний рівень: <strong>${esc(levelLabel)}</strong></p>
          </div>
          <button type="button" class="btn btn-secondary" data-action="challenge-reset">
            ${AILab.Icons.refresh(15)} Почати заново
          </button>
        </div>
        <div class="segmented" style="width:100%">
          ${tasks
            .map((t, i) => {
              const r = cState.results[t.id];
              const mark = r === true ? '✓ ' : r === false ? '✕ ' : '';
              return `
                <button
                  type="button"
                  class="segmented-btn ${i === idx ? 'active' : ''}"
                  data-action="challenge-goto"
                  data-key="${i}"
                >${mark}${i + 1}. ${t.type === 'diagnosis' ? 'Діагноз' : 'Ремонт'}</button>
              `;
            })
            .join('')}
        </div>
      </div>

      <!-- Active Challenge Card -->
      <div class="card">
        <div class="card-header">
          <div>
            <span class="badge ${task.type === 'diagnosis' ? 'badge-prompt' : 'badge-ok'}" style="margin-bottom:6px">${esc(task.tag)}</span>
            <h3 class="card-title" style="font-size:1.12rem">${esc(task.title)}</h3>
          </div>
        </div>

        <div style="padding:12px 14px;background:var(--bg-subtle);border-radius:var(--radius-md);border:1px solid var(--border-subtle);font-size:0.92rem">
          ${esc(task.scenario)}
        </div>

        ${bodyHtml}

        <div style="margin-top:18px;padding-top:14px;border-top:1px solid var(--border-subtle);display:flex;justify-content:space-between;gap:10px">
          <button type="button" class="btn btn-secondary" ${idx === 0 ? 'disabled' : ''} data-action="challenge-goto" data-key="${Math.max(0, idx - 1)}">
            ${AILab.Icons.arrowLeft(15)} Попереднє
          </button>
          <button type="button" class="btn btn-primary" ${idx === totalCount - 1 ? 'disabled' : ''} data-action="challenge-goto" data-key="${Math.min(totalCount - 1, idx + 1)}">
            Наступне завдання ${AILab.Icons.arrowRight(15)}
          </button>
        </div>
      </div>

      ${renderFooterNav({ id: 'combined', shortTitle: 'Спільна AI Laboratory' }, null)}
    `;
  }

  AILab.ChallengeModule = { render };
})(typeof window !== 'undefined' ? window : globalThis);
