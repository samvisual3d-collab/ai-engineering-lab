/**
 * Prompt Engineering Deterministic Simulation Engine
 *
 * Models modern best practices from OpenAI, Anthropic, and Google:
 * - Goal-driven vs Instruction-driven approaches
 * - Standard fast models vs Reasoning / Thinking models
 * - Over-constraining penalties on open-ended / reasoning tasks
 * - Strict structure benefits on deterministic parsing / formatting tasks
 * - Longer != better; shorter != better
 */
(function (root) {
  'use strict';

  const AILab = (root.AILab = root.AILab || {});

  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, Math.round(val)));
  }

  const SCENARIO_META = {
    study_project: {
      id: 'study_project',
      title: 'Архітектура шкільного проєкту (відкрита задача)',
      shortTitle: 'Проєкт (відкрита)',
      bestApproach: 'goal',
      needsStrictFormat: false,
      userGoal:
        'Спроєктувати інтерактивний вебпомічник для підготовки 11-класників до НМТ, який працює офлайн.',
      baseTokens: 45
    },
    nmt_tutor: {
      id: 'nmt_tutor',
      title: 'Пояснення складної теми до НМТ (баланс мети і рамок)',
      shortTitle: 'Пояснення теми',
      bestApproach: 'goal',
      needsStrictFormat: false,
      userGoal:
        'Пояснити учню 11 класу різницю між рекурсією та ітерацією на прикладі з реального життя й дати 2 короткі задачі.',
      baseTokens: 52
    },
    json_parser: {
      id: 'json_parser',
      title: 'Витяг розкладу консультацій у суворий JSON (регламентована задача)',
      shortTitle: 'Парсинг у JSON',
      bestApproach: 'instruction',
      needsStrictFormat: true,
      userGoal:
        'Перетворити довільне повідомлення зі шкільного чату на валідний JSON для імпорту в електронний щоденник.',
      baseTokens: 60
    }
  };

  function buildPromptBlocks(input, meta) {
    const { modelType, approach, controls } = input;
    const blocks = [];

    if (controls.clearGoal) {
      blocks.push({
        label: 'ЦІЛЬ (GOAL)',
        tone: 'good',
        note: 'Чітко задає очікуваний результат',
        text: `Ціль: ${meta.userGoal}`
      });
    } else {
      blocks.push({
        label: 'РОЗМИТИЙ ЗАПИТ',
        tone: 'bad',
        note: 'Немає конкретної мети',
        text:
          meta.id === 'json_parser'
            ? 'Зроби щось із цим текстом про розклад.'
            : meta.id === 'nmt_tutor'
            ? 'Розкажи щось про алгоритми для школи.'
            : 'Придумай ідею сайту для школярів.'
      });
    }

    if (controls.successCriteria) {
      blocks.push({
        label: 'КРИТЕРІЇ УСПІХУ Й ОБМЕЖЕННЯ',
        tone: 'good',
        note: 'Дає моделі орієнтир якості без диктування кожного кроку',
        text:
          meta.id === 'json_parser'
            ? 'Критерії: якщо дати немає — ставити null; не вигадувати кабінет; усі ключі англійською.'
            : meta.id === 'nmt_tutor'
            ? 'Критерії: без академічного жаргону, 1 аналогія з життя, 2 міні-задачі з відповіддю для самоперевірки.'
            : 'Критерії: запуск без платного сервера, зручно на телефоні, фокус на практичних тренажерах, обґрунтувати вибір рішень.'
      });
    }

    if (approach === 'instruction') {
      const tone = meta.id === 'json_parser' ? 'good' : modelType === 'reasoning' ? 'warn' : 'muted';
      const note =
        meta.id === 'json_parser'
          ? 'Доречно: регламентована задача потребує чітких правил'
          : modelType === 'reasoning'
          ? 'Помірне обмеження: reasoning-модель могла б сама обрати кращий план'
          : 'Допомагає базовій моделі тримати структуру';
      blocks.push({
        label: 'ПОКРОКОВІ ІНСТРУКЦІЇ (INSTRUCTION-DRIVEN)',
        tone,
        note,
        text:
          meta.id === 'json_parser'
            ? '1) Знайди дату у форматі YYYY-MM-DD. 2) Витягни предмет і час. 3) Перевір наявність кабінету. 4) Поверни лише JSON-масив.'
            : meta.id === 'nmt_tutor'
            ? '1) Дай означення в 2 реченнях. 2) Наведи порівняльну таблицю на 3 рядки. 3) Додай приклад коду Python. 4) Задай 2 питання.'
            : '1) Опиши головну сторінку. 2) Склади список з 5 кнопок. 3) Намалюй текстову схему меню. 4) Напиши план на 4 тижні.'
      });
    } else {
      const tone = meta.id === 'json_parser' && !controls.outputFormat ? 'warn' : 'good';
      blocks.push({
        label: 'ДЕЛЕГУВАННЯ СПОСОБУ (GOAL-DRIVEN)',
        tone,
        note:
          meta.id === 'json_parser' && !controls.outputFormat
            ? 'Для JSON самої свободи замало — потрібен явний формат'
            : 'Модель сама шукає оптимальну стратегію досягнення мети',
        text:
          'Самостійно обери найкращу структуру та спосіб реалізації, щоб максимально задовольнити критерії успіху.'
      });
    }

    if (controls.outputFormat) {
      blocks.push({
        label: 'ФОРМАТ ВИХОДУ ТА РОЗДІЛЮВАЧІ',
        tone: 'good',
        note: 'Відокремлює дані від інструкцій (XML/Markdown)',
        text:
          meta.id === 'json_parser'
            ? '<schema>[{"subject": string, "date": "YYYY-MM-DD|null", "room": string|null}]</schema>\n<input>У п\'ятницю математика о 15:00, каб. 204; фізика в понеділок о 14:30</input>'
            : 'Оформи результат короткими структурованими блоками з підсумком у кінці.'
      });
    }

    if (controls.microManagement) {
      blocks.push({
        label: 'НАДМІРНИЙ МІКРОМЕНЕДЖМЕНТ',
        tone: 'bad',
        note:
          modelType === 'reasoning'
            ? 'Шкодить reasoning-моделі: сковує пошук кращої ідеї'
            : 'Перевантажує запит жорсткими дрібними вимогами',
        text:
          meta.id === 'json_parser'
            ? 'Обов\'язково переглянь кожне слово зліва направо, пронумеруй усі коми в думках, використай рівно 3 пробіли для відступу і почни думати з останнього речення.'
            : 'Використай рівно 4 абзаци по 37 слів, кожен абзац починай з дієслова, обов\'язково згадай PHP 5, не використовуй списки і не пропонуй альтернатив.'
      });
    }

    if (controls.legacyCoT) {
      const isReasoning = modelType === 'reasoning';
      blocks.push({
        label: 'LEGACY-ТРЮК «ДУМАЙ КРОК ЗА КРОКОМ»',
        tone: isReasoning ? 'warn' : 'muted',
        note: isReasoning
          ? 'Зайве для reasoning-моделі: вона вже має внутрішнє мислення'
          : 'Для швидкої моделі може трохи допомогти в логіці, але додає тексту',
        text: 'Думай дуже повільно крок за кроком, розпиши вголос кожну проміжну думку перед тим, як відповідати.'
      });
    }

    if (controls.excessiveExamples) {
      blocks.push({
        label: '5+ ОДНОТИПНИХ ШАБЛОННИХ ПРИКЛАДІВ',
        tone: modelType === 'reasoning' || !meta.needsStrictFormat ? 'warn' : 'muted',
        note:
          modelType === 'reasoning'
            ? 'Перенавчає відповідь на жорсткий шаблон і спалює токени'
            : 'Збільшує довжину запиту; для жорсткого формату вистачає 1–2 прикладів',
        text: '<examples>Приклад 1 ... Приклад 2 ... Приклад 3 ... Приклад 4 ... Приклад 5 ...</examples>'
      });
    }

    return blocks;
  }

  function simulate(input) {
    const meta = SCENARIO_META[input.scenarioId] || SCENARIO_META.study_project;
    const { modelType, approach, controls } = input;
    const isReasoning = modelType === 'reasoning';

    let quality = 28;
    let flexibility = isReasoning ? 74 : 58;
    let formatCompliance = 42;
    let tokenCost = meta.baseTokens;

    if (controls.clearGoal) {
      quality += 28;
      formatCompliance += 10;
      tokenCost += 25;
    } else {
      quality -= 10;
      formatCompliance -= 15;
    }

    if (controls.successCriteria) {
      quality += 18;
      formatCompliance += 12;
      flexibility += 8;
      tokenCost += 35;
    }

    if (controls.outputFormat) {
      formatCompliance += meta.needsStrictFormat ? 36 : 18;
      quality += meta.needsStrictFormat ? 14 : 6;
      tokenCost += 30;
    } else if (meta.needsStrictFormat) {
      formatCompliance -= 25;
      quality -= 16;
    }

    // Approach × Scenario × Model interaction
    if (meta.id === 'study_project') {
      if (approach === 'goal') {
        quality += isReasoning ? 18 : 9;
        flexibility += isReasoning ? 18 : 10;
      } else {
        quality += isReasoning ? 2 : 10;
        flexibility -= isReasoning ? 16 : 6;
        tokenCost += 48;
      }
    } else if (meta.id === 'nmt_tutor') {
      if (approach === 'goal') {
        quality += isReasoning ? 15 : 8;
        flexibility += 12;
      } else {
        quality += isReasoning ? 6 : 12;
        flexibility -= 8;
        tokenCost += 42;
      }
    } else if (meta.id === 'json_parser') {
      if (approach === 'instruction') {
        quality += 14;
        formatCompliance += 22;
        flexibility -= 5;
        tokenCost += 40;
      } else {
        quality += isReasoning ? 7 : -2;
        formatCompliance += isReasoning ? 4 : -14;
        flexibility += 8;
      }
    }

    // Penalties for outdated/excessive habits
    if (controls.microManagement) {
      tokenCost += 85;
      flexibility -= isReasoning ? 44 : 28;
      quality -= meta.needsStrictFormat ? 14 : isReasoning ? 26 : 16;
    }

    if (controls.legacyCoT) {
      tokenCost += isReasoning ? 65 : 40;
      if (isReasoning) {
        quality -= 6;
        flexibility -= 8;
      } else {
        quality += meta.id === 'study_project' ? 5 : 4;
      }
    }

    if (controls.excessiveExamples) {
      tokenCost += 170;
      if (isReasoning) {
        flexibility -= 20;
        quality -= 9;
      } else if (meta.needsStrictFormat) {
        formatCompliance += 6;
        flexibility -= 10;
      } else {
        flexibility -= 15;
        quality -= 4;
      }
    }

    quality = clamp(quality, 10, 98);
    flexibility = clamp(flexibility, 10, 98);
    formatCompliance = clamp(formatCompliance, 12, 99);

    const promptBlocks = buildPromptBlocks(input, meta);
    const responseSegments = buildResponseSegments(input, meta, {
      quality,
      flexibility,
      formatCompliance
    });
    const verdict = buildVerdict(input, meta, { quality, flexibility, formatCompliance, tokenCost });

    const promptLengthLabel =
      tokenCost < 110 ? 'Короткий' : tokenCost < 230 ? 'Оптимальний' : 'Перевантажений';

    return {
      scenario: meta,
      promptBlocks,
      responseSegments,
      metrics: {
        quality,
        flexibility,
        formatCompliance,
        tokenCost,
        promptLengthLabel
      },
      verdict
    };
  }

  function buildResponseSegments(input, meta, m) {
    const { modelType, approach, controls } = input;
    const isReasoning = modelType === 'reasoning';
    const segs = [];

    if (!controls.clearGoal) {
      segs.push({
        status: 'bad',
        text:
          meta.id === 'json_parser'
            ? '«Ось короткий переказ повідомлення: у п\'ятницю буде математика, а потім фізика. Сподіваюся, це допоможе!»'
            : '«Звісно! Ось кілька загальних порад та ідей для школярів: можна зробити сайт із тестами, чатом або розкладом...»',
        cause: 'Причина: відсутня чітка ціль — модель вгадує намір і видає загальну «воду».'
      });
      return segs;
    }

    if (meta.id === 'json_parser') {
      if (controls.outputFormat && approach === 'instruction' && !controls.microManagement) {
        segs.push({
          status: 'strong',
          text:
            '[{"subject":"Математика","date":null,"day":"п\'ятниця","time":"15:00","room":"204"},{"subject":"Фізика","date":null,"day":"понеділок","time":"14:30","room":null}]',
          cause:
            'Чіткі інструкції + XML-схема забезпечили 100% машиночитаний JSON без зайвих пояснень.'
        });
        if (controls.successCriteria) {
          segs.push({
            status: 'strong',
            text: 'Поле room для фізики чесно виставлено в null (модель не вигадала кабінет).',
            cause: 'Спрацювали явні критерії успіху («не вигадувати відсутні дані»).'
          });
        }
      } else if (!controls.outputFormat) {
        segs.push({
          status: 'format-error',
          text:
            '«Ось ваш розклад:\n- Математика: п\'ятниця о 15:00 (каб. 204)\n- Фізика: понеділок о 14:30 (кабінет не вказано)»',
          cause: 'Помилка формату: не задано JSON-схему, тому програма-щоденник не зможе розпарсити текст.'
        });
      } else {
        segs.push({
          status: 'warn',
          text:
            '«Нижче JSON з урахуванням усіх ваших особливих правил... (додано вступний текст і нестандартні 3 пробіли, парсер падає)»',
          cause: controls.microManagement
            ? 'Мікроменеджмент конфліктує зі стандартним JSON-форматуванням.'
            : 'Goal-driven без точних правил обробки крайових випадків лишає неоднозначність полів.'
        });
      }
    } else if (meta.id === 'study_project') {
      if (controls.microManagement) {
        segs.push({
          status: 'overconstrained',
          text:
            '«Створіть сайт на застарілому PHP 5 у рівно чотирьох абзацах по 37 слів. Альтернативні офлайн-рішення не розглядаються...»',
          cause: isReasoning
            ? 'Переобмеження reasoning-моделі: жорсткий мікроменеджмент заблокував її здатність знайти сучасну офлайн-архітектуру.'
            : 'Занадто жорсткі дрібні вимоги погіршили зміст заради формальної відповідності.'
        });
      } else if (approach === 'goal' && isReasoning && controls.successCriteria) {
        segs.push({
          status: 'strong',
          text:
            '«Рекомендую PWA (Progressive Web App) з локальним сховищем IndexedDB: працює 100% офлайн, відкривається на смартфоні як додаток і містить адаптивний тренажер помилок НМТ.»',
          cause:
            'Goal-driven + Reasoning-модель: модель сама порівняла варіанти й запропонувала оптимальну технологію під ваші критерії.'
        });
        segs.push({
          status: 'strong',
          text:
            '«План MVP: 1) Банк задач у JSON; 2) Режим інтервального повторення; 3) Експорт прогресу без реєстрації.»',
          cause: 'Чіткі критерії успіху дали реалістичний, нешаблонний план.'
        });
      } else if (approach === 'instruction') {
        segs.push({
          status: 'warn',
          text:
            '«Головна сторінка + 5 кнопок + меню + план на 4 тижні (виконано строго за пунктами, але офлайн-режим та оптимальний стек не досліджено).»',
          cause: isReasoning
            ? 'Instruction-driven для відкритої задачі: модель слухняно заповнила пункти замість пошуку кращої архітектури.'
            : 'Базова модель охайно виконала чекліст, але без глибокої ініціативи.'
        });
      } else {
        segs.push({
          status: 'strong',
          text:
            '«Пропоную легкий статичний вебзастосунок із картками тем НМТ та тренажером, що зберігає прогрес у браузері.»',
          cause: 'Чітка ціль дає хороший базовий результат; додайте критерії успіху для глибшого обґрунтування.'
        });
      }
    } else {
      // nmt_tutor
      if (controls.microManagement) {
        segs.push({
          status: 'overconstrained',
          text:
            '«Рекурсія викликає функцію. Ітерація повторює цикл. (Сухий штучний текст, обрізаний під ліміт 37 слів, без зрозумілої аналогії).»',
          cause: 'Штучні мікрообмеження погіршили педагогічну ясність пояснення.'
        });
      } else {
        segs.push({
          status: 'strong',
          text:
            approach === 'goal' && controls.successCriteria
              ? '«Уяви матрьошку (рекурсія: задача викликає меншу копію самої себе) проти конвеєра (ітерація: крок за кроком у циклі). Ось 2 короткі задачі з підказками...»'
              : '«Рекурсія — це виклик функцією самої себе; ітерація — повторення в циклі. Нижче таблиця й приклад на Python.»',
          cause:
            approach === 'goal' && controls.successCriteria
              ? 'Goal-driven + критерії якості дозволили підібрати живу аналогію саме під 11 клас.'
              : 'Чітке пояснення, яке можна посилити критеріями якості або форматом.'
        });
      }
    }

    if (controls.legacyCoT && isReasoning) {
      segs.push({
        status: 'warn',
        text: '[Побічний ефект]: Зайві 180 слів «роздумів уголос», які дублюють внутрішнє мислення reasoning-моделі та збільшують затримку.',
        cause: 'Актуальні гайди OpenAI/Anthropic/Google: reasoning-моделям не потрібна фраза «думай крок за кроком».'
      });
    }

    if (controls.excessiveExamples) {
      segs.push({
        status: 'warn',
        text: '[Побічний ефект]: Відповідь механічно копіює стиль 5 наданих прикладів і витрачає значно більше токенів.',
        cause: 'Надмірна кількість few-shot прикладів часто обмежує творчість і дорожчає без приросту якості.'
      });
    }

    return segs;
  }

  function buildVerdict(input, meta, m) {
    const { modelType, approach, controls } = input;
    const isReasoning = modelType === 'reasoning';

    if (!controls.clearGoal) {
      return {
        tone: 'poor',
        headline: 'Невизначена ціль — модель вгадує замість розв\'язувати',
        explanation:
          'Навіть найпотужніша модель не знає, що саме вважати успіхом, якщо не сформульовано чітку мету.',
        tip: 'Увімкни «Чітка ціль» і подивись, як зміняться якість та точність.'
      };
    }

    if (controls.microManagement) {
      return {
        tone: 'poor',
        headline: 'Пастка мікроменеджменту: довший промпт погіршив результат',
        explanation: isReasoning
          ? 'Ти заблокував сильні сторони reasoning-моделі. Замість пошуку оптимального рішення вона змушена виконувати штучні дрібні правила.'
          : 'Надмірна деталізація перевантажила запит і відволікла модель від головної мети.',
        tip: 'Вимкни мікроменеджмент і залиш лише ціль, критерії успіху та формат.'
      };
    }

    if (meta.needsStrictFormat && (!controls.outputFormat || approach === 'goal')) {
      return {
        tone: 'mixed',
        headline: 'Для регламентованої задачі потрібні суворі правила і формат',
        explanation:
          'Коли результат читає програма (JSON, CSV, таблиця), самої свободи (Goal-driven) недостатньо — тут якраз доречний Instruction-driven підхід і явна схема.',
        tip: 'Перемкнися на «Instruction-driven» та увімкни «Формат виходу + розділювачі».'
      };
    }

    if (meta.id === 'study_project' && approach === 'instruction' && isReasoning) {
      return {
        tone: 'mixed',
        headline: 'Reasoning-модель недовикористана через покроковий диктат',
        explanation:
          'Для відкритих дослідницьких і проєктних задач краще задати ціль, обмеження й критерії успіху (Goal-driven), дозволивши моделі самостійно знайти кращий шлях.',
        tip: 'Перемкни підхід на «Goal-driven» і порівняй гнучкість та якість рішення.'
      };
    }

    if (controls.legacyCoT && isReasoning) {
      return {
        tone: 'mixed',
        headline: 'Хороша основа, але є застарілий трюк «думай крок за кроком»',
        explanation:
          'Сучасні reasoning-моделі (o-серія, Claude з thinking, Gemini thinking) вже виконують внутрішнє міркування автоматично. Ручний CoT лише додає зайві токени.',
        tip: 'Вимкни застарілий CoT — якість не впаде, а запит стане чистішим і швидшим.'
      };
    }

    if (m.quality >= 82 && m.formatCompliance >= 75) {
      return {
        tone: 'optimal',
        headline: 'Оптимальний баланс контролю та свободи!',
        explanation:
          meta.needsStrictFormat
            ? 'Для задачі із суворим форматом ти правильно застосував Instruction-driven правила та явну схему.'
            : 'Ти чітко задав ціль і критерії успіху, не переобмежуючи модель зайвим мікроменеджментом.',
        tip: 'Спробуй змінити сценарій на «Парсинг у JSON» або перемкнути тип моделі, щоб побачити, як змінюється оптимальна стратегія.'
      };
    }

    return {
      tone: 'mixed',
      headline: 'Робочий варіант, але його можна зробити точнішим',
      explanation:
        'Запит працює, проте бракує критеріїв успіху або явного формату, щоб результат був стабільно якісним.',
      tip: 'Додай «Критерії успіху» та перевір, чи не заважають зайві приклади.'
    };
  }

  AILab.PromptEngine = {
    SCENARIO_META,
    simulate
  };
})(typeof window !== 'undefined' ? window : globalThis);
