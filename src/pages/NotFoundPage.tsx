import { Compass, FolderKanban, Workflow } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { PageHeader } from '../components/layout/PageHeader'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Badge } from '../components/ui/Badge'

export function NotFoundPage() {
  const navigate = useNavigate()
  return (
    <div className="animate-fade-in">
      <PageHeader
        eyebrow="404 // Route inconnue"
        title="Cette page n’existe pas dans le portail"
        description="Le contexte global est conservé : revenez au catalogue, aux composants ou au déploiement GitOps."
      />
      <Card className="overflow-hidden">
        <div className="flex flex-col items-center px-6 py-14 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-slate-300 bg-white text-slate-600">
            <Compass className="h-7 w-7" />
          </div>
          <p className="mt-5 font-mono text-3xl font-semibold text-slate-300">404</p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <Button
              variant="primary"
              icon={<FolderKanban className="h-4 w-4" />}
              onClick={() => navigate('/projects')}
            >
              Catalogue des projets
            </Button>
            <Button
              variant="secondary"
              icon={<Workflow className="h-4 w-4" />}
              onClick={() => navigate('/deployments')}
            >
              Déploiement GitOps
            </Button>
          </div>
          <Badge tone="slate" mono className="mt-5">
            devportal://home
          </Badge>
        </div>
      </Card>
    </div>
  )
}
