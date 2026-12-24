import { ArrowDown, ArrowRight, ExternalLink } from 'lucide-react';
import type { RoutePath } from '@/src/types/research';
import type { Theme } from '@/src/hooks/useTheme';
import {
  BASELINE_CV_MODELS,
  CREDIBLE_REFERENCES,
  PHASE_ROADMAP,
  PLANNED_ENDPOINTS,
  PLATFORM_META,
  RESEARCH_ASSETS,
  RESEARCH_MODULES,
  RESEARCH_OBJECTIVES,
  WDBC_SUMMARY,
} from '@/src/lib/data/platform';
import { ScientificImage } from '@/src/components/shared/ScientificImage';
import { SectionHeader } from '@/src/components/shared/SectionHeader';
import { StatusLabel } from '@/src/components/shared/StatusLabel';
import { ResearchDisclaimer } from '@/src/components/shared/ResearchDisclaimer';
import { ResearchWorkflowStrip } from '@/src/components/dashboard/ResearchWorkflowStrip';
import { DatasetCompositionChart } from '@/src/components/dashboard/DatasetCompositionChart';
import { ModelCvChart } from '@/src/components/dashboard/ModelCvChart';
import { ArchitectureDiagram } from '@/src/components/dashboard/ArchitectureDiagram';
import { formatMetric } from '@/src/lib/utils/cn';

interface OverviewViewProps {
  theme: Theme;
  onNavigate: (route: RoutePath) => void;
}

export function OverviewView({ theme, onNavigate }: OverviewViewProps) {
  const scrollToArchitecture = () => {
    const el = document.getElementById('architecture');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="space-y-16 lg:space-y-20 pb-6">
      {/* 1. Hero Section */}
      <section aria-label="Research overview introduction" className="space-y-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-center space-y-6">
            <div className="space-y-4">
              <p className="text-xs font-medium text-slate-600 dark:text-slate-400">
                <span>{PLATFORM_META.phase}</span>
                <span aria-hidden="true" className="mx-2 text-slate-400 dark:text-slate-600">
                  ·
                </span>
                <span>Biological Science &amp; Computational Intelligence</span>
              </p>

              <h1 className="text-[clamp(2rem,3.6vw,3.1rem)] font-bold tracking-tight text-slate-900 dark:text-slate-50 leading-[1.08]">
                Breast Cancer Intelligence &amp; Research Platform
              </h1>

              <p className="text-[15px] sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-[60ch]">
                {PLATFORM_META.mission}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => onNavigate('/image-intelligence')}
                className="inline-flex items-center gap-2 rounded-md bg-teal-700 px-5 py-2.5 text-sm font-medium text-white hover:bg-teal-800 dark:bg-teal-500 dark:text-slate-950 dark:hover:bg-teal-400 transition-colors whitespace-nowrap shrink-0 min-h-[42px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500/60"
              >
                <span>Open Mammography Lab</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('/research')}
                className="inline-flex items-center gap-2 rounded-md border border-slate-300 dark:border-slate-700 bg-transparent px-5 py-2.5 text-sm font-medium text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/70 transition-colors whitespace-nowrap shrink-0 min-h-[42px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500/60"
              >
                <span>View ML Benchmarks</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={scrollToArchitecture}
                className="inline-flex items-center gap-1.5 px-2 py-2 text-xs font-medium text-slate-600 hover:text-teal-700 dark:text-slate-400 dark:hover:text-teal-400 transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
              >
                <span>Architecture</span>
                <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>

            <div className="pt-2 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-500 dark:text-slate-400 border-t border-slate-200 dark:border-slate-800">
              <span>Dataset: WDBC (digitized FNA cytology)</span>
              <span aria-hidden="true" className="hidden sm:inline text-slate-300 dark:text-slate-700">·</span>
              <span>Backend services: Planned (FastAPI)</span>
              <span aria-hidden="true" className="hidden sm:inline text-slate-300 dark:text-slate-700">·</span>
              <span>Scope: Research &amp; education only</span>
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col">
            <ScientificImage
              src={RESEARCH_ASSETS.heroCellularAtlas}
              alt="Dark-field fluorescence style visualization of organized ductal epithelial cellular architecture"
              caption="Conceptual rendering of organized mammary ductal epithelium."
              creditLabel="Illustrative visual"
              aspectClassName="aspect-[16/10] lg:aspect-auto lg:h-full lg:min-h-[300px]"
              className="flex h-full flex-col justify-between"
              priority
            />
          </div>
        </div>

        {/* Full-width Verified KPI Strip */}
        <div
          aria-label="Verified WDBC dataset statistics"
          className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 divide-x divide-slate-200 dark:divide-slate-800 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1525]"
        >
          <div className="p-5 sm:p-6">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Total WDBC records
            </p>
            <p className="mt-2 font-mono-tabular text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">
              {WDBC_SUMMARY.totalSamples}
            </p>
            <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
              Digitized FNA mass samples
            </p>
          </div>
          <div className="p-5 sm:p-6">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Numerical features
            </p>
            <p className="mt-2 font-mono-tabular text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">
              {WDBC_SUMMARY.numericalFeatures}
            </p>
            <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
              10 base × Mean, SE, Worst
            </p>
          </div>
          <div className="p-5 sm:p-6">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Benign samples
            </p>
            <p className="mt-2 font-mono-tabular text-3xl font-semibold tracking-tight text-teal-700 dark:text-teal-400">
              {WDBC_SUMMARY.benignCount}
            </p>
            <p className="mt-1.5 font-mono-tabular text-xs text-slate-500 dark:text-slate-400">
              ≈ {WDBC_SUMMARY.benignPercent.toFixed(2)}% of dataset
            </p>
          </div>
          <div className="p-5 sm:p-6">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Malignant samples
            </p>
            <p className="mt-2 font-mono-tabular text-3xl font-semibold tracking-tight text-sky-700 dark:text-sky-400">
              {WDBC_SUMMARY.malignantCount}
            </p>
            <p className="mt-1.5 font-mono-tabular text-xs text-slate-500 dark:text-slate-400">
              ≈ {WDBC_SUMMARY.malignantPercent.toFixed(2)}% of dataset
            </p>
          </div>
        </div>
      </section>

      {/* 2. End-to-End Research Workflow */}
      <section className="space-y-6">
        <SectionHeader
          index="01"
          kicker="Integrated research pipeline"
          title="End-to-End System Workflow"
          description="Select any stage below to review its scope, current development status, and destination module. Phase 1 establishes the frontend architecture while subsequent services progress in structured phases."
        />
        <ResearchWorkflowStrip onNavigate={onNavigate} />
      </section>

      {/* 3. Verified Dataset Snapshot & ML Cross-Validation Benchmarks */}
      <section className="space-y-6">
        <SectionHeader
          index="02"
          kicker="Verified project data"
          title="Dataset Composition & Baseline Cross-Validation Results"
          description="Figures below reflect the verified WDBC dataset specification and five-fold stratified cross-validation results computed on training splits only. They are not final held-out test-set or clinical scores."
          action={
            <button
              type="button"
              onClick={() => onNavigate('/research')}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-teal-700 hover:text-teal-800 dark:text-teal-400 dark:hover:text-teal-300 transition-colors whitespace-nowrap"
            >
              <span>View ML Lab details</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          }
        />

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-5">
            <DatasetCompositionChart theme={theme} />
          </div>
          <div className="lg:col-span-7">
            <ModelCvChart theme={theme} />
          </div>
        </div>

        {/* Compact full baseline reference table */}
        <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1525] overflow-hidden">
          <div className="flex flex-col gap-1 border-b border-slate-200 dark:border-slate-800 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Baseline Five-Fold Stratified CV Reference Table
            </h3>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Training cross-validation metrics · Not test-set accuracy
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[660px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                  <th className="px-5 py-3 font-medium">Model</th>
                  <th className="px-4 py-3 font-medium">Family</th>
                  <th className="px-4 py-3 text-right font-medium">Accuracy</th>
                  <th className="px-4 py-3 text-right font-medium">Precision</th>
                  <th className="px-4 py-3 text-right font-medium">Recall</th>
                  <th className="px-4 py-3 text-right font-medium">F1-score</th>
                  <th className="px-5 py-3 text-right font-medium">ROC-AUC</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800/80">
                {BASELINE_CV_MODELS.map((model) => (
                  <tr
                    key={model.id}
                    className="hover:bg-slate-50/80 dark:hover:bg-slate-800/30 transition-colors"
                  >
                    <td className="px-5 py-3 font-medium text-slate-900 dark:text-slate-100 whitespace-nowrap">
                      {model.name}
                    </td>
                    <td className="px-4 py-3 text-slate-500 dark:text-slate-400 whitespace-nowrap">
                      {model.family}
                    </td>
                    <td className="px-4 py-3 text-right font-mono-tabular text-slate-700 dark:text-slate-300">
                      {formatMetric(model.accuracy)}
                    </td>
                    <td className="px-4 py-3 text-right font-mono-tabular text-slate-700 dark:text-slate-300">
                      {formatMetric(model.precision)}
                    </td>
                    <td className="px-4 py-3 text-right font-mono-tabular text-slate-700 dark:text-slate-300">
                      {formatMetric(model.recall)}
                    </td>
                    <td className="px-4 py-3 text-right font-mono-tabular text-slate-700 dark:text-slate-300">
                      {formatMetric(model.f1Score)}
                    </td>
                    <td className="px-5 py-3 text-right font-mono-tabular font-semibold text-teal-700 dark:text-teal-400">
                      {formatMetric(model.rocAuc)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* 4. Biological & Computational Research Objectives */}
      <section className="space-y-6">
        <SectionHeader
          index="03"
          kicker="Interdisciplinary mandate"
          title="Research Objectives"
          description="Integrating biological literacy with disciplined machine learning evaluation avoids black-box framing and clarifies what tabular cytology features can and cannot represent."
        />

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
          <div className="lg:col-span-7 divide-y divide-slate-200 dark:divide-slate-800 border-y border-slate-200 dark:border-slate-800">
            {RESEARCH_OBJECTIVES.map((obj) => (
              <div key={obj.id} className="py-5 grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-4">
                <div className="sm:col-span-4 space-y-1">
                  <p className="font-mono-tabular text-xs text-teal-700 dark:text-teal-400">
                    {obj.index}
                  </p>
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    {obj.domain}
                  </p>
                </div>
                <div className="sm:col-span-8 space-y-1.5">
                  <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                    {obj.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                    {obj.description}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="lg:col-span-5 space-y-5">
            <ScientificImage
              src={RESEARCH_ASSETS.fnaMicroscopyReference}
              alt="Digitized fine needle aspirate cytology style reference showing translucent cellular nuclei"
              caption="WDBC records quantify nuclear geometry from digitized FNA cytology slides rather than raw breast photographs."
              creditLabel="Illustrative cytology"
              aspectClassName="aspect-[4/3]"
            />
            <div className="space-y-1.5 border-t border-slate-200 dark:border-slate-800 pt-4">
              <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                Dataset modality clarification
              </p>
              <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                {WDBC_SUMMARY.dataOriginNote}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Proposed System Architecture */}
      <section id="architecture" className="scroll-mt-24 space-y-6">
        <SectionHeader
          index="04"
          kicker="Planned backend integration"
          title="System Architecture Overview"
          description="The platform separates the React/TypeScript research interface from a future Python FastAPI gateway coordinating three independent research services. None of the Python services are currently connected."
        />

        <ArchitectureDiagram />

        <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1525] overflow-hidden">
          <div className="border-b border-slate-200 dark:border-slate-800 px-5 py-4 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Planned FastAPI Endpoint Contract
            </h3>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Interface specification only · No backend connected
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                  <th className="px-5 py-2.5 font-medium">Method</th>
                  <th className="px-4 py-2.5 font-medium">Route</th>
                  <th className="px-4 py-2.5 font-medium">Target Service</th>
                  <th className="px-4 py-2.5 font-medium">Purpose</th>
                  <th className="px-5 py-2.5 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800/80">
                {PLANNED_ENDPOINTS.map((ep) => (
                  <tr key={ep.path}>
                    <td className="px-5 py-3 font-mono-tabular font-semibold text-teal-700 dark:text-teal-400 whitespace-nowrap">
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

      {/* 6. Development Progress & Module Directory */}
      <section className="space-y-6">
        <SectionHeader
          index="05"
          kicker="Complete frontend navigation"
          title="Development Status & Module Directory"
          description="All nine research pages are implemented in the frontend. Modules requiring trained models or Python backend services clearly indicate planned offline status with zero fabricated outputs."
        />

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
          {/* 9 Modules list */}
          <div className="lg:col-span-8 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1525] divide-y divide-slate-200 dark:divide-slate-800">
            {RESEARCH_MODULES.map((mod) => (
              <button
                key={mod.id}
                type="button"
                onClick={() => onNavigate(mod.route)}
                className="group flex w-full flex-col gap-2 px-5 py-4 text-left hover:bg-slate-50 dark:hover:bg-slate-800/35 transition-colors sm:flex-row sm:items-center sm:justify-between focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-teal-500/60"
              >
                <div className="space-y-1 max-w-xl">
                  <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-mono-tabular">{mod.order}</span>
                    <span aria-hidden="true">·</span>
                    <span>{mod.phaseLabel}</span>
                  </div>
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 group-hover:text-teal-700 dark:group-hover:text-teal-400 transition-colors">
                    {mod.title}
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {mod.summary}
                  </p>
                </div>
                <div className="flex items-center gap-4 shrink-0">
                  <StatusLabel status={mod.status} />
                  <ArrowRight
                    className="h-4 w-4 text-slate-400 group-hover:text-teal-600 dark:group-hover:text-teal-400 group-hover:translate-x-0.5 transition-all"
                    aria-hidden="true"
                  />
                </div>
              </button>
            ))}
          </div>

          {/* 6-Phase roadmap + workspace visual */}
          <div className="lg:col-span-4 space-y-6">
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1525] p-5 space-y-4">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Delivery Phases
              </h3>
              <ol className="divide-y divide-slate-200 dark:divide-slate-800">
                {PHASE_ROADMAP.map((item) => (
                  <li key={item.phase} className="py-3 first:pt-0 last:pb-0 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono-tabular text-xs font-medium text-slate-900 dark:text-slate-100">
                        {item.phase}
                      </span>
                      <StatusLabel status={item.status} />
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                      {item.scope}
                    </p>
                  </li>
                ))}
              </ol>
            </div>

            <ScientificImage
              src={RESEARCH_ASSETS.biomedicalResearchLab}
              alt="Modern computational biology research workstation"
              caption="Structured engineering progression from frontend shell to verified Python integrations."
              aspectClassName="aspect-[4/3]"
            />
          </div>
        </div>
      </section>

      {/* 7. Authoritative Reference Anchors */}
      <section className="space-y-5 border-t border-slate-200 dark:border-slate-800 pt-10">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Core Scientific &amp; Dataset References
          </h2>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Authoritative external sources
          </span>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {CREDIBLE_REFERENCES.map((ref) => (
            <a
              key={ref.id}
              href={ref.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex flex-col justify-between gap-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1525] p-4 hover:border-teal-600/60 dark:hover:border-teal-500/50 transition-colors"
            >
              <div className="space-y-1.5">
                <p className="text-[11px] font-medium text-teal-700 dark:text-teal-400">
                  {ref.organization}
                </p>
                <p className="text-sm font-medium text-slate-900 dark:text-slate-100 leading-snug">
                  {ref.title}
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  {ref.scope}
                </p>
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 group-hover:text-teal-700 dark:text-slate-400 dark:group-hover:text-teal-400">
                <span>View source</span>
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </span>
            </a>
          ))}
        </div>
      </section>

      <ResearchDisclaimer />
    </div>
  );
}
