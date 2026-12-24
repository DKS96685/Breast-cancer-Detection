import { useMemo, useState } from 'react';
import { ExternalLink, Search } from 'lucide-react';
import {
  CREDIBLE_REFERENCES,
  PLANNED_ENDPOINTS,
  RESEARCH_ASSETS,
} from '@/src/lib/data/platform';
import { RESEARCH_GLOSSARY, type GlossaryEntry } from '@/src/lib/data/biology';
import { ArchitectureDiagram } from '@/src/components/dashboard/ArchitectureDiagram';
import { SectionHeader } from '@/src/components/shared/SectionHeader';
import { ScientificImage } from '@/src/components/shared/ScientificImage';
import { StatusLabel } from '@/src/components/shared/StatusLabel';
import { ResearchDisclaimer } from '@/src/components/shared/ResearchDisclaimer';
import { cn } from '@/src/lib/utils/cn';

type DomainFilter = 'All' | GlossaryEntry['domain'];

const GLOSSARY_DOMAINS: DomainFilter[] = [
  'All',
  'Biology',
  'Pathology',
  'Machine Learning',
  'Mammography',
  'Methodology',
  'RAG',
];

const LIFECYCLE_STAGES = [
  {
    step: '01',
    title: 'Data acquisition',
    scope: 'Source verified benchmark records (WDBC digitized FNA dataset) separately from future mammography imaging cohorts with documented provenance and licensing.',
    status: 'Verified (WDBC) / Planned (Imaging)',
  },
  {
    step: '02',
    title: 'Data preprocessing',
    scope: 'Inspect distributions, class balance, and outliers; apply fold-scoped standardization for tabular models and view-preserving DICOM normalization for imaging.',
    status: 'Planned pipeline',
  },
  {
    step: '03',
    title: 'Model development',
    scope: 'Train interpretable tabular baselines in scikit-learn (Logistic Regression, SVM, Random Forest, KNN, Decision Tree) and future PyTorch mammography backbones.',
    status: 'Baselines evaluated (CV)',
  },
  {
    step: '04',
    title: 'Model validation',
    scope: 'Evaluate via five-fold stratified cross-validation during selection, keeping hyperparameter tuning separate from locked held-out test-set reporting.',
    status: 'Training CV complete',
  },
  {
    step: '05',
    title: 'Mammography image processing',
    scope: 'Convert medical image formats server-side, verify CC/MLO view metadata, perform quality checks, and standardize spatial resolution without losing micro-calcifications.',
    status: 'Future FastAPI stage',
  },
  {
    step: '06',
    title: 'Localization pipeline',
    scope: 'Develop suspicious-region localization (bounding boxes, segmentation masks, or saliency maps) evaluated on region-level ground truth—never fabricated client-side.',
    status: 'Future research stage',
  },
  {
    step: '07',
    title: 'Explainability',
    scope: 'Pair global/local SHAP attributions for tabular FNA models with spatially audited saliency and uncertainty calibration for mammography outputs.',
    status: 'Planned integration',
  },
  {
    step: '08',
    title: 'Medical knowledge retrieval',
    scope: 'Chunk vetted references (WHO, NCI, NCBI), index dense embeddings, and return grounded RAG answers with verifiable source citations or explicit abstentions.',
    status: 'Planned service',
  },
  {
    step: '09',
    title: 'Integration strategy',
    scope: 'Expose tabular ML, mammography inference, and RAG through independent Python FastAPI endpoints consumed by this React/TypeScript frontend.',
    status: 'Contracts documented',
  },
  {
    step: '10',
    title: 'Research limitations',
    scope: 'Document single-cohort sample limits (WDBC n=569), domain shift, unvalidated imaging performance, and strict non-clinical educational boundaries.',
    status: 'Ongoing governance',
  },
];

const REPRODUCIBILITY_ITEMS = [
  {
    title: 'Strict modality separation',
    detail: 'Numerical WDBC FNA records (569 rows × 30 features) are never mixed with mammography X-ray image datasets or training claims.',
  },
  {
    title: 'Fold-safe preprocessing',
    detail: 'Feature standardization and hyperparameter tuning are scoped strictly inside training cross-validation folds to prevent data leakage.',
  },
  {
    title: 'CV vs. held-out test reporting',
    detail: 'Five-fold stratified cross-validation metrics are never presented as final test-set accuracy, external validation, or clinical performance.',
  },
  {
    title: 'No fabricated outputs',
    detail: 'Confusion matrices, ROC curves, SHAP plots, mammography localization overlays, and RAG citations remain explicitly pending until real artifacts are attached.',
  },
];

const STUDY_LIMITATIONS = [
  'WDBC contains 569 observations from a single historical cohort—insufficient for clinical generalization claims.',
  'No PyTorch mammography model (classification or suspicious-region localization) has been trained or evaluated yet.',
  'No Python FastAPI backend, live inference service, vector database, or LLM retrieval pipeline is connected in this frontend build.',
  'Educational content summarizes WHO, NCI, and NCBI reference material and cannot replace individualized physician evaluation.',
];

export function MethodologyView() {
  const [glossaryDomain, setGlossaryDomain] = useState<DomainFilter>('All');
  const [glossarySearch, setGlossarySearch] = useState('');

  const filteredGlossary = useMemo(() => {
    const q = glossarySearch.trim().toLowerCase();
    return RESEARCH_GLOSSARY.filter((entry) => {
      const domainMatch = glossaryDomain === 'All' || entry.domain === glossaryDomain;
      if (!domainMatch) return false;
      if (!q) return true;
      return (
        entry.term.toLowerCase().includes(q) ||
        entry.definition.toLowerCase().includes(q)
      );
    });
  }, [glossaryDomain, glossarySearch]);

  return (
    <div className="space-y-14 pb-6">
      {/* Header */}
      <section className="space-y-6 border-b border-slate-200 dark:border-slate-800 pb-8">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-slate-600 dark:text-slate-400">
          <span className="font-mono-tabular">Module 08</span>
          <span aria-hidden="true">·</span>
          <span>Technical blueprint &amp; governance</span>
          <span aria-hidden="true">·</span>
          <StatusLabel status="completed" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-center space-y-4">
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-slate-50 leading-tight">
              Research Methodology &amp; Architecture
            </h1>
            <p className="text-[15px] sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-[62ch]">
              Complete architectural contract, validation discipline, planned Python FastAPI endpoints, reproducibility standards, known limitations, and cross-domain research glossary.
            </p>
          </div>
          <div className="lg:col-span-5">
            <ScientificImage
              src={RESEARCH_ASSETS.biomedicalResearchLab}
              alt="Modern computational biology and biomedical informatics research workspace"
              caption="Structured engineering environment separating presentation, statistical modeling, and retrieval."
              aspectClassName="aspect-[4/3] lg:aspect-auto lg:h-full lg:min-h-[220px]"
              className="flex h-full flex-col justify-between"
            />
          </div>
        </div>
      </section>

      {/* Interactive System Architecture */}
      <section className="space-y-6">
        <SectionHeader
          index="01"
          kicker="Decoupled full-stack target"
          title="System Architecture & Data Flow"
          description="Select any component to inspect responsibilities, inputs, outputs, and planned routes connecting the frontend to independent Python research services."
        />
        <ArchitectureDiagram />
      </section>

      {/* 10-Stage Research Lifecycle */}
      <section className="space-y-6">
        <SectionHeader
          index="02"
          kicker="End-to-end discipline"
          title="Ten-Stage Research Lifecycle"
          description="Structured progression from dataset curation and fold-safe validation through future mammography localization, explainability, RAG retrieval, and limitation governance."
        />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {LIFECYCLE_STAGES.map((stage) => (
            <article
              key={stage.step}
              className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1525] p-5 space-y-2"
            >
              <div className="flex items-baseline justify-between gap-3">
                <div className="flex items-baseline gap-2.5 min-w-0">
                  <span className="font-mono-tabular text-xs font-semibold text-teal-700 dark:text-teal-400 shrink-0">
                    {stage.step}
                  </span>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                    {stage.title}
                  </h3>
                </div>
                <span className="text-[11px] text-slate-500 dark:text-slate-400 whitespace-nowrap shrink-0">
                  {stage.status}
                </span>
              </div>
              <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                {stage.scope}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* Planned FastAPI Endpoints */}
      <section className="space-y-5">
        <SectionHeader
          index="03"
          kicker="Integration boundary"
          title="Planned FastAPI Endpoint Contract"
          description="All Python ML, mammography, and RAG endpoints remain unimplemented in this frontend release and are documented cleanly for subsequent backend integration."
        />
        <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1525] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                  <th className="px-5 py-3 font-medium">Method</th>
                  <th className="px-4 py-3 font-medium">Endpoint</th>
                  <th className="px-4 py-3 font-medium">Service</th>
                  <th className="px-4 py-3 font-medium">Purpose</th>
                  <th className="px-5 py-3 font-medium">State</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800/80">
                {PLANNED_ENDPOINTS.map((ep) => (
                  <tr key={ep.path}>
                    <td className="px-5 py-3 font-mono-tabular font-semibold text-teal-700 dark:text-teal-400">
                      {ep.method}
                    </td>
                    <td className="px-4 py-3 font-mono-tabular text-slate-900 dark:text-slate-100 whitespace-nowrap">
                      {ep.path}
                    </td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-400 whitespace-nowrap">
                      {ep.service}
                    </td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-400">
                      {ep.purpose}
                    </td>
                    <td className="px-5 py-3 text-slate-500 dark:text-slate-400 whitespace-nowrap">
                      {ep.status}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Reproducibility & Limitations */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1525] p-6 space-y-4">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-50">
            Reproducibility &amp; Scientific Integrity Rules
          </h2>
          <dl className="divide-y divide-slate-200 dark:divide-slate-800">
            {REPRODUCIBILITY_ITEMS.map((item) => (
              <div key={item.title} className="py-3.5 first:pt-0 last:pb-0 space-y-1">
                <dt className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {item.title}
                </dt>
                <dd className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  {item.detail}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="lg:col-span-5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1525] p-6 flex flex-col justify-between space-y-5">
          <div className="space-y-3">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-50">
              Current Research Limitations
            </h2>
            <ul className="space-y-2.5 list-disc pl-5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              {STUDY_LIMITATIONS.map((lim) => (
                <li key={lim}>{lim}</li>
              ))}
            </ul>
          </div>

          <div className="border-t border-slate-200 dark:border-slate-800 pt-4 space-y-2">
            <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
              Primary references
            </p>
            <div className="flex flex-wrap gap-x-4 gap-y-1.5">
              {CREDIBLE_REFERENCES.map((ref) => (
                <a
                  key={ref.id}
                  href={ref.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs text-teal-700 hover:underline dark:text-teal-400"
                >
                  <span>{ref.organization.split('(')[0].trim()}</span>
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Searchable Cross-Domain Glossary */}
      <section className="space-y-6">
        <SectionHeader
          index="04"
          kicker="Shared terminology"
          title="Interdisciplinary Glossary"
          description="Unified reference spanning breast biology, pathology, tabular machine learning, mammography, methodology, and Retrieval-Augmented Generation."
        />

        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-1.5">
            {GLOSSARY_DOMAINS.map((domain) => (
              <button
                key={domain}
                type="button"
                onClick={() => setGlossaryDomain(domain)}
                className={cn(
                  'rounded-md border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0',
                  glossaryDomain === domain
                    ? 'border-teal-600 bg-teal-50 text-teal-800 dark:border-teal-500 dark:bg-teal-500/15 dark:text-teal-300'
                    : 'border-slate-200 text-slate-600 hover:border-slate-300 dark:border-slate-800 dark:text-slate-400 dark:hover:border-slate-700',
                )}
              >
                {domain}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-64 shrink-0">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={glossarySearch}
              onChange={(e) => setGlossarySearch(e.target.value)}
              placeholder="Search glossary terms..."
              aria-label="Search glossary terms"
              className="w-full rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1525] pl-9 pr-3 py-2 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500/60"
            />
          </div>
        </div>

        <dl className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredGlossary.length === 0 ? (
            <div className="md:col-span-2 lg:col-span-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1525] p-8 text-center text-sm text-slate-500 dark:text-slate-400">
              No glossary terms match &ldquo;{glossarySearch}&rdquo;.
            </div>
          ) : (
            filteredGlossary.map((entry) => (
              <div
                key={entry.term}
                className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1525] p-4 space-y-1.5"
              >
                <p className="text-[11px] font-medium text-teal-700 dark:text-teal-400">
                  {entry.domain}
                </p>
                <dt className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {entry.term}
                </dt>
                <dd className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  {entry.definition}
                </dd>
              </div>
            ))
          )}
        </dl>
      </section>

      <ResearchDisclaimer compact />
    </div>
  );
}
