/**
 * Combined AI Laboratory Engine
 *
 * Unifies Prompt Engineering + Context Engineering + Harness Engineering
 * on the anchor mission: "AI-консультант ліцею: план підготовки до НМТ-2026 та розрахунок балу".
 * Identifies the weakest link (bottleneck layer) so students see that all three layers matter.
 */
(function (root) {
  'use strict';

  const AILab = (root.AILab = root.AILab || {});

  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, Math.round(val)));
  }

  const PRESETS = {
    bare_chat: {
      id: 'bare_chat',
      label: '1. Просто чат (без інженерії)',
      description: 'Розмитий запит, немає джерел, немає інструментів і перевірок.',
      config: {
        prompt: {
          modelType: 'standard',
          approach: 'instruction',
          clearGoal: false,
          successCriteria: false,
          outputFormat: false,
          microManagement: false
        },
        context: {
          freshRules2026: false,
          studentScores: false,
          staleRules2022: false,
          forumRumor: false,
          noiseArchive: false,
          compaction: false
        },
        harness: {
          calculatorTool: false,
          policyGuard: false,
          validator: false,
          retryLoop: false,
          stepBudget: false
        }
      }
    },
    good_prompt_bad_context: {
      id: 'good_prompt_bad_context',
      label: '2. Сильний промпт + брудний контекст',
      description: 'Показує: навіть відмінний промпт не рятує від застарілих даних і шуму.',
      config: {
        prompt: {
          modelType: 'reasoning',
          approach: 'goal',
          clearGoal: true,
          successCriteria: true,
          outputFormat: true,
          microManagement: false
        },
        context: {
          freshRules2026: true,
          studentScores: true,
          staleRules2022: true,
          forumRumor: true,
          noiseArchive: true,
          compaction: false
        },
        harness: {
          calculatorTool: true,
          policyGuard: true,
          validator: true,
          retryLoop: true,
          stepBudget: true
        }
      }
    },
    good_data_no_harness: {
      id: 'good_data_no_harness',
      label: '3. Чистий контекст, але без Harness',
      description: 'Модель знає правила, але помиляється в розрахунку й ніхто її не перевіряє.',
      config: {
        prompt: {
          modelType: 'reasoning',
          approach: 'goal',
          clearGoal: true,
          successCriteria: true,
          outputFormat: true,
          microManagement: false
        },
        context: {
          freshRules2026: true,
          studentScores: true,
          staleRules2022: false,
          forumRumor: false,
          noiseArchive: false,
          compaction: false
        },
        harness: {
          calculatorTool: false,
          policyGuard: false,
          validator: false,
          retryLoop: false,
          stepBudget: false
        }
      }
    },
    full_system: {
      id: 'full_system',
      label: '4. Збалансована AI-система',
      description: 'Goal-driven промпт + чистий контекст + контрольований Harness.',
      config: {
        prompt: {
          modelType: 'reasoning',
          approach: 'goal',
          clearGoal: true,
          successCriteria: true,
          outputFormat: true,
          microManagement: false
        },
        context: {
          freshRules2026: true,
          studentScores: true,
          staleRules2022: false,
          forumRumor: false,
          noiseArchive: false,
          compaction: false
        },
        harness: {
          calculatorTool: true,
          policyGuard: true,
          validator: true,
          retryLoop: true,
          stepBudget: true
        }
      }
    }
  };

  function simulate(config) {
    const p = config.prompt;
    const c = config.context;
    const h = config.harness;

    // 1. Prompt Layer Score
    let promptScore = 24;
    if (p.clearGoal) promptScore += 30;
    if (p.successCriteria) promptScore += 20;
    if (p.outputFormat) promptScore += 12;
    if (p.approach === 'goal' && p.modelType === 'reasoning') promptScore += 12;
    else if (p.approach === 'instruction' && p.modelType === 'standard') promptScore += 8;
    else promptScore += 4;
    if (p.microManagement) promptScore -= p.modelType === 'reasoning' ? 28 : 16;
    promptScore = clamp(promptScore, 10, 98);

    // 2. Context Layer Score
    let contextScore = 16;
    if (c.freshRules2026) contextScore += 42;
    if (c.studentScores) contextScore += 38;
    if (c.staleRules2022) contextScore -= 26;
    if (c.forumRumor) contextScore -= 22;
    if (c.noiseArchive && !c.compaction) contextScore -= 26;
    if (c.noiseArchive && c.compaction) contextScore -= 4;
    contextScore = clamp(contextScore, 8, 98);

    // 3. Harness Layer Score
    let harnessScore = 20;
    if (h.calculatorTool) harnessScore += 30;
    if (h.validator) harnessScore += 22;
    if (h.retryLoop && h.validator) harnessScore += 14;
    if (h.policyGuard) harnessScore += 8;
    if (h.stepBudget) harnessScore += 5;
    if (h.retryLoop && !h.stepBudget) harnessScore -= 6;
    harnessScore = clamp(harnessScore, 14, 98);

    // Overall system is strongly limited by the weakest link (bottleneck law!)
    const minScore = Math.min(promptScore, contextScore, harnessScore);
    const avgScore = (promptScore + contextScore + harnessScore) / 3;
    const overallScore = clamp(minScore * 0.55 + avgScore * 0.45, 10, 98);

    let bottleneck = null;
    if (minScore < 72) {
      if (promptScore === minScore) bottleneck = 'prompt';
      else if (contextScore === minScore) bottleneck = 'context';
      else bottleneck = 'harness';
    }

    const stages = [
      {
        layer: 'prompt',
        title: '1. Prompt (Керування наміром)',
        score: promptScore,
        status: promptScore >= 75 ? 'ok' : promptScore >= 50 ? 'warn' : 'error',
        summary: !p.clearGoal
          ? 'Немає чіткої мети — запит занадто загальний.'
          : p.microManagement
          ? 'Надмірний мікроменеджмент заважає моделі обрати кращий план.'
          : p.approach === 'goal' && p.modelType === 'reasoning'
          ? 'Goal-driven запит розкриває сильні сторони reasoning-моделі.'
          : 'Структурований запит із прийнятним рівнем контролю.'
      },
      {
        layer: 'context',
        title: '2. Context (Інформаційна база)',
        score: contextScore,
        status: contextScore >= 75 ? 'ok' : contextScore >= 50 ? 'warn' : 'error',
        summary:
          !c.freshRules2026 && !c.studentScores
            ? 'Порожнє вікно контексту — модель не знає ні правил 2026, ні балів учня.'
            : c.noiseArchive && !c.compaction
            ? 'Context Rot: 4500 токенів архівного шуму розмивають важливі факти.'
            : c.staleRules2022 || c.forumRumor
            ? 'У контексті є застарілі або суперечливі джерела — високий ризик хибних порад.'
            : !c.freshRules2026 || !c.studentScores
            ? 'Бракує частини актуальних даних (правил НМТ або пробних балів учня).'
            : 'Чистий високосигнальний контекст: актуальні правила + дані учня.'
      },
      {
        layer: 'harness',
        title: '3. Harness (Інструменти та перевірки)',
        score: harnessScore,
        status: harnessScore >= 75 ? 'ok' : harnessScore >= 50 ? 'warn' : 'error',
        summary:
          !h.calculatorTool && !h.validator
            ? 'Немає калькулятора й валідатора — арифметична помилка проходить до учня.'
            : !h.validator
            ? 'Є обчислення, але немає фінальної перевірки перед видачею відповіді.'
            : !h.retryLoop
            ? 'Валідатор перехоплює збій, але не запускає автовиправлення.'
            : 'Інструмент + перевірка + цикл виправлення гарантують надійність.'
      }
    ];

    const outputSegments = [];

    if (promptScore < 50) {
      outputSegments.push({
        status: 'bad',
        text: '«Ось загальні поради, як готуватися до екзаменів: повторюйте конспекти та відпочивайте.»',
        cause: 'Шар Prompt: не сформульовано мету й критерії персонального плану.'
      });
    } else if (contextScore < 55) {
      outputSegments.push({
        status: c.staleRules2022 || c.forumRumor ? 'stale' : 'hallucinated',
        text: c.staleRules2022
          ? '«За правилами НМТ (змішано 2022 і 2026) потрібно 3 предмети... Орієнтовний бал ~165 (дані неточні).»'
          : c.noiseArchive && !c.compaction
          ? '«План підготовки складено частково: серед 4500 токенів архіву втрачено пробний бал з математики.»'
          : '«Не маю ваших пробних балів та актуальних правил НМТ-2026, тому наводжу вигаданий приклад розрахунку.»',
        cause: 'Шар Context: проблема в даних — промпт не може компенсувати відсутній або брудний контекст.'
      });
    } else if (harnessScore < 60) {
      outputSegments.push({
        status: 'grounded',
        text: '«План підготовки враховує 4 предмети НМТ-2026 і ваші слабкі теми з пробного тесту.»',
        cause: 'Шари Prompt + Context спрацювали якісно.'
      });
      outputSegments.push({
        status: 'bad',
        text: '«Ваш прогнозований конкурсний бал: 168.5 — ви НЕ проходите на бюджет (помилка усної арифметики LLM; реальний бал — 175.9!).»',
        cause: 'Шар Harness: без калькулятора та валідатора тиха помилка в розрахунку зіпсувала рекомендацію.'
      });
    } else {
      outputSegments.push({
        status: 'strong',
        text: '«Персональний план на 6 тижнів (НМТ-2026, 4 предмети): фокус на історії України (165 → 180) та закріпленні математики (184).»',
        cause: 'Prompt + Context: чітка мета та чисті актуальні дані учня.'
      });
      outputSegments.push({
        status: 'strong',
        text: '«Конкурсний бал (перевірено калькулятором і валідатором): 175.9 балів — ви впевнено перевищуєте поріг 170.»',
        cause: 'Harness: точний інструмент + автоперевірка виключили арифметичну галюцинацію.'
      });
    }

    const bottleneckTitles = {
      prompt: 'Вузьке місце — шар Prompt Engineering',
      context: 'Вузьке місце — шар Context Engineering',
      harness: 'Вузьке місце — шар Harness Engineering'
    };

    const verdict =
      overallScore >= 82 && !bottleneck
        ? {
            tone: 'optimal',
            headline: 'Усі три шари працюють як єдина надійна AI-система!',
            explanation:
              'Prompt задає розумну ціль, Context дає чисті факти без шуму, а Harness гарантує точні обчислення і перевіряє результат.',
            tip: 'Спробуй вимкнути один із компонентів у будь-якому шарі, щоб побачити, як швидко з\'являється нове вузьке місце.'
          }
        : {
            tone: overallScore < 50 ? 'poor' : 'mixed',
            headline: bottleneck ? bottleneckTitles[bottleneck] : 'Систему можна посилити',
            explanation:
              'Надійність AI-системи визначається її найслабшим шаром. Навіть 98% на двох рівнях не компенсують провал на третьому.',
            tip:
              bottleneck === 'prompt'
                ? 'Перейди на вкладку «1. Prompt» — задай чітку ціль, критерії й прибери мікроменеджмент.'
                : bottleneck === 'context'
                ? 'Перейди на вкладку «2. Context» — додай актуальні дані 2026 і прибери застарілі/шумні джерела.'
                : 'Перейди на вкладку «3. Harness» — увімкни калькулятор, валідатор і цикл виправлення.'
          };

    return {
      scores: {
        prompt: promptScore,
        context: contextScore,
        harness: harnessScore,
        overall: overallScore
      },
      bottleneck,
      stages,
      outputSegments,
      verdict
    };
  }

  AILab.CombinedLabEngine = {
    PRESETS,
    simulate
  };
})(typeof window !== 'undefined' ? window : globalThis);
