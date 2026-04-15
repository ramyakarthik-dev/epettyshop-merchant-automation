import axios from 'axios'

const API_BASE = 'https://epettyshop-merchant-automation.onrender.com/api'

const api = axios.create({
  baseURL: API_BASE,
  headers: {
    'x-tenant-id': 'ORD-HUB-01', // Pre-defined for demo
  },
})

export interface WorkflowStep {
  id?: string
  name: string
  stepType: 'action' | 'approval' | 'notification'
  metadata: any
  rules: {
    condition: string
    nextStepId?: string | null
    priority: number
  }[]
}

export interface Workflow {
  id: string
  name: string
  triggerEvent: string
  isActive: boolean
  steps: WorkflowStep[]
  createdAt: string
}

export interface Execution {
  id: string
  workflow: Workflow
  status: 'pending' | 'in_progress' | 'completed' | 'failed'
  logs: any[]
  payload: any
  createdAt: string
}

export const getWorkflows = () => api.get<Workflow[]>('/workflows').then(res => res.data)
export const createWorkflow = (data: Partial<Workflow>) => api.post<Workflow>('/workflows', data).then(res => res.data)
export const toggleWorkflow = (id: string, isActive: boolean) => api.patch(`/workflows/${id}`, { isActive }).then(res => res.data)
export const getExecutions = () => api.get<Execution[]>('/executions').then(res => res.data)
export const simulateWorkflow = (workflowId: string, payload: any) => api.post<any>('/simulate', { workflowId, payload }).then(res => res.data)

export default api
