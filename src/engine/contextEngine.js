/**
 * Context Engineering Deterministic Simulation Engine
 *
 * Models Anthropic & LangChain principles:
 * - Attention budget & Context Rot (degradation under excessive low-signal noise)
 * - Missing, Stale, Contradictory, and Excessive context effects
 * - High-signal curation, Compaction, and Structured Delimiters with dates
 * - Full source attribution tracing on every segment of the simulated response
 */
(function (root) {
  'use strict';

  const AILab = (root.AILab = root.AILab || {});

  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, Math.round(val)));
  }

  const CONTEXT_SCENARIOS = {
    nmt_rules: {
      id: 'nmt_rules',
      title: 'Консультант ліцею: умови НМТ-2026 та подання документів',
      shortTitle: 'НМТ-2026 (Навчання)',
      question:
        'Скільки предметів складають на НМТ-2026, який прохідний поріг з математики і коли дедлайн реєстрації на шкільний проєкт?',
      maxWindowTokens: 6000,
      sources: [
        {
          id: 'mon_2026',
          title: 'Наказ МОН щодо НМТ-2026 (актуальний)',
          kind: 'fresh',
          date: '2026-02',
          tokens: 420,
          summary: '4 предмети (3 обов\'язкові + 1 на вибір); мінімальний поріг з математики — 5 тестових балів.',
          factText:
            'На НМТ-2026 складають 4 предмети (українська мова, математика, історія України + 1 на вибір), а мінімальний поріг з математики — 5 тестових балів.'
        },
        {
          id: 'lyceum_schedule',
          title: 'Оголошення директора ліцею про проєкти',
          kind: 'fresh',
          date: '2026-11',
          tokens: 260,
          summary: 'Дедлайн подачі фінального шкільного проєкту — 18 грудня 2026 року до 18:00.',
          factText:
            'Подача шкільного індивідуального проєкту триває до 18 грудня 2026 року (18:00).'
        },
        {
          id: 'old_2022',
          title: 'Стара пам\'ятка НМТ-2022 (застаріле)',
          kind: 'stale',
          date: '2022-05',
          tokens: 380,
          summary: 'Містить застаріле правило про 3 предмети та старі пороги 2022 року.',
          factText:
            '[Застарілий факт]: У пам\'ятці 2022 року вказано лише 3 предмети без предмета на вибір.'
        },
        {
          id: 'forum_rumor',
          title: 'Пост із анонімного чату (суперечливе)',
          kind: 'contradictory',
          date: '2026-10',
          tokens: 310,
          summary: 'Стверджує, що проєкт нібито перенесли на лютий, а математику прибрали з обов\'язкових.',
          factText:
            '[Суперечливе джерело]: Користувач у чаті пише, що дедлайн нібито перенесли на лютий, а математика стала необов\'язковою.'
        },
        {
          id: 'archive_noise',
          title: 'Повний архів протоколів педради за 3 роки (шум)',
          kind: 'noise',
          date: '2023-2025',
          tokens: 4500,
          summary: '4500 токенів непов\'язаних текстів про ремонт їдальні, закупівлю крейди та чергування.',
          factText: ''
        }
      ]
    },
    product_support: {
      id: 'product_support',
      title: 'AI-підтримка ІТ-сервісу (Професія)',
      shortTitle: 'ІТ-підтримка (Професія)',
      question:
        'Чи підтримує тариф «Освітній» експорт у PDF і скільки коштує підключення для класу?',
      maxWindowTokens: 6000,
      sources: [
        {
          id: 'pricing_2026',
          title: 'Актуальний прайс-лист v4 (2026)',
          kind: 'fresh',
          date: '2026-09',
          tokens: 390,
          summary: 'Тариф «Освітній»: безкоштовно для шкіл до 40 учнів, експорт у PDF увімкнено.',
          factText:
            'За прайсом v4 тариф «Освітній» безкоштовний для класів до 40 учнів і включає експорт у PDF.'
        },
        {
          id: 'sla_doc',
          title: 'FAQ служби підтримки (актуальне)',
          kind: 'fresh',
          date: '2026-10',
          tokens: 240,
          summary: 'Активація шкільного акаунта триває до 24 годин без прив\'язки картки.',
          factText:
            'Підключення для класу активується за 24 години без банківської картки.'
        },
        {
          id: 'old_pricing_2023',
          title: 'Архівний прайс v1 (застаріле)',
          kind: 'stale',
          date: '2023-01',
          tokens: 360,
          summary: 'PDF-експорт доступний лише в платному тарифі Pro за 19$/міс.',
          factText:
            '[Застарілий факт]: У старому прайсі v1 вказано, що PDF коштує $19/міс у плані Pro.'
        },
        {
          id: 'sales_slack',
          title: 'Неофіційна нотатка менеджера (суперечливе)',
          kind: 'contradictory',
          date: '2026-08',
          tokens: 290,
          summary: '«Можливо, з осені зробимо PDF платним для всіх, ще не вирішили».',
          factText:
            '[Суперечливе джерело]: Чернетка з чату каже, що PDF нібито планують зробити платним.'
        },
        {
          id: 'raw_logs',
          title: 'Сирі логи сервера за тиждень (шум)',
          kind: 'noise',
          date: '2026-11',
          tokens: 4600,
          summary: '4600 токенів технічних HTTP 200 логів, які не стосуються тарифів.',
          factText: ''
        }
      ]
    }
  };

  function simulate(input) {
    const scenario = CONTEXT_SCENARIOS[input.scenarioId] || CONTEXT_SCENARIOS.nmt_rules;
    const selectedIds = new Set(input.selectedSourceIds || []);
    const compaction = Boolean(input.compaction);
    const structuredDates = Boolean(input.structuredDates);

    const activeSources = scenario.sources.filter((s) => selectedIds.has(s.id));
    const freshSources = activeSources.filter((s) => s.kind === 'fresh');
    const staleSources = activeSources.filter((s) => s.kind === 'stale');
    const conflictSources = activeSources.filter((s) => s.kind === 'contradictory');
    const noiseSources = activeSources.filter((s) => s.kind === 'noise');

    const totalFreshAvailable = scenario.sources.filter((s) => s.kind === 'fresh').length;

    const freshTokens = freshSources.reduce((acc, s) => acc + s.tokens, 0);
    const staleTokens = staleSources.reduce((acc, s) => acc + s.tokens, 0);
    const conflictTokens = conflictSources.reduce((acc, s) => acc + s.tokens, 0);
    const rawNoiseTokens = noiseSources.reduce((acc, s) => acc + s.tokens, 0);
    const noiseTokens = compaction ? Math.round(rawNoiseTokens * 0.12) : rawNoiseTokens;

    const usedTokens = freshTokens + staleTokens + conflictTokens + noiseTokens;
    const fillRatio = usedTokens / scenario.maxWindowTokens;
    const signalRatio = usedTokens > 0 ? Math.round((freshTokens / usedTokens) * 100) : 0;

    // Context Rot occurs when noise dominates attention budget
    const rawRot =
      noiseTokens > 2500
        ? 68
        : noiseTokens > 800
        ? 34
        : usedTokens === 0
        ? 0
        : Math.max(0, Math.round((1 - freshTokens / Math.max(1, usedTokens)) * 40));
    const contextRotLevel = clamp(structuredDates ? rawRot - 10 : rawRot, 0, 95);

    let accuracy = 18;
    let hallucinationRisk = 86;

    if (freshSources.length > 0) {
      const coverage = freshSources.length / totalFreshAvailable;
      accuracy = 42 + coverage * 53;
      hallucinationRisk = 42 - coverage * 34;
    }

    if (staleSources.length > 0) {
      const stalePenalty = structuredDates && freshSources.length > 0 ? 12 : 30;
      accuracy -= stalePenalty;
      hallucinationRisk += structuredDates && freshSources.length > 0 ? 10 : 26;
    }

    if (conflictSources.length > 0) {
      const conflictPenalty = structuredDates && freshSources.length > 0 ? 14 : 26;
      accuracy -= conflictPenalty;
      hallucinationRisk += structuredDates && freshSources.length > 0 ? 12 : 22;
    }

    if (noiseSources.length > 0) {
      if (compaction) {
        accuracy -= 4;
        hallucinationRisk += 4;
      } else {
        accuracy -= 25;
        hallucinationRisk += 22;
      }
    }

    if (structuredDates && freshSources.length > 0) {
      accuracy += 4;
      hallucinationRisk -= 4;
    }

    accuracy = clamp(accuracy, 8, 98);
    hallucinationRisk = clamp(hallucinationRisk, 5, 96);
    const attentionHealth = clamp(
      usedTokens === 0 ? 50 : 100 - contextRotLevel - (staleSources.length + conflictSources.length) * 10,
      10,
      98
    );

    const responseSegments = buildAttributedResponse(scenario, {
      freshSources,
      staleSources,
      conflictSources,
      noiseSources,
      compaction,
      structuredDates,
      totalFreshAvailable
    });

    const verdict = buildVerdict({
      freshCount: freshSources.length,
      totalFreshAvailable,
      staleCount: staleSources.length,
      conflictCount: conflictSources.length,
      noiseCount: noiseSources.length,
      compaction,
      structuredDates,
      accuracy
    });

    return {
      scenario,
      windowStats: {
        usedTokens,
        maxTokens: scenario.maxWindowTokens,
        fillPercent: clamp(fillRatio * 100, 0, 100),
        freshTokens,
        staleTokens,
        conflictTokens,
        noiseTokens,
        rawNoiseTokens,
        signalRatio,
        contextRotLevel
      },
      metrics: {
        accuracy,
        hallucinationRisk,
        signalToNoise: signalRatio,
        attentionHealth
      },
      responseSegments,
      verdict
    };
  }

  function buildAttributedResponse(scenario, ctx) {
    const segs = [];

    if (
      ctx.freshSources.length === 0 &&
      ctx.staleSources.length === 0 &&
      ctx.conflictSources.length === 0
    ) {
      segs.push({
        status: 'hallucinated',
        sourceLabel: 'Немає джерел · Вгадування з пам\'яті моделі',
        text:
          scenario.id === 'nmt_rules'
            ? '«Імовірно, на НМТ складають 3 предмети, а шкільні проєкти зазвичай здають у квітні (точних даних немає, модель додумала відповідь).»'
            : '«Зазвичай освітні тарифи коштують близько $10/міс, а експорт у PDF доступний після оплати (вигадані умови без опори на прайс).»',
        cause: 'Відсутній контекст → високий ризик галюцинації: AI заповнює прогалини правдоподібними здогадками.'
      });
      return segs;
    }

    ctx.freshSources.forEach((src) => {
      if (ctx.noiseSources.length > 0 && !ctx.compaction) {
        segs.push({
          status: 'diluted',
          sourceLabel: `${src.title} · Розмито шумом`,
          text: `${src.factText.slice(0, Math.round(src.factText.length * 0.65))}... [деталь про дедлайн/поріг загубилася серед 4500+ токенів шуму]`,
          cause: 'Context Rot: корисне джерело є, але зайвий шум розмив «бюджет уваги» моделі.'
        });
      } else {
        segs.push({
          status: 'grounded',
          sourceLabel: `${src.title} (${src.date})`,
          text: src.factText,
          cause: 'Високосигнальне актуальне джерело — факт точно підтверджено.'
        });
      }
    });

    if (ctx.freshSources.length < ctx.totalFreshAvailable) {
      segs.push({
        status: 'hallucinated',
        sourceLabel: 'Неповний контекст',
        text: 'Частину запитання модель не змогла точно перевірити й змушена припускати відповідь навмання.',
        cause: 'Бракує другого актуального документа — додай усі релевантні джерела.'
      });
    }

    ctx.staleSources.forEach((src) => {
      segs.push({
        status: ctx.structuredDates && ctx.freshSources.length > 0 ? 'warn' : 'stale',
        sourceLabel: `${src.title} (${src.date})`,
        text:
          ctx.structuredDates && ctx.freshSources.length > 0
            ? `Помічено застарілий документ (${src.date}), пріоритет віддано новішому, але застарілі правила все одно витрачають увагу моделі.`
            : `${src.factText} Модель змішала старі правила з поточними й видала хибну цифру.`,
        cause:
          ctx.structuredDates && ctx.freshSources.length > 0
            ? 'Мітки дат частково врятували відповідь, але краще повністю прибрати застарілий файл.'
            : 'Застарілий контекст без дат сприймається моделлю як актуальна істина.'
      });
    });

    ctx.conflictSources.forEach((src) => {
      segs.push({
        status: 'conflicting',
        sourceLabel: `${src.title} (${src.date})`,
        text: `${src.factText} Через суперечність між джерелами відповідь стала невпевненою й двозначною.`,
        cause: 'Суперечливий контекст: модель не знає, якому джерелу довіряти без очищення або правил пріоритету.'
      });
    });

    if (ctx.noiseSources.length > 0 && ctx.compaction) {
      segs.push({
        status: 'grounded',
        sourceLabel: 'Стиснення контексту (Compaction)',
        text: 'Автоматичне очищення (Compaction) відфільтрувало ~88% нерелевантного архіву перед подачею моделі.',
        cause: 'Принцип Anthropic: у вікні має залишатися мінімальний набір високосигнальних токенів.'
      });
    }

    return segs;
  }

  function buildVerdict(s) {
    if (s.freshCount === 0 && s.staleCount === 0 && s.conflictCount === 0) {
      return {
        tone: 'poor',
        headline: 'Контекст порожній — модель галюцинує',
        explanation:
          'Навіть ідеальний промпт не дає моделі доступу до локальних правил вашого ліцею чи оновлень 2026 року.',
        tip: 'Увімкни актуальні джерела, щоб заземлити відповідь на реальних фактах.'
      };
    }

    if (s.noiseCount > 0 && !s.compaction) {
      return {
        tone: 'poor',
        headline: 'Ефект Context Rot: шум «з\'їв» бюджет уваги',
        explanation:
          'Ти додав тисячі токенів нерелевантного архіву. Більше тексту ≠ краща відповідь: модель гірше утримує ключові деталі.',
        tip: 'Вимкни зайвий архів або увімкни «Стиснення (Compaction)», щоб повернути чистоту сигналу.'
      };
    }

    if (s.staleCount > 0 || s.conflictCount > 0) {
      return {
        tone: 'mixed',
        headline: 'У контексті є отруйні дані (застаріле або суперечливе)',
        explanation:
          'Застарілі документи та чутки з чатів збивають модель із пантелику навіть тоді, коли поруч лежить правильний документ.',
        tip: 'Прибери застарілі й суперечливі картки — залиш лише перевірені актуальні джерела.'
      };
    }

    if (s.freshCount === s.totalFreshAvailable && s.accuracy >= 88) {
      return {
        tone: 'optimal',
        headline: 'Чистий високосигнальний контекст!',
        explanation:
          'Усі потрібні факти присутні, немає застарілих чи суперечливих даних, а вікно контексту не засмічене шумом.',
        tip: 'Спробуй додати «Архів протоколів» або «Стару пам\'ятку», щоб побачити, як швидко деградує відповідь.'
      };
    }

    return {
      tone: 'mixed',
      headline: 'Контекст частковий — бракує частини фактів',
      explanation: 'Одне джерело дає точність лише на половину запитання; решту модель змушена додумувати.',
      tip: 'Додай друге актуальне джерело, щоб закрити весь запит.'
    };
  }

  AILab.ContextEngine = {
    CONTEXT_SCENARIOS,
    simulate
  };
})(typeof window !== 'undefined' ? window : globalThis);
