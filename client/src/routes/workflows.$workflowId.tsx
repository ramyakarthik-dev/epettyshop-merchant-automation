import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useState, useEffect } from 'react'
import { createWorkflow, getWorkflows } from '../api'
import type { WorkflowStep } from '../api'
import { Save, Plus, Trash2, ArrowRight, Code, Zap } from 'lucide-react'
import { v4 as uuidv4 } from 'uuid'

const COMMON_FIELDS = [
  { label: 'Total Amount', value: 'data.order_details.total_amount' },
  { label: 'Loyalty Tier', value: 'data.customer.loyalty_tier' },
  { label: 'Risk Score', value: 'data.risk_assessment.fraud_score' },
  { label: 'Shipping Country', value: 'data.order_details.shipping_country' },
]

export const Route = createFileRoute('/workflows/$workflowId')({
  component: WorkflowEditor,
})

function WorkflowEditor() {
  const { workflowId } = Route.useParams()
  const navigate = useNavigate()
  
  const [name, setName] = useState('New Workflow')
  const [trigger, setTrigger] = useState('order.created')
  const [steps, setSteps] = useState<WorkflowStep[]>([])


  useEffect(() => {
    if (workflowId !== 'new') {
      getWorkflows().then(list => {
        const found = list.find(w => w.id === workflowId)
        if (found) {
          setName(found.name)
          setTrigger(found.triggerEvent)
          setSteps(found.steps)
        }
      })
    }
  }, [workflowId])

  const addStep = () => {
    const newStep: WorkflowStep = {
      id: uuidv4(),
      name: 'New Step',
      stepType: 'action',
      metadata: {},
      rules: []
    }
    setSteps([...steps, newStep])
  }

  const removeStep = (id: string) => {
    setSteps(steps.filter(s => s.id !== id))
  }

  const updateStep = (id: string, updates: Partial<WorkflowStep>) => {
    setSteps(steps.map(s => s.id === id ? { ...s, ...updates } : s))
  }

  const addRule = (stepId: string) => {
    setSteps(steps.map(s => {
      if (s.id === stepId) {
        return {
          ...s,
          rules: [...(s.rules || []), { condition: 'data.order_details.total_amount > 500', priority: (s.rules?.length || 0) + 1 }]
        }
      }
      return s
    }))
  }

  const handleSave = async () => {
    const payload = {
      name,
      triggerEvent: trigger,
      steps: steps.map(s => ({
        ...s,
        rules: s.rules.map(r => ({ ...r, nextStepId: r.nextStepId || null }))
      }))
    }
    await createWorkflow(payload)
    navigate({ to: '/' })
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-right-4 duration-500 pb-20">
      <div className="flex justify-between items-center bg-slate-900/50 p-6 rounded-2xl border border-slate-800 sticky top-20 z-20 backdrop-blur-xl">
        <div className="flex-1 mr-4">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="bg-transparent text-2xl font-bold text-white border-none outline-none focus:ring-1 focus:ring-brand-500 rounded px-2 w-full"
            placeholder="Workflow Name"
          />
          <div className="flex items-center gap-2 mt-1 text-slate-400 px-2">
            <Zap size={14} className="text-brand-500" />
            <span className="text-sm font-mono uppercase tracking-widest">{trigger}</span>
          </div>
        </div>
        <button
          onClick={handleSave}
          className="bg-brand-500 hover:bg-brand-600 text-white px-8 py-3 rounded-xl font-bold flex items-center gap-2 shadow-lg shadow-brand-500/20"
        >
          <Save size={20} />
          Save Changes
        </button>
      </div>

      <div className="space-y-6">
        {steps.map((step, index) => (
          <div key={step.id} className="glass p-6 rounded-2xl border-l-[6px] border-l-brand-500 relative group animate-in slide-in-from-left duration-300">
            <div className="flex justify-between items-start mb-6">
              <div className="flex items-center gap-4">
                <div className="w-8 h-8 rounded-full bg-brand-500 flex items-center justify-center text-white font-bold text-sm">
                  {index + 1}
                </div>
                <input
                  value={step.name}
                  onChange={(e) => updateStep(step.id!, { name: e.target.value })}
                  className="bg-transparent text-lg font-bold text-white border-none outline-none focus:ring-1 focus:ring-brand-500 rounded px-1"
                />
              </div>
              <div className="flex items-center gap-2">
                 <select 
                   value={step.stepType}
                   onChange={(e) => updateStep(step.id!, { stepType: e.target.value as any })}
                   className="bg-slate-800 text-xs font-bold uppercase py-1.5 px-3 rounded-lg text-slate-300 border-none outline-none cursor-pointer"
                 >
                   <option value="action">Action</option>
                   <option value="notification">Notification</option>
                   <option value="approval">Approval</option>
                 </select>
                 <button 
                   onClick={() => removeStep(step.id!)}
                   className="p-2 text-slate-500 hover:text-rose-400 transition-colors"
                 >
                   <Trash2 size={18} />
                 </button>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h5 className="text-xs font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
                  <Code size={14} /> Routing Rules
                </h5>
                <button 
                  onClick={() => addRule(step.id!)}
                  className="text-xs font-bold text-brand-400 hover:text-brand-300 flex items-center gap-1"
                >
                  <Plus size={14} /> Add Rule
                </button>
              </div>

              <div className="space-y-3">
                {step.rules?.map((rule, rIdx) => (
                  <div key={rIdx} className="bg-slate-950/50 p-4 rounded-xl border border-slate-800 flex items-center gap-4">
                    <div className="flex-1 space-y-2">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold text-slate-600 font-mono italic">P{rule.priority} IF</span>
                        <input 
                          value={rule.condition}
                          onChange={(e) => {
                            const newRules = [...step.rules]
                            newRules[rIdx].condition = e.target.value
                            updateStep(step.id!, { rules: newRules })
                          }}
                          className="flex-1 bg-transparent border-none outline-none text-sm font-mono text-brand-300 focus:ring-1 focus:ring-brand-500/30 rounded px-1"
                          placeholder="Condition (e.g. data.total > 100)"
                        />
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {COMMON_FIELDS.map(field => (
                          <button
                            key={field.value}
                            onClick={() => {
                               const newRules = [...step.rules]
                               newRules[rIdx].condition = `${field.value} > 0`
                               updateStep(step.id!, { rules: newRules })
                            }}
                            className="text-[9px] bg-slate-900 hover:bg-slate-800 text-slate-400 px-2 py-0.5 rounded border border-slate-800 transition-colors"
                          >
                            + {field.label}
                          </button>
                        ))}
                      </div>
                    </div>
                    <ArrowRight size={16} className="text-slate-600" />
                    <select 
                      value={rule.nextStepId || ''}
                      onChange={(e) => {
                        const newRules = [...step.rules]
                        newRules[rIdx].nextStepId = e.target.value || null
                        updateStep(step.id!, { rules: newRules })
                      }}
                      className="bg-slate-800 text-xs py-1 px-2 rounded text-slate-300 border-none outline-none"
                    >
                      <option value="">End Workflow</option>
                      {steps.filter(s => s.id !== step.id).map(s => (
                        <option key={s.id} value={s.id}>{s.name}</option>
                      ))}
                    </select>
                  </div>
                ))}
                {(!step.rules || step.rules.length === 0) && (
                  <div className="text-sm text-slate-600 italic bg-slate-900/30 p-4 rounded-xl border border-dashed border-slate-800 text-center">
                    No routing rules defined. Workflow will end after this step.
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}

        <button
          onClick={addStep}
          className="w-full py-8 border-2 border-dashed border-slate-800 rounded-2xl text-slate-500 hover:text-brand-400 hover:border-brand-500/50 hover:bg-brand-500/5 transition-all flex flex-col items-center justify-center gap-2"
        >
          <div className="p-3 rounded-full bg-slate-900 border border-slate-800 group-hover:border-brand-500/50 transition-all">
            <Plus size={24} />
          </div>
          <span className="font-bold uppercase tracking-widest text-xs">Add New Step</span>
        </button>
      </div>
    </div>
  )
}
