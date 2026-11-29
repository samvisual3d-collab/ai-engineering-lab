/**
 * LabExecutionProvider abstraction.
 * v1 ships with DeterministicSimulationProvider (zero API keys, zero network,
 * 100% transparent cause-and-effect). v2 can plug in a LiveAIProvider without
 * changing any UI module.
 */
(function (root) {
  'use strict';

  const AILab = (root.AILab = root.AILab || {});

  class DeterministicSimulationProvider {
    constructor() {
      this.id = 'deterministic-sim-v1';
      this.isSimulated = true;
      this.badgeLabel = 'Інтерактивна симуляція';
      this.description =
        'Усі результати обчислює локальний детермінований рушій правил без звернення до платних AI API та без передавання персональних даних.';
    }

    runPrompt(input) {
      return AILab.PromptEngine.simulate(input);
    }

    runContext(input) {
      return AILab.ContextEngine.simulate(input);
    }

    runHarness(input) {
      return AILab.HarnessEngine.simulate(input);
    }

    runCombined(input) {
      return AILab.CombinedLabEngine.simulate(input);
    }
  }

  AILab.DeterministicSimulationProvider = DeterministicSimulationProvider;
  AILab.provider = new DeterministicSimulationProvider();
})(typeof window !== 'undefined' ? window : globalThis);
