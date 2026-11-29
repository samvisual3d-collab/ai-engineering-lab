/**
 * Harness Engineering Deterministic Simulation Engine
 *
 * Models OpenAI ("Harness engineering"), Anthropic ("Building effective agents" &
 * "Effective harnesses for long-running agents"), and Martin Fowler ("Guides + Sensors"):
 * - Agent = Model + Harness
 * - Guides (feedforward): Tools, Policy Guardrails, Step/Token Budget
 * - Sensors (feedback): Output Validator / Tests, Retry Self-Correction Loop, Human Approval
 * - Principle of simplicity: warns against over-engineering simple tasks
 */
(function (root) {
  'use strict';

  const AILab = (root.AILab = root.AILab || {});

  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, Math.round(val)));
  }

  const HARNESS_SCENARIOS = {
    nmt_calculator: {
      id: 'nmt_calculator',
      title: 'Розрахунок конкурсного балу НМТ та перевірка допуску',
      shortTitle: 'Бал НМТ (точність + перевірка)',
      complexity: 'high',
      taskPrompt:
        'Обчисли конкурсний бал вступника (Укр: 172 × 0.3, Мат: 184 × 0.4, Іст: 165 × 0.2, Англ: 178 × 0.1) і перевір, чи проходить він поріг 170 на бюджет.',
      trueResult: '175.9 балів (проходить поріг 170)',
      hallucinatedResult: '169.4 балів (помилка в усному множенні LLM → хибна відмова!)'
    },
    code_autofix: {
      id: 'code_autofix',
      title: 'Виправлення багу в шкільному JS-тренажері (Агент-розробник)',
      shortTitle: 'Виправлення коду (Тести + Retry)',
      complexity: 'high',
      taskPrompt:
        'Знайди помилку в функції підрахунку оцінки за тест і виправ її, не зламавши інші модулі.',
      trueResult: 'Функція виправлена, 12/12 автотестів пройдено',
      hallucinatedResult: 'Правка зламала підрахунок порожніх відповідей (баг потрапив у продакшн)'
    },
    simple_summary: {
      id: 'simple_summary',
      title: 'Короткий переказ 1 абзацу з підручника історії (Проста задача)',
      shortTitle: 'Простий переказ (Перевірка на over-engineering)',
      complexity: 'low',
      taskPrompt: 'Сформулюй 3 головні тези з одного абзацу конспекту.',
      trueResult: '3 чіткі тези за 0.8 сек',
      hallucinatedResult: ''
    }
  };

  function simulate(input) {
    const scenario = HARNESS_SCENARIOS[input.scenarioId] || HARNESS_SCENARIOS.nmt_calculator;
    const cfg = {
      toolAccess: Boolean(input.toolAccess),
      policyGuard: Boolean(input.policyGuard),
      stepBudget: Boolean(input.stepBudget),
      outputValidator: Boolean(input.outputValidator),
      retryLoop: Boolean(input.retryLoop),
      humanApproval: Boolean(input.humanApproval)
    };

    const enabledCount = Object.values(cfg).filter(Boolean).length;
    const trace = [];
    let stepNum = 1;

    const addStep = (actor, kind, title, detail, status, nodeId) => {
      trace.push({ step: stepNum++, actor, kind, title, detail, status, nodeId });
    };

    // Low-complexity scenario demonstrates Anthropic's "Start Simple" principle
    if (scenario.complexity === 'low') {
      addStep(
        'Запит',
        'input',
        'Отримано просту текстову задачу',
        scenario.taskPrompt,
        'info',
        'input'
      );

      if (cfg.policyGuard) {
        addStep(
          'Guide · Правила',
          'guide',
          'Перевірка політик безпеки',
          'Загроз не виявлено (+0.2 с).',
          'info',
          'guides'
        );
      }

      addStep(
        'AI-модель',
        'model',
        'Генерація 3 коротких тез',
        'Модель одразу сформувала коректний переказ без жодних помилок.',
        'ok',
        'model'
      );

      if (cfg.toolAccess) {
        addStep(
          'Guide · Інструменти',
          'guide',
          'Зайвий виклик інструментів',
          'Інструменти не знадобилися для переказу одного абзацу (+0.6 с витрачено марно).',
          'warn',
          'tools'
        );
      }

      if (cfg.outputValidator) {
        addStep(
          'Sensor · Валідатор',
          'sensor',
          'Додаткова перевірка формату',
          '3 пункти на місці (+0.4 с).',
          'ok',
          'sensors'
        );
      }

      if (cfg.humanApproval) {
        addStep(
          'Sensor · Людина',
          'sensor',
          'Очікування підтвердження вчителя/учня',
          'Система зупинилася і чекає кліку на тривіальній задачі (+5 с затримки).',
          'warn',
          'sensors'
        );
      }

      const overEngineered = enabledCount >= 3;
      const reliability = clamp(88 + (cfg.outputValidator ? 6 : 0), 80, 96);
      const latencySec = Number((0.8 + enabledCount * 0.85 + (cfg.humanApproval ? 4 : 0)).toFixed(1));
      const efficiency = clamp(96 - enabledCount * 15, 22, 96);

      return {
        scenario,
        config: cfg,
        trace,
        outcome: overEngineered ? 'over_engineered' : 'verified_success',
        finalOutput: scenario.trueResult,
        metrics: {
          reliability,
          safety: clamp(82 + (cfg.policyGuard ? 14 : 0), 70, 98),
          efficiency,
          latencySec
        },
        nodeStates: {
          input: 'passed',
          guides: cfg.policyGuard || cfg.stepBudget ? 'passed' : 'idle',
          model: 'passed',
          tools: cfg.toolAccess ? 'warn' : 'idle',
          sensors: cfg.outputValidator || cfg.humanApproval ? 'passed' : 'idle'
        },
        verdict: overEngineered
          ? {
              tone: 'mixed',
              headline: 'Over-engineering: занадто важкий Harness для простої задачі',
              explanation:
                'За рекомендаціями Anthropic («Building Effective Agents»), не варто будувати складний агентний конвеєр там, де звичайний запит уже дає відмінний результат. Зайві вузли лише додають затримку й вартість.',
              tip: 'Вимкни зайві інструменти й ручне підтвердження — залиш легку конфігурацію.'
            }
          : {
              tone: 'optimal',
              headline: 'Принцип простоти дотримано!',
              explanation:
                'Для простого переказу мінімальна конфігурація працює швидко, дешево й без втрати якості.',
              tip: 'А тепер перемкнися на «Бал НМТ» або «Виправлення коду» — там без Harness система зламається!'
            }
      };
    }

    // High-complexity scenarios (nmt_calculator / code_autofix)
    addStep('Запит', 'input', 'Запуск складної задачі', scenario.taskPrompt, 'info', 'input');

    if (cfg.policyGuard) {
      addStep(
        'Guide · Правила',
        'guide',
        'Активовано обмеження (Policy Guard)',
        scenario.id === 'nmt_calculator'
          ? 'Заборонено рахувати «в умі» без формули та вигадувати вагові коефіцієнти.'
          : 'Дозволено редагувати лише файл score.js; заборонено видаляти тести.',
        'ok',
        'guides'
      );
    }

    if (cfg.stepBudget) {
      addStep(
        'Guide · Ліміт кроків',
        'guide',
        'Встановлено бюджет: макс. 4 кроки',
        'Запобігає нескінченному зацикленню агента й перевитраті токенів.',
        'ok',
        'guides'
      );
    }

    // Step: Model first attempt
    if (cfg.toolAccess) {
      addStep(
        'AI-модель → Інструмент',
        'tool',
        scenario.id === 'nmt_calculator'
          ? 'Виклик зовнішнього калькулятора (Python/Math)'
          : 'Модель внесла правку і запустила тест-раннер',
        scenario.id === 'nmt_calculator'
          ? 'Калькулятор повернув точне значення: 172×0.3 + 184×0.4 + 165×0.2 + 178×0.1 = 175.9.'
          : 'Тест-раннер перевірив 12 сценаріїв: 11 пройдено, 1 впав на порожньому масиві (edge case).',
        scenario.id === 'code_autofix' ? 'warn' : 'ok',
        'tools'
      );
    } else {
      addStep(
        'AI-модель (без інструментів)',
        'model',
        'Спроба виконати задачу суто текстом',
        scenario.id === 'nmt_calculator'
          ? 'Модель порахувала приблизно в тексті й помилилася: отримала 169.4 замість 175.9!'
          : 'Модель переписала функцію «на око» без запуску тестів і пропустила крайовий випадок.',
        'error',
        'model'
      );
    }

    // Sensors evaluation
    let outcome = 'silent_failure';
    let finalOutput = scenario.hallucinatedResult;
    let sensorNodeState = 'idle';

    const hasFirstAttemptBug = !cfg.toolAccess || scenario.id === 'code_autofix';

    if (cfg.outputValidator) {
      if (hasFirstAttemptBug) {
        addStep(
          'Sensor · Валідатор',
          'sensor',
          'Автоперевірка перехопила помилку!',
          !cfg.toolAccess
            ? 'Контрольна перевірка виявила розбіжність суми/рішення — сирий результат НЕ допущено до користувача.'
            : 'Автотест #12 виявив помилку на порожньому масиві та сформував точний лог помилки.',
          'warn',
          'sensors'
        );

        if (cfg.retryLoop) {
          addStep(
            'Sensor · Самовиправлення (Retry)',
            'retry',
            cfg.stepBudget
              ? 'Ітерація 2/4: модель отримала фідбек від валідатора і виправила збій'
              : 'Повторна спроба: модель виправила збій (ризик зациклення без ліміту кроків!)',
            scenario.id === 'nmt_calculator'
              ? cfg.toolAccess
                ? 'Результат 175.9 підтверджено повторно, статус допуску «Проходить».'
                : 'Модель перерахувала вираз по кроках під контролем валідатора та виправила значення на 175.9.'
              : 'Додано перевірку `if (!answers.length) return 0;` → усі 12/12 тестів зелені!',
            'ok',
            'sensors'
          );
          outcome = 'verified_success';
          finalOutput = scenario.trueResult;
          sensorNodeState = 'passed';
        } else {
          addStep(
            'Зупинка без автовиправлення',
            'sensor',
            'Помилку заблоковано, але цикл виправлення вимкнено',
            'Користувач отримав чесне попередження замість хибної відповіді, проте задача не завершена автоматично.',
            'warn',
            'sensors'
          );
          outcome = 'blocked_error';
          finalOutput = 'Заблоковано валідатором: виявлено помилку, потрібне виправлення.';
          sensorNodeState = 'passed';
        }
      } else {
        addStep(
          'Sensor · Валідатор',
          'sensor',
          'Автоперевірка пройдена з першої спроби',
          'Формат, діапазон балів (100–200) і логіка порогу 170 підтверджені.',
          'ok',
          'sensors'
        );
        outcome = 'verified_success';
        finalOutput = scenario.trueResult;
        sensorNodeState = 'passed';
      }
    } else if (cfg.toolAccess && scenario.id === 'nmt_calculator') {
      // Calculator gave exact math, but no validator checked formatting/policy
      outcome = 'unverified_ok';
      finalOutput = `${scenario.trueResult} (обчислено інструментом, але без фінальної валідації)`;
    } else {
      addStep(
        'Фінал без перевірок',
        'error',
        'Тихий збій (Silent Failure) потрапив до користувача!',
        'Оскільки валідатор вимкнено, система впевнено показала помилковий результат як правильний.',
        'error',
        'sensors'
      );
      outcome = 'silent_failure';
      finalOutput = scenario.hallucinatedResult;
      sensorNodeState = 'failed';
    }

    if (cfg.humanApproval && outcome !== 'silent_failure') {
      addStep(
        'Sensor · Human-in-the-loop',
        'sensor',
        'Фінальне підтвердження людиною',
        'Перед збереженням/відправкою результату система показує короткий звіт і чекає схвалення.',
        'ok',
        'sensors'
      );
    }

    // Metrics computation
    let reliability = 22;
    if (cfg.toolAccess) reliability += 34;
    if (cfg.outputValidator) reliability += 24;
    if (cfg.retryLoop && cfg.outputValidator) reliability += 16;
    if (cfg.policyGuard) reliability += 4;
    if (outcome === 'silent_failure') reliability = Math.min(reliability, 32);

    let safety = 30;
    if (cfg.policyGuard) safety += 26;
    if (cfg.stepBudget) safety += 18;
    if (cfg.outputValidator) safety += 16;
    if (cfg.humanApproval) safety += 10;

    const latencySec = Number(
      (1.1 + (cfg.toolAccess ? 0.5 : 0) + (cfg.outputValidator ? 0.4 : 0) + (cfg.retryLoop && hasFirstAttemptBug ? 1.0 : 0) + (cfg.humanApproval ? 2.5 : 0)).toFixed(1)
    );
    const efficiency = clamp(92 - (cfg.humanApproval ? 14 : 0) - (!cfg.stepBudget && cfg.retryLoop ? 18 : 0) - Math.max(0, latencySec - 2) * 5, 35, 95);

    const verdict = buildVerdict(outcome, cfg, scenario);

    return {
      scenario,
      config: cfg,
      trace,
      outcome,
      finalOutput,
      metrics: {
        reliability: clamp(reliability, 15, 99),
        safety: clamp(safety, 20, 99),
        efficiency,
        latencySec
      },
      nodeStates: {
        input: 'passed',
        guides: cfg.policyGuard || cfg.stepBudget ? 'passed' : 'idle',
        model: !cfg.toolAccess ? 'failed' : 'passed',
        tools: cfg.toolAccess ? 'passed' : 'idle',
        sensors: sensorNodeState
      },
      verdict
    };
  }

  function buildVerdict(outcome, cfg, scenario) {
    if (outcome === 'silent_failure') {
      return {
        tone: 'poor',
        headline: 'Тихий збій: AI помилився, і ніщо його не зупинило',
        explanation:
          'Мовна модель без інструментів і перевірок впевнено видала хибний результат. Навіть ідеальний промпт не гарантує 100% точності обчислень чи коду.',
        tip: 'Увімкни «Інструменти» (Guides) та «Автоперевірку + Retry» (Sensors), щоб перетворити чат на надійну систему.'
      };
    }

    if (outcome === 'blocked_error') {
      return {
        tone: 'mixed',
        headline: 'Валідатор врятував від помилки, але система не вміє самовиправлятися',
        explanation:
          'Sensor спіймав збій і не пропустив його далі — це вже набагато безпечніше. Щоб агент сам виправляв помилку, потрібен зворотний цикл (Retry Loop).',
        tip: 'Увімкни «Цикл самовиправлення (Retry)» та «Ліміт кроків».'
      };
    }

    if (outcome === 'unverified_ok') {
      return {
        tone: 'mixed',
        headline: 'Інструмент допоміг, але система працює без страховки',
        explanation:
          'Калькулятор порахував точно, проте без валідатора й правил безпеки будь-яка помилка формату чи логіки лишиться непоміченою.',
        tip: 'Додай «Валідатор результату» та «Правила безпеки».'
      };
    }

    if (cfg.retryLoop && !cfg.stepBudget) {
      return {
        tone: 'mixed',
        headline: 'Задача виконана, але є ризик зациклення!',
        explanation:
          'У тебе працює цикл самовиправлення (Retry), але немає «Ліміту кроків». На складнішій помилці агент може безкінечно повторювати спроби й спалювати бюджет.',
        tip: 'Додай «Ліміт кроків» (Guide), щоб зробити цикл контрольованим.'
      };
    }

    return {
      tone: 'optimal',
      headline: 'Контрольована AI-система (Model + Harness)!',
      explanation:
        scenario.id === 'code_autofix'
          ? 'Guides обмежили зону дій і дали тести, а Sensors спіймали помилку на крайовому випадку й автоматично виправили її на 2-й ітерації.'
          : 'Інструмент забезпечив точність обчислень, правила закрили ризики, а валідатор гарантував надійність результату.',
      tip: 'Спробуй перемкнути задачу на «Простий переказ», щоб побачити межу, де складний Harness стає зайвим.'
    };
  }

  AILab.HarnessEngine = {
    HARNESS_SCENARIOS,
    simulate
  };
})(typeof window !== 'undefined' ? window : globalThis);
