const { PrismaClient } = require('@prisma/client');

/**
 * Evaluates a string condition against a data object.
 * Supports expressions like "data.order_details.total_amount > 500"
 */
function evaluateCondition(condition, payload) {
  if (condition === 'DEFAULT') return true;
  try {
    // Basic sandboxing: allow access to 'payload' and 'data'
    const func = new Function('payload', 'data', `
      try {
        return ${condition};
      } catch (e) {
        return false;
      }
    `);
    return !!func(payload, payload.data);
  } catch (e) {
    console.error(`Evaluation Error: ${condition}`, e.message);
    return false;
  }
}

async function executeWorkflow(workflow, payload, prisma) {
  const execution = await prisma.execution.create({
    data: {
      workflowId: workflow.id,
      status: 'in_progress',
      payload: JSON.stringify(payload),
      logs: JSON.stringify([])
    }
  });

  const logs = [];
  let currentStepId = workflow.steps.length > 0 ? workflow.steps[0].id : null;
  const stepsMap = workflow.steps.reduce((acc, step) => {
    acc[step.id] = step;
    return acc;
  }, {});

  let status = 'completed';

  while (currentStepId) {
    const step = stepsMap[currentStepId];
    if (!step) break;

    const stepLog = {
      stepName: step.name,
      stepType: step.stepType,
      startTime: new Date().toISOString(),
      evaluation: []
    };

    let nextStepId = null;

    // Handle step logic based on type
    if (step.stepType === 'action' || step.stepType === 'notification') {
      // For automated steps, evaluate rules to find the next step
      const sortedRules = (step.rules || []).sort((a, b) => a.priority - b.priority);
      
      let matched = false;
      for (const rule of sortedRules) {
        const isMatch = evaluateCondition(rule.condition, payload);
        stepLog.evaluation.push({
          condition: rule.condition,
          result: isMatch,
          priority: rule.priority
        });

        if (isMatch) {
          nextStepId = rule.nextStepId;
          matched = true;
          break;
        }
      }

      if (!matched) {
        // If no rules match and no DEFAULT is set, we might stop or follow a default path
        // In this implementation, if no rules match, we end the workflow unless a DEFAULT exists
        nextStepId = null;
      }
    } else if (step.stepType === 'approval') {
      // In a real system, we would pause here.
      // For the simulator, we'll mark it as 'pending' and stop.
      status = 'pending';
      stepLog.message = 'Workflow paused for manual approval.';
      logs.push(stepLog);
      break;
    }

    stepLog.endTime = new Date().toISOString();
    stepLog.nextStepId = nextStepId;
    logs.push(stepLog);

    currentStepId = nextStepId;
  }

  const finalExecution = await prisma.execution.update({
    where: { id: execution.id },
    data: {
      status,
      logs: JSON.stringify(logs)
    }
  });

  return {
    executionId: finalExecution.id,
    status: finalExecution.status,
    logs: JSON.parse(finalExecution.logs)
  };
}

module.exports = { executeWorkflow };
