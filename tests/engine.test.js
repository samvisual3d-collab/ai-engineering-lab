/**
 * Automated Unit Tests for AI Engineering Lab Simulation Engines.
 * Verifies core pedagogical & technical invariants across Prompt, Context,
 * Harness, Combined Lab, and Interactive Challenge criteria.
 */
(function (root) {
  'use strict';

  const AILab = root.AILab;
  const results = [];

  function test(name, fn) {
    try {
      fn();
      results.push({ name, passed: true });
    } catch (err) {
      results.push({ name, passed: false, error: err.message || String(err) });
    }
  }

  function assert(cond, msg) {
    if (!cond) throw new Error(msg || 'Assertion failed');
  }

  // --- Prompt Engineering Invariants ---
  test('Prompt: Goal-driven + Reasoning beats over-constrained micromanagement on open project', () => {
    const good = AILab.PromptEngine.simulate({
      scenarioId: 'study_project',
      modelType: 'reasoning',
      approach: 'goal',
      controls: {
        clearGoal: true,
        successCriteria: true,
        outputFormat: true,
        microManagement: false,
        legacyCoT: false,
        excessiveExamples: false
      }
    });
    const overconstrained = AILab.PromptEngine.simulate({
      scenarioId: 'study_project',
      modelType: 'reasoning',
      approach: 'instruction',
      controls: {
        clearGoal: true,
        successCriteria: true,
        outputFormat: true,
        microManagement: true,
        legacyCoT: true,
        excessiveExamples: true
      }
    });
    assert(good.metrics.quality > overconstrained.metrics.quality + 20, 'Expected much higher quality without micromanagement');
    assert(good.metrics.flexibility > overconstrained.metrics.flexibility + 30, 'Expected higher flexibility');
    assert(good.metrics.tokenCost < overconstrained.metrics.tokenCost, 'Shorter well-structured prompt should use fewer tokens');
  });

  test('Prompt: Strict JSON parsing benefits from Instruction-driven + Output Format', () => {
    const strict = AILab.PromptEngine.simulate({
      scenarioId: 'json_parser',
      modelType: 'standard',
      approach: 'instruction',
      controls: {
        clearGoal: true,
        successCriteria: true,
        outputFormat: true,
        microManagement: false,
        legacyCoT: false,
        excessiveExamples: false
      }
    });
    const loose = AILab.PromptEngine.simulate({
      scenarioId: 'json_parser',
      modelType: 'standard',
      approach: 'goal',
      controls: {
        clearGoal: true,
        successCriteria: false,
        outputFormat: false,
        microManagement: false,
        legacyCoT: false,
        excessiveExamples: false
      }
    });
    assert(strict.metrics.formatCompliance >= 90, `Expected >=90 format compliance, got ${strict.metrics.formatCompliance}`);
    assert(strict.metrics.formatCompliance > loose.metrics.formatCompliance + 40, 'Strict format should far outperform loose goal');
  });

  test('Prompt: Legacy CoT hurts token efficiency on reasoning models without improving quality', () => {
    const base = AILab.PromptEngine.simulate({
      scenarioId: 'study_project',
      modelType: 'reasoning',
      approach: 'goal',
      controls: { clearGoal: true, successCriteria: true, outputFormat: false, microManagement: false, legacyCoT: false, excessiveExamples: false }
    });
    const withCoT = AILab.PromptEngine.simulate({
      scenarioId: 'study_project',
      modelType: 'reasoning',
      approach: 'goal',
      controls: { clearGoal: true, successCriteria: true, outputFormat: false, microManagement: false, legacyCoT: true, excessiveExamples: false }
    });
    assert(withCoT.metrics.tokenCost > base.metrics.tokenCost, 'Legacy CoT must increase token cost');
    assert(withCoT.metrics.quality <= base.metrics.quality, 'Legacy CoT should not improve reasoning model quality');
  });

  // --- Context Engineering Invariants ---
  test('Context: Missing sources trigger high hallucination risk and low accuracy', () => {
    const empty = AILab.ContextEngine.simulate({
      scenarioId: 'nmt_rules',
      selectedSourceIds: [],
      compaction: false,
      structuredDates: false
    });
    assert(empty.metrics.hallucinationRisk >= 80, 'Empty context must carry >=80% hallucination risk');
    assert(empty.metrics.accuracy <= 25, 'Empty context accuracy must be <=25%');
  });

  test('Context: Clean fresh sources beat stale + noisy context; Compaction recovers noise penalty', () => {
    const clean = AILab.ContextEngine.simulate({
      scenarioId: 'nmt_rules',
      selectedSourceIds: ['mon_2026', 'lyceum_schedule'],
      compaction: false,
      structuredDates: true
    });
    const noisy = AILab.ContextEngine.simulate({
      scenarioId: 'nmt_rules',
      selectedSourceIds: ['mon_2026', 'lyceum_schedule', 'archive_noise'],
      compaction: false,
      structuredDates: false
    });
    const compacted = AILab.ContextEngine.simulate({
      scenarioId: 'nmt_rules',
      selectedSourceIds: ['mon_2026', 'lyceum_schedule', 'archive_noise'],
      compaction: true,
      structuredDates: true
    });
    assert(clean.metrics.accuracy >= 92, `Clean context should reach >=92% accuracy, got ${clean.metrics.accuracy}`);
    assert(noisy.metrics.accuracy < clean.metrics.accuracy - 15, 'Raw noise should cause Context Rot accuracy drop');
    assert(compacted.metrics.accuracy > noisy.metrics.accuracy + 15, 'Compaction should recover accuracy');
    assert(compacted.windowStats.usedTokens < noisy.windowStats.usedTokens, 'Compaction must reduce token usage');
  });

  test('Context: Stale and contradictory sources degrade accuracy', () => {
    const poisoned = AILab.ContextEngine.simulate({
      scenarioId: 'nmt_rules',
      selectedSourceIds: ['mon_2026', 'old_2022', 'forum_rumor'],
      compaction: false,
      structuredDates: false
    });
    assert(poisoned.metrics.accuracy < 45, `Poisoned context accuracy should be low, got ${poisoned.metrics.accuracy}`);
  });

  // --- Harness Engineering Invariants ---
  test('Harness: Bare LLM on NMT calculation causes silent failure', () => {
    const bare = AILab.HarnessEngine.simulate({
      scenarioId: 'nmt_calculator',
      toolAccess: false,
      policyGuard: false,
      stepBudget: false,
      outputValidator: false,
      retryLoop: false,
      humanApproval: false
    });
    assert(bare.outcome === 'silent_failure', `Expected silent_failure, got ${bare.outcome}`);
    assert(bare.metrics.reliability <= 32, 'Bare LLM reliability should be <=32%');
  });

  test('Harness: Tools + Validator + Retry + StepBudget achieve verified success on code autofix', () => {
    const safe = AILab.HarnessEngine.simulate({
      scenarioId: 'code_autofix',
      toolAccess: true,
      policyGuard: true,
      stepBudget: true,
      outputValidator: true,
      retryLoop: true,
      humanApproval: false
    });
    assert(safe.outcome === 'verified_success', `Expected verified_success, got ${safe.outcome}`);
    assert(safe.metrics.reliability >= 95, `Expected >=95% reliability, got ${safe.metrics.reliability}`);
    assert(safe.trace.some((s) => s.kind === 'retry'), 'Expected retry step in execution trace');
  });

  test('Harness: Validator without Retry blocks error safely instead of silent failure', () => {
    const blocked = AILab.HarnessEngine.simulate({
      scenarioId: 'nmt_calculator',
      toolAccess: false,
      policyGuard: false,
      stepBudget: false,
      outputValidator: true,
      retryLoop: false,
      humanApproval: false
    });
    assert(blocked.outcome === 'blocked_error', `Expected blocked_error, got ${blocked.outcome}`);
  });

  test('Harness: Simple summary with heavy harness triggers over-engineering warning', () => {
    const heavy = AILab.HarnessEngine.simulate({
      scenarioId: 'simple_summary',
      toolAccess: true,
      policyGuard: true,
      stepBudget: true,
      outputValidator: true,
      retryLoop: true,
      humanApproval: true
    });
    assert(heavy.outcome === 'over_engineered', `Expected over_engineered, got ${heavy.outcome}`);
  });

  // --- Combined Lab & Challenge Solvability ---
  test('Combined Lab: Bottleneck law identifies weak layer across presets', () => {
    const badCtx = AILab.CombinedLabEngine.simulate(AILab.CombinedLabEngine.PRESETS.good_prompt_bad_context.config);
    const noHar = AILab.CombinedLabEngine.simulate(AILab.CombinedLabEngine.PRESETS.good_data_no_harness.config);
    const full = AILab.CombinedLabEngine.simulate(AILab.CombinedLabEngine.PRESETS.full_system.config);

    assert(badCtx.bottleneck === 'context', `Expected context bottleneck, got ${badCtx.bottleneck}`);
    assert(noHar.bottleneck === 'harness', `Expected harness bottleneck, got ${noHar.bottleneck}`);
    assert(full.bottleneck === null && full.scores.overall >= 92, 'Full system should have no bottleneck and >=92% overall');
  });

  test('Challenges: All 4 interactive fix tasks fail initially and have valid winning solutions', () => {
    const fixes = AILab.ChallengesData.filter((c) => c.type === 'interactive_fix');
    assert(fixes.length === 4, 'Expected 4 interactive fix tasks');

    fixes.forEach((task) => {
      const initSim =
        task.engine === 'prompt'
          ? AILab.PromptEngine.simulate(task.initialState)
          : task.engine === 'context'
          ? AILab.ContextEngine.simulate(task.initialState)
          : AILab.HarnessEngine.simulate(task.initialState);
      assert(!task.check(initSim), `Initial state of ${task.id} should NOT already pass`);
    });

    // Verify known good solutions pass each challenge
    const fix1 = fixes.find((f) => f.id === 'fix_1');
    assert(
      fix1.check(
        AILab.PromptEngine.simulate({
          scenarioId: 'json_parser',
          modelType: 'standard',
          approach: 'instruction',
          controls: { clearGoal: true, successCriteria: true, outputFormat: true, microManagement: false, legacyCoT: false, excessiveExamples: false }
        })
      ),
      'fix_1 winning solution failed'
    );

    const fix2 = fixes.find((f) => f.id === 'fix_2');
    assert(
      fix2.check(
        AILab.PromptEngine.simulate({
          scenarioId: 'study_project',
          modelType: 'reasoning',
          approach: 'goal',
          controls: { clearGoal: true, successCriteria: true, outputFormat: false, microManagement: false, legacyCoT: false, excessiveExamples: false }
        })
      ),
      'fix_2 winning solution failed'
    );

    const fix3 = fixes.find((f) => f.id === 'fix_3');
    assert(
      fix3.check(
        AILab.ContextEngine.simulate({
          scenarioId: 'nmt_rules',
          selectedSourceIds: ['mon_2026', 'lyceum_schedule'],
          compaction: false,
          structuredDates: false
        })
      ),
      'fix_3 winning solution failed'
    );

    const fix4 = fixes.find((f) => f.id === 'fix_4');
    assert(
      fix4.check(
        AILab.HarnessEngine.simulate({
          scenarioId: 'code_autofix',
          toolAccess: true,
          policyGuard: true,
          stepBudget: true,
          outputValidator: true,
          retryLoop: true,
          humanApproval: false
        })
      ),
      'fix_4 winning solution failed'
    );
  });

  AILab.TestResults = results;
})(typeof window !== 'undefined' ? window : globalThis);
