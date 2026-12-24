import type { ModuleStatus } from '@/src/types/research';

export const DEVELOPER_PROFILE = {
  name: 'Dwitikrishna Sahoo',
  role: 'Project Developer | AI & Machine Learning Researcher',
  project: 'AROGYA — Breast Cancer Intelligence & Research Platform',
  githubUrl: 'https://github.com/DKS96685',
  githubHandle: 'github.com/DKS96685',
  portraitSrc: '/assets/aistudio/Cozy_Caf__Good_Vibes_Portrait_791dfc29.png',
  portraitAlt: 'Portrait photograph of Dwitikrishna Sahoo, developer of AROGYA',
  shortIntro:
    'Project developer and researcher behind AROGYA, combining breast cancer biology exploration, WDBC numerical machine learning, system architecture, and future mammography AI and medical RAG integration.',
  aboutParagraphs: [
    'I am developing AROGYA — Breast Cancer Intelligence & Research Platform as an interdisciplinary research initiative combining biomedical science, machine learning, medical image intelligence, explainable AI and evidence-grounded medical knowledge retrieval.',
    'My work spans biomedical research, breast cancer biology exploration, WDBC dataset analysis, numerical machine learning, model comparison and hyperparameter tuning, application architecture, and frontend engineering.',
    'My objective is to explore how artificial intelligence can responsibly support breast cancer research through numerical analysis, future mammography image classification, suspicious-region localization and citation-grounded medical knowledge integration.',
  ],
  motivation:
    'Bridge biological literacy and disciplined engineering inside one honest, practical platform—avoiding black-box predictions, inflated benchmark claims, and static academic silos.',
  technicalInterests: [
    'Biomedical Research & Breast Cancer Biology',
    'Applied Machine Learning & Hyperparameter Tuning',
    'Medical Image Intelligence & Region Localization',
    'Explainable AI, Calibration & Uncertainty',
    'Evidence-Grounded Retrieval-Augmented Generation (RAG)',
    'Research-Grade Application Architecture & Frontend UI',
  ],
} as const;

export interface DeveloperContribution {
  step: string;
  title: string;
  status: ModuleStatus;
  description: string;
}

export const DEVELOPER_CONTRIBUTIONS: DeveloperContribution[] = [
  {
    step: '01',
    title: 'Biomedical research & breast cancer biology exploration',
    status: 'completed',
    description:
      'Compiled and structured evidence-based educational foundations covering mammary anatomy, benign vs. malignant pathology, FNA cytology, mammography, ultrasound, biopsy, and screening vs. diagnosis.',
  },
  {
    step: '02',
    title: 'WDBC dataset analysis and preprocessing',
    status: 'completed',
    description:
      'Documented the 569-sample, 30-feature Wisconsin Diagnostic Breast Cancer schema (digitized FNA), class composition, measurement groupings, outlier guidance, and fold-safe preprocessing rules.',
  },
  {
    step: '03',
    title: 'Numerical machine learning development',
    status: 'completed',
    description:
      'Implemented and benchmarked five baseline classifiers (Logistic Regression, SVM RBF, Random Forest, KNN, and Decision Tree) using five-fold stratified cross-validation on training splits.',
  },
  {
    step: '04',
    title: 'Model comparison and hyperparameter tuning',
    status: 'completed',
    description:
      'Completed cross-validated hyperparameter optimization for Logistic Regression, SVM (RBF), and Random Forest, keeping baseline CV metrics strictly separate from future test evaluations.',
  },
  {
    step: '05',
    title: 'Application architecture and system design',
    status: 'completed',
    description:
      'Designed the modular dual-modality architecture separating WDBC numerical modeling, future PyTorch mammography inference, medical RAG retrieval, and typed FastAPI endpoint contracts.',
  },
  {
    step: '06',
    title: 'Frontend platform & AROGYA workspace development',
    status: 'in-development',
    description:
      'Built the cinematic intro, public AROGYA landing page, radiology preview viewer, 30-feature WDBC validation form, explainability framework, and analytics views (current runtime on React + Vite; Next.js App Router target architecture).',
  },
  {
    step: '07',
    title: 'Future mammography AI and medical RAG integration',
    status: 'planned',
    description:
      'Next stages will train PyTorch models for mammography classification and suspicious-region localization, deploy FastAPI inference services, and connect citation-verified medical RAG retrieval.',
  },
];

export interface TechStackItem {
  name: string;
  category: string;
  state: 'Active' | 'Target / Planned' | 'Evaluated (ML)';
  iconKey:
    | 'python'
    | 'sklearn'
    | 'pytorch'
    | 'nextjs'
    | 'react'
    | 'typescript'
    | 'tailwind'
    | 'fastapi'
    | 'rag';
  note: string;
}

export const DEVELOPER_TECH_STACK: TechStackItem[] = [
  {
    name: 'Python',
    category: 'Core ML & Backend',
    state: 'Evaluated (ML)',
    iconKey: 'python',
    note: 'Primary language for WDBC preprocessing, modeling, and planned FastAPI services.',
  },
  {
    name: 'Scikit-learn',
    category: 'Numerical ML',
    state: 'Evaluated (ML)',
    iconKey: 'sklearn',
    note: 'Baseline training, 5-fold stratified CV, and hyperparameter tuning on WDBC.',
  },
  {
    name: 'PyTorch',
    category: 'Deep Learning',
    state: 'Target / Planned',
    iconKey: 'pytorch',
    note: 'Planned framework for dual-task mammography classification and localization.',
  },
  {
    name: 'Next.js',
    category: 'Web Architecture',
    state: 'Target / Planned',
    iconKey: 'nextjs',
    note: 'App Router architectural reference; current workspace build runs on Vite + React.',
  },
  {
    name: 'React',
    category: 'UI Framework',
    state: 'Active',
    iconKey: 'react',
    note: 'Component architecture powering the landing page, workspace, viewer, and dashboards.',
  },
  {
    name: 'TypeScript',
    category: 'Type Safety',
    state: 'Active',
    iconKey: 'typescript',
    note: 'Strict typing across research data, validation rules, and planned API contracts.',
  },
  {
    name: 'Tailwind CSS',
    category: 'Styling System',
    state: 'Active',
    iconKey: 'tailwind',
    note: 'Dual dark/light medical workspace theme and responsive layouts.',
  },
  {
    name: 'FastAPI',
    category: 'API Gateway',
    state: 'Target / Planned',
    iconKey: 'fastapi',
    note: 'Planned integration layer serving /api/predict, /api/analyze-image, and /api/rag/query.',
  },
  {
    name: 'RAG Technologies',
    category: 'Knowledge Retrieval',
    state: 'Target / Planned',
    iconKey: 'rag',
    note: 'Planned document parsing, embeddings, vector retrieval, and citation grounding.',
  },
];
