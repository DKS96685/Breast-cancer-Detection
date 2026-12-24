import { useMemo, useState } from 'react';
import { ExternalLink, Search } from 'lucide-react';
import {
  RESEARCH_GLOSSARY,
  TECHNICAL_REFERENCES,
  type GlossaryEntry,
} from '@/src/lib/data/biology';
import { CREDIBLE_REFERENCES } from '@/src/lib/data/platform';
import { SectionHeader } from '@/src/components/shared/SectionHeader';
import { StatusLabel } from '@/src/components/shared/StatusLabel';
import { ResearchDisclaimer } from '@/src/components/shared/ResearchDisclaimer';
import { cn } from '@/src/lib/utils/cn';

type GlossaryDomain = 'All' | GlossaryEntry['domain'];

const GLOSSARY_DOMAINS: GlossaryDomain[] = [
  'All',
  'Biology',
  'Pathology',
  'Machine Learning',
  'Mammography',
  'Methodology',
  'RAG',
];

const INTEGRITY_CATEGORIES = [
  {
    label: 'Verified Project Findings',
    description:
      'Exact WDBC dataset dimensions (569 samples, 30 features, 357 benign, 212 malignant), five-fold stratified training CV baseline scores, and three tuned CV ROC-AUC results.',
  },
  {
    label: 'Established Medical Knowledge',
    description:
      'Educational biology, anatomy, cytology, screening vs. diagnosis, and modality summaries anchored to WHO, NCI, and NCBI reference material.',
  },
  {
    label: 'Illustrative Interface Elements',
    description:
      'Conceptual microscopy plates, schematic ductal progression SVG, client-side local image preview frame, and example RAG questions showing intended future UX.',
  },
  {
    label: 'Planned Functionality',
    description:
      'Live FastAPI inference, raw CSV correlation heatmaps, PyTorch mammography classification/localization models, SHAP/Grad-CAM outputs, and vector retrieval.',
  },
];

export function ResourcesView() {
  const [domain, setDomain] = useState<GlossaryDomain>('All');
  const [query, setQuery] = useState('');

  const filteredGlossary = useMemo(() => {
    const q = query.trim().toLowerCase();
    return RESEARCH_GLOSSARY.filter((entry) => {
      const matchesDomain = domain === 'All' || entry.domain === domain;
      if (!matchesDomain) return false;
      if (!q) return true;
      return (
        entry.term.toLowerCase().includes(q) ||
        entry.definition.toLowerCase().includes(q) ||
        entry.domain.toLowerCase().includes(q)
      );
    });
  }, [domain, query]);

  const medicalRefs = CREDIBLE_REFERENCES.filter((r) => r.id !== 'uci-wdbc');
  const datasetRef = CREDIBLE_REFERENCES.find((r) => r.id === 'uci-wdbc');

  return (
    <div className="space-y-14 pb-6">
      {/* Header */}
      <section className="space-y-5 border-b border-slate-200 dark:border-slate-800 pb-8">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-slate-600 dark:text-slate-400">
          <span className="font-mono-tabular">Module 09</span>
          <span aria-hidden="true">·</span>
          <span>Documentation &amp; terminology</span>
          <span aria-hidden="true">·</span>
          <StatusLabel status="completed" />
        </div>

        <div className="max-w-3xl space-y-3">
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-slate-50 leading-tight">
            Research Resources &amp; Glossary
          </h1>
          <p className="text-[15px] sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            Centralized reference library linking verified medical, dataset, and technical documentation alongside a searchable glossary spanning biology, machine learning, mammography, methodology, and RAG.
          </p>
        </div>
      </section>

      {/* Searchable Glossary */}
      <section className="space-y-6">
        <SectionHeader
          index="01"
          kicker="Cross-domain lexicon"
          title="Searchable Research Glossary"
          description={`Browse ${RESEARCH_GLOSSARY.length} core terms across biology, pathology, machine learning, mammography, research methodology, and RAG.`}
        />

        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-1.5">
            {GLOSSARY_DOMAINS.map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setDomain(d)}
                className={cn(
                  'rounded-md border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0',
                  domain === d
                    ? 'border-teal-600 bg-teal-50 text-teal-800 dark:border-teal-500 dark:bg-teal-500/15 dark:text-teal-300'
                    : 'border-slate-200 text-slate-600 hover:border-slate-300 dark:border-slate-800 dark:text-slate-400 dark:hover:border-slate-700',
                )}
              >
                {d}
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
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search terminology..."
              aria-label="Search glossary terminology"
              className="w-full rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1525] pl-9 pr-3 py-2 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500/60"
            />
          </div>
        </div>

        <dl className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredGlossary.length === 0 ? (
            <div className="md:col-span-2 lg:col-span-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1525] p-8 text-center text-sm text-slate-500 dark:text-slate-400">
              No glossary terms match &ldquo;{query}&rdquo;.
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

      {/* Credible Medical & Dataset References */}
      <section className="space-y-6">
        <SectionHeader
          index="02"
          kicker="Verified external sources"
          title="Medical & Dataset Documentation"
          description="Only real, identifiable institutional sources are listed. No research papers or citations are fabricated."
        />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
          {datasetRef && (
            <a
              href={datasetRef.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex flex-col justify-between gap-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1525] p-5 hover:border-teal-600/60 dark:hover:border-teal-500/50 transition-colors"
            >
              <div className="space-y-1.5">
                <p className="text-[11px] font-medium text-sky-700 dark:text-sky-400">
                  Dataset Documentation
                </p>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 leading-snug">
                  {datasetRef.title}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  {datasetRef.scope}
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 group-hover:text-teal-700 dark:text-slate-400 dark:group-hover:text-teal-400">
                <span>UCI Repository</span>
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </span>
            </a>
          )}

          {medicalRefs.map((ref) => (
            <a
              key={ref.id}
              href={ref.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex flex-col justify-between gap-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1525] p-5 hover:border-teal-600/60 dark:hover:border-teal-500/50 transition-colors"
            >
              <div className="space-y-1.5">
                <p className="text-[11px] font-medium text-teal-700 dark:text-teal-400">
                  {ref.organization}
                </p>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 leading-snug">
                  {ref.title}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  {ref.scope}
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 group-hover:text-teal-700 dark:text-slate-400 dark:group-hover:text-teal-400">
                <span>Open reference</span>
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </span>
            </a>
          ))}
        </div>
      </section>

      {/* Technical Documentation */}
      <section className="space-y-6">
        <SectionHeader
          index="03"
          kicker="Engineering stack references"
          title="Technical Documentation"
          description="Official documentation for the frontend platform and planned Python machine learning, imaging, and API services."
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 items-stretch">
          {TECHNICAL_REFERENCES.map((tech) => (
            <a
              key={tech.id}
              href={tech.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex flex-col justify-between gap-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1525] p-5 hover:border-teal-600/60 dark:hover:border-teal-500/50 transition-colors"
            >
              <div className="space-y-1">
                <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  {tech.category}
                </p>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {tech.title}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  {tech.description}
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-teal-700 dark:text-teal-400">
                <span>{tech.organization}</span>
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </span>
            </a>
          ))}
        </div>
      </section>

      {/* Scientific Data Integrity Legend */}
      <section className="space-y-5">
        <SectionHeader
          index="04"
          kicker="Provenance transparency"
          title="How Content Is Categorized Across the Platform"
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {INTEGRITY_CATEGORIES.map((cat) => (
            <div
              key={cat.label}
              className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1525] p-5 space-y-2"
            >
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                {cat.label}
              </h3>
              <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                {cat.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      <ResearchDisclaimer compact />
    </div>
  );
}
