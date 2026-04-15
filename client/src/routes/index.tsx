import { createFileRoute, Link } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { getWorkflows, getExecutions, toggleWorkflow } from '../api'
import type { Workflow, Execution } from '../api'
import { Plus, Play, CheckCircle2, XCircle, Clock, ArrowRight } from 'lucide-react'
import { format } from 'date-fns'

export const Route = createFileRoute('/')({
  component: Dashboard,
})

function Dashboard() {
  const [workflows, setWorkflows] = useState<Workflow[]>([])
  const [executions, setExecutions] = useState<Execution[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([getWorkflows(), getExecutions()])
      .then(([w, e]) => {
        setWorkflows(w)
        setExecutions(e)
      })
      .finally(() => setLoading(false))
  }, [])

  const handleToggle = async (id: string, currentStatus: boolean) => {
    await toggleWorkflow(id, !currentStatus)
    setWorkflows(workflows.map(w => w.id === id ? { ...w, isActive: !currentStatus } : w))
  }

  if (loading) {
    return <div className="flex items-center justify-center min-h-[400px]">Loading Hub...</div>
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-bold text-white mb-2">Merchant Dashboard</h2>
          <p className="text-slate-400">Manage your store automations and monitor recent executions.</p>
        </div>
        <Link
          to="/workflows/$workflowId" params={{ workflowId: 'new' }}
          className="bg-brand-500 hover:bg-brand-600 text-white px-6 py-2.5 rounded-xl font-semibold flex items-center gap-2 transition-all shadow-lg shadow-brand-500/20"
        >
          <Plus size={20} />
          Create Workflow
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Workflows List */}
        <div className="lg:col-span-2 space-y-4">
          <h3 className="text-xl font-semibold flex items-center gap-2">
            Active Workflows
            <span className="text-sm font-normal text-slate-500 ml-2">({workflows.length})</span>
          </h3>
          <div className="grid grid-cols-1 gap-4">
            {workflows.map(workflow => (
              <div key={workflow.id} className="glass p-6 rounded-2xl flex items-center justify-between group hover:border-brand-500/30 transition-all">
                <div className="flex items-center gap-4">
                  <div className={`p-3 rounded-xl ${workflow.isActive ? 'bg-brand-500/10 text-brand-400' : 'bg-slate-800 text-slate-500'}`}>
                    <Play size={24} />
                  </div>
                  <div>
                    <h4 className="font-bold text-lg text-slate-100">{workflow.name}</h4>
                    <span className="text-sm text-brand-500/80 font-mono uppercase tracking-wider">{workflow.triggerEvent}</span>
                  </div>
                </div>
                <div className="flex items-center gap-6">
                  <div className="text-right hidden sm:block">
                    <p className="text-xs text-slate-500 uppercase tracking-widest font-bold">Status</p>
                    <button 
                      onClick={() => handleToggle(workflow.id, workflow.isActive)}
                      className={`text-sm font-bold ${workflow.isActive ? 'text-emerald-400' : 'text-slate-500'} hover:underline`}
                    >
                      {workflow.isActive ? 'ACTIVE' : 'INACTIVE'}
                    </button>
                  </div>
                  <Link 
                    to="/workflows/$workflowId" params={{ workflowId: workflow.id }}
                    className="p-2 bg-slate-800 rounded-lg text-slate-400 hover:text-white transition-colors"
                  >
                    <ArrowRight size={20} />
                  </Link>
                </div>
              </div>
            ))}
            {workflows.length === 0 && (
              <div className="glass p-12 rounded-2xl border-dashed flex flex-col items-center justify-center text-slate-500">
                <p>No workflows created yet.</p>
                <Link to="/workflows/$workflowId" params={{ workflowId: 'new' }} className="text-brand-400 hover:underline mt-2">Get started by creating your first automation</Link>
              </div>
            )}
          </div>
        </div>

        {/* Recent Executions */}
        <div className="space-y-4">
          <h3 className="text-xl font-semibold">Recent Executions</h3>
          <div className="space-y-3">
            {executions.map(exec => (
              <div key={exec.id} className="glass p-4 rounded-xl border-l-4 border-l-slate-700/50 hover:border-l-brand-400 transition-all">
                <div className="flex justify-between items-start mb-2">
                  <div className="flex items-center gap-2">
                    {exec.status === 'completed' && <CheckCircle2 size={16} className="text-emerald-400" />}
                    {exec.status === 'failed' && <XCircle size={16} className="text-rose-400" />}
                    {exec.status === 'pending' && <Clock size={16} className="text-amber-400" />}
                    <span className="text-sm font-medium text-slate-200 truncate max-w-[150px]">{exec.workflow?.name}</span>
                  </div>
                  <span className="text-[10px] bg-slate-800 px-2 py-0.5 rounded uppercase font-bold text-slate-400">{exec.status}</span>
                </div>
                <div className="flex justify-between items-center text-[10px] text-slate-500 font-mono">
                  <span>{format(new Date(exec.createdAt), 'MMM d, HH:mm')}</span>
                  <span>ID: {exec.id.slice(0, 8)}</span>
                </div>
              </div>
            ))}
            {executions.length === 0 && (
              <div className="glass p-8 rounded-xl text-center text-slate-500 italic text-sm">
                No executions recorded.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
