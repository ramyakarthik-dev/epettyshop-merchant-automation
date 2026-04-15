import { createFileRoute } from '@tanstack/react-router'
import { useState, useEffect } from 'react'
import { simulateWorkflow, getWorkflows } from '../api'
import type { Workflow } from '../api'
import { Play, Code, Terminal, CheckCircle2, ChevronRight } from 'lucide-react'

export const Route = createFileRoute('/simulator')({
  component: Simulator,
})

const DEFAULT_PAYLOAD = {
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
}

function Simulator() {
  const [workflows, setWorkflows] = useState<Workflow[]>([])
  const [selectedWorkflowId, setSelectedWorkflowId] = useState('')
  const [payload, setPayload] = useState(JSON.stringify(DEFAULT_PAYLOAD, null, 2))
  const [result, setResult] = useState<any>(null)
  const [simulating, setSimulating] = useState(false)

  useEffect(() => {
    getWorkflows().then(data => {
      setWorkflows(data)
      if (data.length > 0) setSelectedWorkflowId(data[0].id)
    })
  }, [])

  const handleSimulate = async () => {
    if (!selectedWorkflowId) return
    setSimulating(true)
    try {
      const data = await simulateWorkflow(selectedWorkflowId, JSON.parse(payload))
      setResult(data)
    } catch (e: any) {
      alert('Error parsing JSON or simulating: ' + e.message)
    } finally {
      setSimulating(false)
    }
  }

  return (
    <div className="space-y-6 max-w-6xl mx-auto animate-in slide-in-from-bottom-4 duration-500">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold text-white">Execution Simulator</h2>
          <p className="text-slate-400">Dry-run your workflows against sample JSON payloads.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Input Panel */}
        <div className="space-y-4">
          <div className="glass p-6 rounded-2xl flex flex-col h-[600px]">
            <div className="flex items-center justify-between mb-4">
              <label className="text-sm font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                <Code size={16} /> JSON Payload
              </label>
              <select 
                value={selectedWorkflowId}
                onChange={(e) => setSelectedWorkflowId(e.target.value)}
                className="bg-slate-800 border-none rounded-lg text-sm px-3 py-1 text-slate-200 outline-none"
              >
                <option value="">Select Workflow...</option>
                {workflows.map(w => (
                  <option key={w.id} value={w.id}>{w.name}</option>
                ))}
              </select>
            </div>
            
            <textarea
              value={payload}
              onChange={(e) => setPayload(e.target.value)}
              className="flex-1 bg-slate-950 font-mono text-sm p-4 rounded-xl border border-slate-800 text-brand-300 resize-none focus:border-brand-500 outline-none transition-all shadow-inner"
              spellCheck={false}
            />

            <button
              onClick={handleSimulate}
              disabled={simulating || !selectedWorkflowId}
              className="mt-4 w-full bg-brand-500 hover:bg-brand-600 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold py-3 rounded-xl flex items-center justify-center gap-2 transition-all"
            >
              {simulating ? 'Processing...' : <><Play size={18} fill="currentColor" /> Run Simulation</>}
            </button>
          </div>
        </div>

        {/* Audit Log Panel */}
        <div className="space-y-4">
          <div className="glass p-6 rounded-2xl flex flex-col h-[600px] overflow-hidden">
            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2 mb-4">
              <Terminal size={16} /> Audit Log
            </h3>
            
            <div className="flex-1 overflow-y-auto space-y-4 pr-2 custom-scrollbar">
              {!result && (
                <div className="h-full flex flex-col items-center justify-center text-slate-600 italic">
                  <Play size={48} className="mb-4 opacity-20" />
                  <p>Simulator ready. Press "Run" to see evaluation logs.</p>
                </div>
              )}
              
              {result && (
                <div className="space-y-6">
                  <div className="flex items-center justify-between bg-slate-800/50 p-3 rounded-xl border border-slate-800">
                    <span className="text-sm text-slate-400">Execution Status:</span>
                    <span className={`text-sm font-bold uppercase ${result.status === 'completed' ? 'text-emerald-400' : 'text-amber-400'}`}>
                      {result.status}
                    </span>
                  </div>

                  {result.logs.map((log: any, idx: number) => (
                    <div key={idx} className="relative pl-6 border-l border-slate-800 space-y-3">
                      <div className="absolute -left-1.5 top-0 w-3 h-3 rounded-full bg-brand-500 shadow-[0_0_10px_rgba(14,165,233,0.5)]" />
                      
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-slate-500">STEP {idx + 1}</span>
                        <h4 className="font-bold text-slate-100">{log.stepName}</h4>
                      </div>

                      <div className="space-y-2">
                        {log.evaluation.map((evalItem: any, eIdx: number) => (
                          <div key={eIdx} className="bg-slate-900/50 border border-slate-800 p-3 rounded-lg flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <div className={`w-2 h-2 rounded-full ${evalItem.result ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                              <code className="text-xs text-brand-400/80">{evalItem.condition}</code>
                            </div>
                            <span className={`text-[10px] font-bold uppercase ${evalItem.result ? 'text-emerald-400' : 'text-rose-400'}`}>
                              {evalItem.result ? 'PASSED' : 'FAILED'}
                            </span>
                          </div>
                        ))}
                        {log.nextStepId && (
                           <div className="flex items-center gap-2 text-xs text-slate-500 pt-1">
                             <ChevronRight size={14} />
                             <span>Transition to rule-defined next step</span>
                           </div>
                        )}
                        {!log.nextStepId && (
                           <div className="flex items-center gap-2 text-xs text-slate-400 pt-1">
                             <CheckCircle2 size={14} className="text-brand-500" />
                             <span>Workflow logic ends here</span>
                           </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
