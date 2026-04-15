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
      "total_amount": 750.00,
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

const conditionWithNewline = "data.order_details.total_amount > 500 && \n data.customer.loyalty_tier == 'Gold'";

const getConditionResult = (condition, data) => {
    try {
        const func = new Function('data', `
        try {
            return ${condition};
        } catch (e) {
            console.log("Inner evaluation error:", e)
            return false;
        }
        `);
        return !!func(data);
    } catch (e) {
        console.error(`Evaluation Error:`, e.message);
        return false;
    }
}
console.log("Result with newline:", getConditionResult(conditionWithNewline, payload.data));
