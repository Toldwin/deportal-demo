import { Outlet } from 'react-router-dom'
import { TopBar } from './TopBar'
import { Sidebar } from './Sidebar'
import { ToastViewport } from '../ui/ToastViewport'

export function AppShell() {
  return (
    <div className="relative min-h-screen bg-slate-50 text-slate-800">
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(34,211,238,0.07),transparent_42%),radial-gradient(ellipse_at_bottom_left,rgba(99,102,241,0.06),transparent_45%)]"
      />
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 opacity-[0.035] [background-image:linear-gradient(to_right,#94a3b8_1px,transparent_1px),linear-gradient(to_bottom,#94a3b8_1px,transparent_1px)] [background-size:56px_56px]"
      />
      <TopBar />
      <div className="relative flex">
        <Sidebar />
        <main className="min-w-0 flex-1">
          <div className="mx-auto w-full max-w-[1500px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
            <Outlet />
          </div>
          <footer className="mx-auto flex w-full max-w-[1500px] flex-wrap items-center justify-between gap-2 px-4 pb-8 pt-2 text-[10px] text-slate-600 sm:px-6 lg:px-8">
            <span className="font-mono">DevPortal // Platform Engineering</span>
            <span className="font-mono">
              PFSv2 · Toulouse · données de démonstration
            </span>
          </footer>
        </main>
      </div>
      <ToastViewport />
    </div>
  )
}
