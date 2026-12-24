import type { RoutePath } from '@/src/types/research';
import type { Theme } from '@/src/hooks/useTheme';
import { WorkspaceHomeView } from '@/src/components/modules/WorkspaceHomeView';
import { WorkspaceView } from '@/src/components/modules/WorkspaceView';
import { MammographyLabView } from '@/src/components/modules/MammographyLabView';
import { NumericalAnalysisView } from '@/src/components/modules/NumericalAnalysisView';
import { MlLabView } from '@/src/components/modules/MlLabView';
import { DatasetView } from '@/src/components/modules/DatasetView';
import { ExplainabilityView } from '@/src/components/modules/ExplainabilityView';
import { MethodologyView } from '@/src/components/modules/MethodologyView';
import { BiologyView } from '@/src/components/modules/BiologyView';
import { RagAssistantView } from '@/src/components/modules/RagAssistantView';
import { ResourcesView } from '@/src/components/modules/ResourcesView';
import { DeveloperView } from '@/src/components/modules/DeveloperView';

interface PlatformRoutesProps {
  route: RoutePath;
  theme: Theme;
  onNavigate: (route: RoutePath) => void;
}

export function PlatformRoutes({ route, theme, onNavigate }: PlatformRoutesProps) {
  switch (route) {
    case '/workspace':
      return <WorkspaceView />;
    case '/image-intelligence':
      return <MammographyLabView />;
    case '/numerical-analysis':
      return <NumericalAnalysisView onNavigate={onNavigate} />;
    case '/research':
      return <MlLabView theme={theme} />;
    case '/dataset':
      return <DatasetView theme={theme} />;
    case '/explainability':
      return <ExplainabilityView />;
    case '/methodology':
      return <MethodologyView />;
    case '/biology':
      return <BiologyView />;
    case '/rag':
      return <RagAssistantView />;
    case '/resources':
      return <ResourcesView />;
    case '/developer':
      return <DeveloperView onNavigate={onNavigate} />;
    case '/overview':
    case '/':
    default:
      return <WorkspaceHomeView theme={theme} onNavigate={onNavigate} />;
  }
}
