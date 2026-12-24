export type RoutePath =
  | '/'
  | '/overview'
  | '/workspace'
  | '/image-intelligence'
  | '/numerical-analysis'
  | '/research'
  | '/dataset'
  | '/explainability'
  | '/methodology'
  | '/biology'
  | '/rag'
  | '/resources'
  | '/developer';

export type NavGroupKey = 'workspace' | 'research' | 'knowledge' | 'developer';

export type ModuleStatus = 'completed' | 'in-development' | 'planned';

export type DataIntegrityTag =
  | 'Verified Project Data'
  | 'Planned Functionality'
  | 'Established Medical Knowledge';

export interface ResearchModuleDef {
  id: string;
  route: RoutePath;
  order: string;
  title: string;
  shortTitle: string;
  phaseLabel: string;
  status: ModuleStatus;
  summary: string;
  navGroup: NavGroupKey;
  iconKey:
    | 'overview'
    | 'workspace'
    | 'image'
    | 'numerical'
    | 'ml'
    | 'dataset'
    | 'explainability'
    | 'methodology'
    | 'biology'
    | 'rag'
    | 'resources'
    | 'developer';
  audience: string;
  plannedDeliverables: string[];
  integrationNotes: string;
  dataPrerequisites: string[];
  relatedImage?: {
    src: string;
    alt: string;
    caption: string;
  };
  keyFacts?: {
    label: string;
    value: string;
    note: string;
  }[];
  references?: CredibleReference[];
}

export interface WdbcSummary {
  datasetName: string;
  sourceLabel: string;
  totalSamples: number;
  numericalFeatures: number;
  baseMeasurements: number;
  versionsPerMeasurement: number;
  targetColumn: string;
  benignCount: number;
  malignantCount: number;
  benignPercent: number;
  malignantPercent: number;
  dataOriginNote: string;
  baseFeatures: {
    index: number;
    name: string;
    description: string;
  }[];
  featureAggregations: string[];
}

export interface BaselineModelMetric {
  id: string;
  name: string;
  shortName: string;
  accuracy: number;
  precision: number;
  recall: number;
  f1Score: number;
  rocAuc: number;
  family: string;
  notes: string;
}

export interface TunedModelResult {
  id: string;
  name: string;
  bestParams: { key: string; value: string }[];
  bestCvRocAuc: number;
  baselineRocAuc: number;
  deltaRocAuc: number;
}

export interface WorkflowStage {
  id: string;
  stepNumber: string;
  title: string;
  shortTitle: string;
  status: ModuleStatus;
  route: RoutePath;
  description: string;
  deliverable: string;
}

export interface ArchitectureNode {
  id: string;
  layer: 'frontend' | 'gateway' | 'service';
  title: string;
  stack: string;
  status: ModuleStatus;
  connectionState: string;
  endpointExamples: string[];
  responsibilities: string[];
  scientificRole: string;
  dataFlowIn: string;
  dataFlowOut: string;
}

export interface ResearchObjective {
  id: string;
  domain: 'Biological Science' | 'Computational Engineering';
  index: string;
  title: string;
  description: string;
}

export interface CredibleReference {
  id: string;
  organization: string;
  title: string;
  scope: string;
  url: string;
}

export interface PlannedApiEndpoint {
  method: 'GET' | 'POST';
  path: string;
  service: string;
  purpose: string;
  status: string;
}
