import { Navigate, Route, Routes } from 'react-router-dom'
import { AppShell } from './components/layout/AppShell'
import { ProjectsPage } from './pages/ProjectsPage'
import { ComponentsPage } from './pages/ComponentsPage'
import { CockpitPage } from './pages/CockpitPage'
import { EnvironmentsPage } from './pages/EnvironmentsPage'
import { DeploymentsPage } from './pages/DeploymentsPage'
import { ScoringPage } from './pages/ScoringPage'
import { ActivityPage } from './pages/ActivityPage'
import { NotFoundPage } from './pages/NotFoundPage'

export default function App() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route index element={<Navigate to="/projects" replace />} />
        <Route path="/projects" element={<ProjectsPage />} />
        <Route path="/components" element={<ComponentsPage />} />
        <Route path="/component-cockpit" element={<CockpitPage />} />
        <Route path="/environments" element={<EnvironmentsPage />} />
        <Route path="/deployments" element={<DeploymentsPage />} />
        <Route path="/scoring" element={<ScoringPage />} />
        <Route path="/activity" element={<ActivityPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}
