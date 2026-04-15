const { PrismaClient } = require('@prisma/client');
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const { executeWorkflow } = require('./src/engine');

const prisma = new PrismaClient();
const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(bodyParser.json());

// Multi-tenancy middleware (simulated)
app.use((req, res, next) => {
  const tenantId = req.headers['x-tenant-id'] || 'default-tenant';
  req.tenantId = tenantId;
  next();
});

// GET all workflows for a tenant
app.get('/api/workflows', async (req, res) => {
  const workflows = await prisma.workflow.findMany({
    where: { tenantId: req.tenantId },
    include: { steps: { include: { rules: true } } }
  });
  res.json(workflows);
});

// POST a new workflow
app.post('/api/workflows', async (req, res) => {
  const { name, triggerEvent, steps } = req.body;
  
  const workflow = await prisma.workflow.create({
    data: {
      name,
      triggerEvent,
      tenantId: req.tenantId,
      steps: {
        create: steps.map(step => ({
          name: step.name,
          stepType: step.stepType,
          metadata: JSON.stringify(step.metadata || {}),
          rules: {
            create: step.rules.map(rule => ({
              condition: rule.condition,
              nextStepId: rule.nextStepId,
              priority: rule.priority
            }))
          }
        }))
      }
    },
    include: { steps: { include: { rules: true } } }
  });
  
  res.json(workflow);
});

// PATCH workflow activation
app.patch('/api/workflows/:id', async (req, res) => {
  const { isActive } = req.body;
  const workflow = await prisma.workflow.update({
    where: { id: req.params.id, tenantId: req.tenantId },
    data: { isActive }
  });
  res.json(workflow);
});

// GET execution history
app.get('/api/executions', async (req, res) => {
  const executions = await prisma.execution.findMany({
    where: { workflow: { tenantId: req.tenantId } },
    orderBy: { createdAt: 'desc' },
    include: { workflow: true }
  });
  res.json(executions);
});

// Simulator Endpoint
app.post('/api/simulate', async (req, res) => {
  const { workflowId, payload } = req.body;
  
  const workflow = await prisma.workflow.findUnique({
    where: { id: workflowId, tenantId: req.tenantId },
    include: { steps: { include: { rules: true } } }
  });

  if (!workflow) {
    return res.status(404).json({ error: 'Workflow not found' });
  }

  const result = await executeWorkflow(workflow, payload, prisma);
  res.json(result);
});

// Direct Event Endpoint (e.g. order.created)
app.post('/api/events', async (req, res) => {
  const { event, data } = req.body;
  
  const workflows = await prisma.workflow.findMany({
    where: { triggerEvent: event, isActive: true, tenantId: req.tenantId },
    include: { steps: { include: { rules: true } } }
  });

  const results = [];
  for (const workflow of workflows) {
    const result = await executeWorkflow(workflow, { event, data }, prisma);
    results.push(result);
  }

  res.json({ results });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
