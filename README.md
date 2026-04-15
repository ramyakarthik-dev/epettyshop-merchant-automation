# Epettyshop Merchant Automation Hub

A multi-tenant workflow automation system for e-commerce store owners.

## Tech Stack
- **Frontend**: Vite.js, React, TypeScript, TanStack Router, Tailwind CSS, Framer Motion.
- **Backend**: Node.js, Express, Prisma, SQLite.

## Core Features
1. **Merchant Dashboard**: List and manage active workflows and view recent execution history.
2. **Visual Workflow Editor**: Design multi-step automations with conditional routing rules.
3. **Execution Engine**: Evaluate incoming JSON data (e.g., store events) against business rules.
4. **Execution Simulator**: Test workflows with sample payloads and view detailed audit logs.

## Database Schema
The system uses a SQLite database with the following primary entities:
- `Workflow`: Stores the automation process definition and trigger event.
- `Step`: Individual actions (Action, Notification, Approval) within a workflow.
- `Rule`: Conditional logic and priority-based routing for each step.
- `Execution`: Logs for each workflow run, including input payload and evaluation history.

## Setup Instructions

### Prerequisites
- Node.js (v18+)
- npm

### 1. Server Setup
```bash
cd server
npm install
npx prisma migrate dev --name init
node index.js
```
The server will run on `http://localhost:3001`.

### 2. Client Setup
```bash
cd client
npm install
npm run dev
```
The client will run on `http://localhost:5173`.

## Architectural Decisions
- **Rule Engine**: Implemented a sandboxed expression evaluator using `new Function()` scoped to the input `data`, allowing flexible logic like `data.order_details.total_amount > 500`.
- **UI/UX**: Prioritized "Rich Aesthetics" with glassmorphism, brand-specific color palettes, and interactive transitions using Framer Motion.
- **Routing**: TanStack Router provides type-safe, file-based routing with automatic route tree generation.
