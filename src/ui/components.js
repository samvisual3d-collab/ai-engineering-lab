/**
 * Shared UI component helpers (pure HTML string builders + escaping).
 */
(function (root) {
  'use strict';

  const AILab = (root.AILab = root.AILab || {});

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function metricColor(val, invert) {
    const score = invert ? 100 - val : val;
    if (score >= 78) return 'var(--ok)';
    if (score >= 52) return 'var(--warn)';
    return 'var(--danger)';
  }

  function renderMetricsGrid(items) {
    return `
      <div class="metrics-grid">
        ${items
          .map((item) => {
            const pct = item.barPercent != null ? item.barPercent : item.value;
            const color = item.color || metricColor(pct, Boolean(item.invert));
            return `
              <div class="metric-box">
                <div class="metric-label">${esc(item.label)}</div>
                <div class="metric-val" style="color:${color}">${esc(item.display)}</div>
                <div class="metric-bar">
                  <div class="metric-bar-fill" style="width:${Math.max(4, Math.min(100, pct))}%;background:${color}"></div>
                </div>
              </div>
            `;
          })
          .join('')}
      </div>
    `;
  }

  function renderVerdict(verdict) {
    const icon =
      verdict.tone === 'optimal'
        ? AILab.Icons.checkCircle(18)
        : verdict.tone === 'mixed'
        ? AILab.Icons.alertTriangle(18)
        : AILab.Icons.xCircle(18);
    const titleColor =
      verdict.tone === 'optimal'
        ? '#15803d'
        : verdict.tone === 'mixed'
        ? '#a16207'
        : '#b91c1c';

    return `
      <div class="verdict-box tone-${esc(verdict.tone)}">
        <div class="verdict-title" style="color:${titleColor}">${icon}<span>${esc(verdict.headline)}</span></div>
        <div class="verdict-body">${esc(verdict.explanation)}</div>
        ${verdict.tip ? `<div class="verdict-tip">💡 Спробуй: ${esc(verdict.tip)}</div>` : ''}
      </div>
    `;
  }

  function renderXRayOutput(segments, title) {
    return `
      <div>
        <div class="card-header" style="margin-bottom:8px">
          <h4 class="card-title" style="font-size:0.9rem">${esc(title || 'Симульована відповідь AI (X-Ray розбір)')}</h4>
          <span class="badge badge-info">Симуляція</span>
        </div>
        <div class="xray-output">
          ${segments
            .map(
              (seg) => `
                <div class="xray-seg status-${esc(seg.status)}">
                  ${seg.sourceLabel ? `<div style="margin-bottom:4px"><span class="badge badge-neutral">${esc(seg.sourceLabel)}</span></div>` : ''}
                  <div>${esc(seg.text)}</div>
                  <div class="xray-seg-cause">↳ ${esc(seg.cause)}</div>
                </div>
              `
            )
            .join('')}
        </div>
      </div>
    `;
  }

  function renderToggleItem(opts) {
    const cls = ['toggle-item'];
    if (opts.checked) cls.push('is-on');
    if (opts.variant) cls.push(`is-${opts.variant}`);
    const style = opts.accent
      ? `style="--toggle-accent:${opts.accent};--toggle-bg:${opts.accentSoft || 'var(--prompt-soft)'}"`
      : '';
    return `
      <button type="button" class="${cls.join(' ')}" ${style} data-action="${esc(opts.action)}" data-key="${esc(opts.key)}" aria-pressed="${opts.checked ? 'true' : 'false'}">
        <div class="toggle-meta">
          <div class="toggle-title">
            <span>${esc(opts.title)}</span>
            ${opts.badge ? `<span class="badge badge-${esc(opts.badgeTone || 'neutral')}">${esc(opts.badge)}</span>` : ''}
          </div>
          ${opts.desc ? `<div class="toggle-desc">${esc(opts.desc)}</div>` : ''}
        </div>
        <div class="switch-track"><div class="switch-thumb"></div></div>
      </button>
    `;
  }

  function renderExamplesAndPractice(exampleBundle) {
    return `
      <div class="lab-stack" style="margin-top:20px">
        <div class="card">
          <div class="card-header">
            <div>
              <h3 class="card-title">Правильно vs Неправильно</h3>
              <p class="card-subtitle">Порівняй типову помилку та сучасний інженерний підхід</p>
            </div>
          </div>
          <div class="two-col">
            <div class="compare-card bad">
              <span class="badge badge-danger">✕ Неефективно</span>
              <h4 style="margin:8px 0 4px;font-size:0.94rem">${esc(exampleBundle.bad.title)}</h4>
              <div class="compare-code">${esc(exampleBundle.bad.code)}</div>
              <p style="margin:0;font-size:0.83rem;color:var(--ink-secondary)">${esc(exampleBundle.bad.why)}</p>
            </div>
            <div class="compare-card good">
              <span class="badge badge-ok">✓ Інженерний підхід</span>
              <h4 style="margin:8px 0 4px;font-size:0.94rem">${esc(exampleBundle.good.title)}</h4>
              <div class="compare-code">${esc(exampleBundle.good.code)}</div>
              <p style="margin:0;font-size:0.83rem;color:var(--ink-secondary)">${esc(exampleBundle.good.why)}</p>
            </div>
          </div>
        </div>

        <div class="card projector-hide">
          <div class="card-header">
            <div>
              <h3 class="card-title">Де це працює на практиці</h3>
              <p class="card-subtitle">Реальне застосування в навчанні, житті та професії</p>
            </div>
          </div>
          <div class="three-col">
            ${exampleBundle.practice
              .map(
                (p) => `
                  <div class="practice-card">
                    <span class="badge badge-neutral" style="margin-bottom:6px">${esc(p.domain)}</span>
                    <h4>${esc(p.title)}</h4>
                    <p>${esc(p.text)}</p>
                  </div>
                `
              )
              .join('')}
          </div>
        </div>
      </div>
    `;
  }

  function renderFooterNav(prevMod, nextMod) {
    return `
      <div class="module-footer-nav">
        <div>
          ${
            prevMod
              ? `<button type="button" class="btn btn-secondary" data-nav="${esc(prevMod.id)}">${AILab.Icons.arrowLeft(16)} ${esc(prevMod.shortTitle)}</button>`
              : '<span></span>'
          }
        </div>
        <div>
          ${
            nextMod
              ? `<button type="button" class="btn btn-primary" data-nav="${esc(nextMod.id)}">Далі: ${esc(nextMod.shortTitle)} ${AILab.Icons.arrowRight(16)}</button>`
              : ''
          }
        </div>
      </div>
    `;
  }

  AILab.UI = {
    esc,
    metricColor,
    renderMetricsGrid,
    renderVerdict,
    renderXRayOutput,
    renderToggleItem,
    renderExamplesAndPractice,
    renderFooterNav
  };
})(typeof window !== 'undefined' ? window : globalThis);
