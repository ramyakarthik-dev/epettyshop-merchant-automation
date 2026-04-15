import { createRootRoute, Link, Outlet } from '@tanstack/react-router'
import { TanStackRouterDevtools } from '@tanstack/router-devtools'
import { LayoutDashboard, Zap, Settings } from 'lucide-react'

export const Route = createRootRoute({
  component: () => (
    <div className="flex min-h-screen bg-slate-950 text-slate-200">
      <aside className="w-64 border-r border-slate-800 bg-slate-900/50 flex flex-col">
        <div className="p-6 border-b border-slate-800">
          <h1 className="text-xl font-bold bg-gradient-to-r from-brand-400 to-brand-600 bg-clip-text text-transparent">
            ePettyshop Hub
          </h1>
        </div>
        <nav className="flex-1 p-4 space-y-2">
          <Link
            to="/"
            className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-slate-800 transition-colors [&.active]:bg-brand-500/10 [&.active]:text-brand-400"
          >
            <LayoutDashboard size={20} />
            Dashboard
          </Link>
          <Link
            to="/simulator"
            className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-slate-800 transition-colors [&.active]:bg-brand-500/10 [&.active]:text-brand-400"
          >
            <Zap size={20} />
            Simulator
          </Link>
        </nav>
        <div className="p-4 border-t border-slate-800">
          <div className="flex items-center gap-3 px-4 py-3 text-slate-400">
            <Settings size={20} />
            <span>Tenant: ORD-HUB-01</span>
          </div>
        </div>
      </aside>
      <main className="flex-1 overflow-auto">
        <header className="h-16 border-b border-slate-800 bg-slate-950/50 backdrop-blur sticky top-0 z-10 flex items-center justify-between px-8">
          <div className="text-sm text-slate-400">Merchant Automation Hub</div>
          <div className="flex items-center gap-4">
             <div className="w-8 h-8 rounded-full bg-brand-500 flex items-center justify-center text-white font-bold">
               P
             </div>
          </div>
        </header>
        <div className="p-8">
          <Outlet />
        </div>
      </main>
      <TanStackRouterDevtools />
    </div>
  ),
})
