/**
 * Diagnostic Knowledge Check (8 items):
 * - 4 Root-Cause Diagnosis Cases (identify Prompt / Context / Harness / Over-engineering)
 * - 4 Live Interactive System Repair Challenges (toggle real parameters & pass live verification)
 */
(function (root) {
  'use strict';

  const AILab = (root.AILab = root.AILab || {});

  const CHALLENGES = [
    // --- Part 1: Root-Cause Diagnosis (4 cases) ---
    {
      id: 'diag_1',
      type: 'diagnosis',
      tag: 'Діагностика 1/4',
      title: '«Загадкова відмова на бюджет»',
      scenario:
        'Учень дав AI правильні актуальні коефіцієнти НМТ-2026 і чітко попросив порахувати конкурсний бал. AI впевнено відповів «168.4 — не проходиш», хоча точний бал — 175.9.',
      question: 'На якому рівні виникла головна проблема і що потрібно додати?',
      options: [
        { id: 'prompt', label: 'Prompt Engineering — додати фразу «думай дуже уважно крок за кроком»' },
        { id: 'context', label: 'Context Engineering — додати більше сторінок шкільних протоколів' },
        { id: 'harness', label: 'Harness Engineering — підключити калькулятор (інструмент) і валідатор' },
        { id: 'model', label: 'Нічого не виправити — AI не можна використовувати для навчання' }
      ],
      correctId: 'harness',
      explanation:
        'Промпт і дані були правильними, але LLM схильна до помилок в усній арифметиці. Інструмент-калькулятор та автоперевірка на рівні Harness вирішують цю проблему надійно.'
    },
    {
      id: 'diag_2',
      type: 'diagnosis',
      tag: 'Діагностика 2/4',
      title: '«Зниклий дедлайн у 200-сторінковому PDF»',
      scenario:
        'У чат завантажили величезний архів шкільних оголошень за 4 роки, серед яких була одна дата дедлайну 2026 року. AI пропустив її та назвав дату 2023 року.',
      question: 'Який ефект тут спрацював і який підхід це виправляє?',
      options: [
        { id: 'prompt', label: 'Prompt Engineering — треба додати 10 прикладів дат (few-shot)' },
        { id: 'context', label: 'Context Engineering — це Context Rot + застаріле джерело; потрібно очистити шум і лишити актуальний документ' },
        { id: 'harness', label: 'Harness Engineering — треба збільшити ліміт кроків до 20' },
        { id: 'format', label: 'Помилка формату — треба просити відповідь у JSON' }
      ],
      correctId: 'context',
      explanation:
        'Величезний нерелевантний архів розмив «бюджет уваги» (Context Rot), а застарілі оголошення внесли конфлікт. Лікується відбором актуальних фактів і стисненням (Compaction).'
    },
    {
      id: 'diag_3',
      type: 'diagnosis',
      tag: 'Діагностика 3/4',
      title: '«Задушена reasoning-модель»',
      scenario:
        'Учень просить потужну reasoning-модель придумати найкращу архітектуру шкільного вебдодатка, але в промпті жорстко прописує 12 дрібних кроків, забороняє альтернативи і додає «думай повільно крок за кроком». Результат виходить шаблонним і слабким.',
      question: 'У чому ключова інженерна помилка цього запиту?',
      options: [
        { id: 'micromanage', label: 'Надмірний мікроменеджмент і legacy CoT: для відкритої задачі з reasoning-моделлю краще Goal-driven (ціль + критерії успіху)' },
        { id: 'too_short', label: 'Промпт занадто короткий — треба додати ще 10 кроків' },
        { id: 'no_calc', label: 'Бракує підключеного калькулятора в Harness' },
        { id: 'no_json', label: 'Не вказано JSON-схему для ідеї сайту' }
      ],
      correctId: 'micromanage',
      explanation:
        'Reasoning-моделі вже мислять усередині. Коли ми диктуємо кожен дрібний крок у відкритій задачі, ми обмежуємо їхню здатність знайти сильніше рішення.'
    },
    {
      id: 'diag_4',
      type: 'diagnosis',
      tag: 'Діагностика 4/4',
      title: '«Гармата по горобцях»',
      scenario:
        'Для простого скорочення одного абзацу з підручника історії учень підключив вебпошук, калькулятор, 3 етапи валідації та ручне підтвердження людиною. Відповідь формується 12 секунд замість 1.',
      question: 'Який принцип сучасної AI-інженерії порушено?',
      options: [
        { id: 'missing_context', label: 'Відсутній контекст — треба додати весь підручник' },
        { id: 'start_simple', label: 'Принцип простоти (Over-engineering): складний Harness потрібен лише там, де є ризик помилки чи багатоетапні дії' },
        { id: 'goal_error', label: 'Потрібно замінити Goal-driven на 50 покрокових інструкцій' },
        { id: 'stale_data', label: 'Застарілий контекст' }
      ],
      correctId: 'start_simple',
      explanation:
        'Як радить Anthropic («Building Effective Agents»), починайте з найпростішого рішення, яке надійно виконує задачу, і додавайте складність лише за потреби.'
    },

    // --- Part 2: Interactive Live Repair Cases (4 cases) ---
    {
      id: 'fix_1',
      type: 'interactive_fix',
      tag: 'Практика 1/4 · Prompt Lab',
      title: 'Полагодь парсер розкладу в JSON',
      scenario:
        'Шкільний бот має автоматично імпортувати розклад консультацій у форматі JSON. Зараз він повертає звичайний текст із «водою», і програма-щоденник падає.',
      goalHint: 'Налаштуй параметри так, щоб «Відповідність формату» була ≥ 85%, а «Якість» ≥ 80%.',
      engine: 'prompt',
      initialState: {
        scenarioId: 'json_parser',
        modelType: 'standard',
        approach: 'goal',
        controls: {
          clearGoal: true,
          successCriteria: false,
          outputFormat: false,
          microManagement: true,
          legacyCoT: false,
          excessiveExamples: false
        }
      },
      check(result) {
        return result.metrics.formatCompliance >= 85 && result.metrics.quality >= 80;
      },
      successMessage:
        'Чудово! Ти переконався, що для суворого машинного формату Instruction-driven + явна схема (без абсурдного мікроменеджменту) — найкращий вибір.'
    },
    {
      id: 'fix_2',
      type: 'interactive_fix',
      tag: 'Практика 2/4 · Prompt Lab',
      title: 'Розкрий потенціал reasoning-моделі',
      scenario:
        'Потужна reasoning-модель проєктує офлайн-тренажер НМТ, але зараз затиснута мікроменеджментом та застарілим «думай крок за кроком».',
      goalHint: 'Досягни Якості ≥ 88% та Гнучкості ≥ 85% без перевантаження токенами (< 180 токенів).',
      engine: 'prompt',
      initialState: {
        scenarioId: 'study_project',
        modelType: 'reasoning',
        approach: 'instruction',
        controls: {
          clearGoal: true,
          successCriteria: false,
          outputFormat: false,
          microManagement: true,
          legacyCoT: true,
          excessiveExamples: true
        }
      },
      check(result) {
        return (
          result.metrics.quality >= 88 &&
          result.metrics.flexibility >= 85 &&
          result.metrics.tokenCost < 180
        );
      },
      successMessage:
        'Точно в ціль! Коротший, але змістовний Goal-driven промпт із критеріями успіху переміг довгий затиснутий шаблон.'
    },
    {
      id: 'fix_3',
      type: 'interactive_fix',
      tag: 'Практика 3/4 · Context Lab',
      title: 'Вилікуй Context Rot у базі ліцею',
      scenario:
        'У вікно контексту консультанта НМТ-2026 потрапили стара пам\'ятка 2022, чутка з форуму та 4500 токенів протоколів педради. Модель плутає факти.',
      goalHint: 'Досягни Точності ≥ 90% і Сигналу/Шуму ≥ 85% при ризику галюцинацій ≤ 15%.',
      engine: 'context',
      initialState: {
        scenarioId: 'nmt_rules',
        selectedSourceIds: ['mon_2026', 'old_2022', 'forum_rumor', 'archive_noise'],
        compaction: false,
        structuredDates: false
      },
      check(result) {
        return (
          result.metrics.accuracy >= 90 &&
          result.metrics.signalToNoise >= 85 &&
          result.metrics.hallucinationRisk <= 15
        );
      },
      successMessage:
        'Блискуче! Ти прибрав застаріле, суперечливе й шум та додав обидва актуальні документи — бюджет уваги працює на 100%.'
    },
    {
      id: 'fix_4',
      type: 'interactive_fix',
      tag: 'Практика 4/4 · Harness Lab',
      title: 'Збери надійний агент виправлення коду',
      scenario:
        'Агент виправляє баг у шкільному JS-тренажері, але без інструментів, перевірок і ліміту кроків випускає зламаний код користувачам.',
      goalHint:
        'Досягни статусу «Підтверджений успіх» (verified_success), Надійності ≥ 90% і Безпеки ≥ 80% без ризику нескінченного циклу.',
      engine: 'harness',
      initialState: {
        scenarioId: 'code_autofix',
        toolAccess: false,
        policyGuard: false,
        stepBudget: false,
        outputValidator: false,
        retryLoop: false,
        humanApproval: false
      },
      check(result) {
        return (
          result.outcome === 'verified_success' &&
          result.metrics.reliability >= 90 &&
          result.metrics.safety >= 80 &&
          result.config.stepBudget
        );
      },
      successMessage:
        'Система захищена! Інструмент + Валідатор + Цикл самовиправлення + Ліміт кроків та Правила утворили надійний Harness.'
    }
  ];

  AILab.ChallengesData = CHALLENGES;
})(typeof window !== 'undefined' ? window : globalThis);
