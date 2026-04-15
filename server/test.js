const { executeWorkflow } = require('./src/engine');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const workflow = {
  id: "test",
  steps: [
    {
      id: "step-1",
      name: "Check Order Value",
      stepType: "action",
      rules: [
        {
          priority: 1,
          condition: "data.order_details.total_amount > 500 && \n data.customer.loyalty_tier == 'Gold'",
          nextStepId: "step-2"
        }
      ]
    }
  ]
};

const payload = {
  "event": "order.created",
  "data": {
    "order_id": "ORD-99382",
    "customer": {
      "id": "CUST-112",
      "email": "shopper@example.com",
      "loyalty_tier": "Gold"
    },
    "order_details": {
      "total_amount": 750,
      "currency": "USD",
      "item_count": 3,
      "shipping_country": "US"
    },
    "risk_assessment": {
      "fraud_score": 12,
      "risk_level": "Low"
    }
  }
};

executeWorkflow(workflow, payload, prisma).then(res => console.log(JSON.stringify(res, null, 2))).catch(e => console.error(e));
