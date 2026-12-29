// Pulls the useful parts out of explain('executionStats').
export function stats(plan: any) {
  const stages: string[] = [];
  const walk = (stage: any) => {
    if (!stage) return;
    stages.unshift(stage.stage);
    walk(stage.inputStage);
  };
  walk(plan.executionStats.executionStages.queryPlan ?? plan.queryPlanner.winningPlan.queryPlan ?? plan.queryPlanner.winningPlan);
  const { nReturned, totalKeysExamined, totalDocsExamined } = plan.executionStats;
  return { returned: nReturned, keys: totalKeysExamined, docs: totalDocsExamined, stages: stages.join(' > ') };
}
