import { useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, ExternalLink, Info, Search } from 'lucide-react';
import {
  BIOLOGY_TOPICS,
  MODALITY_COMPARISON,
  RESEARCH_GLOSSARY,
  type BiologyTopic,
} from '@/src/lib/data/biology';
import { CREDIBLE_REFERENCES, RESEARCH_ASSETS } from '@/src/lib/data/platform';
import { SectionHeader } from '@/src/components/shared/SectionHeader';
import { ScientificImage } from '@/src/components/shared/ScientificImage';
import { ResearchDisclaimer } from '@/src/components/shared/ResearchDisclaimer';
import { StatusLabel } from '@/src/components/shared/StatusLabel';
import { cn } from '@/src/lib/utils/cn';

type CategoryFilter = 'All' | BiologyTopic['category'];
type DuctalStage = 'normal' | 'in-situ' | 'invasive';

const CATEGORY_FILTERS: CategoryFilter[] = [
  'All',
  'Anatomy & Tissue',
  'Cellular Behaviour',
  'Diagnostic Modalities',
  'Clinical Pathways',
];

const DUCTAL_STAGE_INFO: Record<
  DuctalStage,
  { title: string; subtitle: string; description: string; basementState: string }
> = {
  normal: {
    title: 'Normal Ductal Architecture',
    subtitle: 'Ordered luminal & myoepithelial lining',
    description:
      'Uniform epithelial cells form a smooth single inner ring around an open central lumen, surrounded by an outer myoepithelial layer and an intact basement membrane.',
    basementState: 'Intact barrier · Organized nuclei',
  },
  'in-situ': {
    title: 'Proliferation In Situ (e.g., DCIS)',
    subtitle: 'Abnormal growth confined inside the duct',
    description:
      'Atypical epithelial cells divide rapidly and begin filling the lumen with variable nuclear shapes and sizes, but remain strictly contained inside the basement membrane.',
    basementState: 'Intact barrier · No stromal invasion',
  },
  invasive: {
    title: 'Invasive Carcinoma Pattern',
    subtitle: 'Breach into surrounding breast stroma',
    description:
      'Malignant cells cross the disrupted basement membrane into adjacent fibro-adipose tissue, gaining access to lymphatic and vascular networks.',
    basementState: 'Disrupted barrier · Requires pathology confirmation',
  },
};

export function BiologyView() {
  const [category, setCategory] = useState<CategoryFilter>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({
    'breast-anatomy': true,
    'benign-vs-malignant': true,
  });
  const [ductalStage, setDuctalStage] = useState<DuctalStage>('normal');

  const filteredTopics = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return BIOLOGY_TOPICS.filter((topic) => {
      const matchesCat = category === 'All' || topic.category === category;
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        topic.title.toLowerCase().includes(q) ||
        topic.simpleExplanation.toLowerCase().includes(q) ||
        topic.technicalExplanation.toLowerCase().includes(q) ||
        topic.keyTakeaway.toLowerCase().includes(q)
      );
    });
  }, [category, searchQuery]);

  const toggleTopic = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const activeStage = DUCTAL_STAGE_INFO[ductalStage];
  const bioRefs = CREDIBLE_REFERENCES.filter((r) => r.id !== 'uci-wdbc');

  return (
    <div className="space-y-14 pb-6">
      {/* Header */}
      <section className="space-y-6 border-b border-slate-200 dark:border-slate-800 pb-8">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-slate-600 dark:text-slate-400">
          <span className="font-mono-tabular">Module 02</span>
          <span aria-hidden="true">·</span>
          <span>Educational foundation</span>
          <span aria-hidden="true">·</span>
          <StatusLabel status="completed" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-center space-y-4">
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-slate-50 leading-tight">
              Breast Cancer Biology
            </h1>
            <p className="text-[15px] sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-[62ch]">
              Evidence-based anatomical and cellular context connecting mammary ductal-lobular structure, histopathology, fine needle aspiration cytology, and diagnostic imaging modalities.
            </p>
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-100/75 dark:bg-[#0C1525] p-4 max-w-[62ch]">
              <div className="flex items-start gap-3">
                <Info className="h-4 w-4 shrink-0 mt-0.5 text-teal-700 dark:text-teal-400" aria-hidden="true" />
                <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  <strong className="font-semibold text-slate-900 dark:text-slate-100">Clinical boundary:</strong>{' '}
                  A visible breast change or symptom cannot independently establish a cancer diagnosis. Educational material below summarizes established reference knowledge (WHO, NCI, NCBI), not personalized medical advice.
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5">
            <ScientificImage
              src={RESEARCH_ASSETS.histopathologyTissueVisual}
              alt="Microscopy style rendering of organized normal glandular epithelial tissue architecture"
              caption="Conceptual plate illustrating ordered glandular lumens and surrounding basement membranes."
              creditLabel="Illustrative histology"
              aspectClassName="aspect-[4/3] lg:aspect-auto lg:h-full lg:min-h-[260px]"
              className="flex h-full flex-col justify-between"
            />
          </div>
        </div>
      </section>

      {/* Interactive Conceptual Diagram: Ductal Progression */}
      <section className="space-y-6">
        <SectionHeader
          index="01"
          kicker="Interactive schematic diagram"
          title="Ductal Cross-Section: Normal to Invasive Progression"
          description="Toggle between structural states to examine how epithelial cell organization and basement membrane integrity change across stages."
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-7 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1525] p-5 sm:p-6 flex flex-col justify-between space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              {(['normal', 'in-situ', 'invasive'] as DuctalStage[]).map((stage) => (
                <button
                  key={stage}
                  type="button"
                  onClick={() => setDuctalStage(stage)}
                  className={cn(
                    'rounded-md border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0',
                    ductalStage === stage
                      ? 'border-teal-600 bg-teal-50 text-teal-800 dark:border-teal-500 dark:bg-teal-500/15 dark:text-teal-300'
                      : 'border-slate-200 text-slate-600 hover:border-slate-300 hover:text-slate-900 dark:border-slate-800 dark:text-slate-400 dark:hover:border-slate-700',
                  )}
                >
                  {stage === 'normal'
                    ? 'Normal duct'
                    : stage === 'in-situ'
                      ? 'Carcinoma in situ'
                      : 'Invasive pattern'}
                </button>
              ))}
            </div>

            <div className="flex items-center justify-center rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#070D19] p-4 sm:p-6">
              <svg
                viewBox="0 0 420 220"
                className="w-full max-w-[440px] h-auto"
                role="img"
                aria-label={activeStage.title}
              >
                {/* Stroma background */}
                <rect x="0" y="0" width="420" height="220" fill="transparent" />
                {/* Basement membrane ring */}
                <circle
                  cx="210"
                  cy="110"
                  r="82"
                  fill="none"
                  className={cn(
                    ductalStage === 'invasive'
                      ? 'stroke-amber-500'
                      : 'stroke-teal-600 dark:stroke-teal-400',
                  )}
                  strokeWidth="3.5"
                  strokeDasharray={ductalStage === 'invasive' ? '14 10 6 12' : 'none'}
                />
                {/* Outer myoepithelial ring */}
                <circle
                  cx="210"
                  cy="110"
                  r="74"
                  fill="none"
                  className="stroke-slate-400/50 dark:stroke-slate-600/70"
                  strokeWidth="2"
                  strokeDasharray="3 5"
                />

                {/* Normal epithelial ring */}
                {ductalStage === 'normal' &&
                  Array.from({ length: 16 }).map((_, i) => {
                    const angle = (i / 16) * Math.PI * 2;
                    const x = 210 + Math.cos(angle) * 58;
                    const y = 110 + Math.sin(angle) * 58;
                    return (
                      <g key={i}>
                        <circle
                          cx={x}
                          cy={y}
                          r="11"
                          className="fill-teal-500/20 stroke-teal-700 dark:stroke-teal-400"
                          strokeWidth="1.2"
                        />
                        <circle cx={x} cy={y} r="3.8" className="fill-teal-700 dark:fill-teal-300" />
                      </g>
                    );
                  })}

                {/* In situ proliferation filling lumen inside intact barrier */}
                {ductalStage === 'in-situ' &&
                  [
                    [210, 52], [238, 59], [259, 80], [268, 108], [260, 138],
                    [240, 160], [210, 168], [181, 160], [160, 139], [152, 110],
                    [160, 81], [182, 60], [190, 86], [228, 86], [236, 116],
                    [212, 136], [186, 120], [208, 108], [226, 136],
                  ].map(([cx, cy], idx) => (
                    <g key={idx}>
                      <circle
                        cx={cx}
                        cy={cy}
                        r={10 + (idx % 3) * 1.6}
                        className="fill-sky-500/25 stroke-sky-700 dark:stroke-sky-400"
                        strokeWidth="1.2"
                      />
                      <circle
                        cx={cx + (idx % 2 === 0 ? 1 : -1)}
                        cy={cy}
                        r={3.5 + (idx % 3) * 0.9}
                        className="fill-sky-700 dark:fill-sky-300"
                      />
                    </g>
                  ))}

                {/* Invasive breach outside broken basement membrane */}
                {ductalStage === 'invasive' &&
                  [
                    [210, 54], [240, 62], [262, 82], [265, 114], [255, 146],
                    [234, 164], [200, 166], [174, 152], [155, 122], [158, 92],
                    [184, 66], [194, 96], [224, 96], [232, 128], [204, 136],
                    // invading stromal cells
                    [304, 96], [326, 114], [312, 136], [344, 128], [326, 80],
                    [118, 142], [102, 160],
                  ].map(([cx, cy], idx) => {
                    const isOutside = idx >= 15;
                    return (
                      <g key={idx}>
                        <circle
                          cx={cx}
                          cy={cy}
                          r={isOutside ? 9 + (idx % 2) * 2.5 : 10 + (idx % 3) * 1.4}
                          className={
                            isOutside
                              ? 'fill-amber-500/25 stroke-amber-600 dark:stroke-amber-400'
                              : 'fill-sky-500/25 stroke-sky-700 dark:stroke-sky-400'
                          }
                          strokeWidth="1.2"
                        />
                        <circle
                          cx={cx}
                          cy={cy}
                          r={4 + (idx % 3) * 0.8}
                          className={
                            isOutside
                              ? 'fill-amber-700 dark:fill-amber-300'
                              : 'fill-sky-700 dark:fill-sky-300'
                          }
                        />
                      </g>
                    );
                  })}

                {/* Callout labels */}
                <text x="16" y="24" className="fill-slate-600 dark:fill-slate-400 text-[11px] font-mono">
                  Stroma (connective tissue)
                </text>
                <text x="16" y="204" className="fill-slate-600 dark:fill-slate-400 text-[11px] font-mono">
                  Schematic · Not to histological scale
                </text>
                <text x="312" y="24" className="fill-teal-700 dark:fill-teal-400 text-[11px] font-mono">
                  Basement membrane
                </text>
              </svg>
            </div>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[11px] text-slate-600 dark:text-slate-400">
              <span>Outer solid/dashed ring: basement membrane</span>
              <span aria-hidden="true">·</span>
              <span>Teal: normal epithelium</span>
              <span aria-hidden="true">·</span>
              <span>Sky: proliferating epithelium</span>
              <span aria-hidden="true">·</span>
              <span>Amber: stromal invasion</span>
            </div>
          </div>

          <div className="lg:col-span-5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1525] p-5 sm:p-6 flex flex-col justify-between space-y-6">
            <div className="space-y-3">
              <p className="font-mono-tabular text-xs text-teal-700 dark:text-teal-400">
                {activeStage.basementState}
              </p>
              <h3 className="text-xl font-semibold text-slate-900 dark:text-slate-50">
                {activeStage.title}
              </h3>
              <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                {activeStage.subtitle}
              </p>
              <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                {activeStage.description}
              </p>
            </div>

            <div className="border-t border-slate-200 dark:border-slate-800 pt-4 space-y-2 text-xs text-slate-600 dark:text-slate-400">
              <p className="font-semibold text-slate-900 dark:text-slate-100">
                Relevance to computational features
              </p>
              <p className="leading-relaxed">
                As atypia progresses, cell nuclei tend to enlarge and lose smooth oval symmetry—changes quantified numerically in WDBC features such as radius, perimeter, concavity, concave points, and texture. Only tissue biopsy histopathology evaluates whether the basement membrane itself is intact or breached.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 14-Topic Searchable Curriculum */}
      <section className="space-y-6">
        <SectionHeader
          index="02"
          kicker="Progressive disclosure curriculum"
          title="Core Biological & Diagnostic Foundations (14 Topics)"
          description="Each topic presents an accessible summary first, followed by deeper technical pathology context. Filter by domain or search terminology."
        />

        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-1.5">
            {CATEGORY_FILTERS.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={cn(
                  'rounded-md border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0',
                  category === cat
                    ? 'border-teal-600 bg-teal-50 text-teal-800 dark:border-teal-500 dark:bg-teal-500/15 dark:text-teal-300'
                    : 'border-slate-200 text-slate-600 hover:border-slate-300 hover:text-slate-900 dark:border-slate-800 dark:text-slate-400 dark:hover:border-slate-700',
                )}
              >
                {cat}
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
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search biology topics..."
              aria-label="Search biology topics"
              className="w-full rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1525] pl-9 pr-3 py-2 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500/60"
            />
          </div>
        </div>

        <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1525] divide-y divide-slate-200 dark:divide-slate-800">
          {filteredTopics.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
              No topics match &ldquo;{searchQuery}&rdquo;. Try clearing the search filter.
            </div>
          ) : (
            filteredTopics.map((topic) => {
              const isExpanded = Boolean(expandedIds[topic.id]);
              return (
                <article key={topic.id} className="px-5 sm:px-6 py-4">
                  <button
                    type="button"
                    onClick={() => toggleTopic(topic.id)}
                    aria-expanded={isExpanded}
                    className="flex w-full items-start justify-between gap-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500/60 rounded"
                  >
                    <div className="space-y-1">
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        <span className="font-mono-tabular text-teal-700 dark:text-teal-400">
                          {topic.order}
                        </span>
                        <span aria-hidden="true" className="mx-2 text-slate-300 dark:text-slate-700">
                          ·
                        </span>
                        <span>{topic.category}</span>
                      </p>
                      <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                        {topic.title}
                      </h3>
                      <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed max-w-[75ch]">
                        {topic.simpleExplanation}
                      </p>
                    </div>
                    <span className="mt-1 shrink-0 text-slate-400">
                      {isExpanded ? (
                        <ChevronUp className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <ChevronDown className="h-4 w-4" aria-hidden="true" />
                      )}
                    </span>
                  </button>

                  {isExpanded && (
                    <div className="mt-4 grid grid-cols-1 md:grid-cols-12 gap-4 border-t border-slate-200 dark:border-slate-800/80 pt-4 text-xs">
                      <div className="md:col-span-8 space-y-1">
                        <p className="font-semibold text-slate-800 dark:text-slate-200">
                          Technical pathology context
                        </p>
                        <p className="leading-relaxed text-slate-600 dark:text-slate-400">
                          {topic.technicalExplanation}
                        </p>
                      </div>
                      <div className="md:col-span-4 space-y-1">
                        <p className="font-semibold text-teal-700 dark:text-teal-400">
                          Key takeaway
                        </p>
                        <p className="leading-relaxed text-slate-600 dark:text-slate-400">
                          {topic.keyTakeaway}
                        </p>
                      </div>
                    </div>
                  )}
                </article>
              );
            })
          )}
        </div>
      </section>

      {/* Modality Distinction Matrix */}
      <section className="space-y-5">
        <SectionHeader
          index="03"
          kicker="Screening vs. confirmation"
          title="Diagnostic Modalities Compared"
          description="Each diagnostic or research modality measures a distinct physical signal at a different spatial scale."
        />
        <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1525] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                  <th className="px-5 py-3 font-medium">Modality</th>
                  <th className="px-4 py-3 font-medium">Physical signal</th>
                  <th className="px-4 py-3 font-medium">Primary role</th>
                  <th className="px-4 py-3 font-medium">Establishes cancer alone?</th>
                  <th className="px-5 py-3 font-medium">Platform status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800/80">
                {MODALITY_COMPARISON.map((row) => (
                  <tr key={row.modality}>
                    <td className="px-5 py-3.5 font-medium text-slate-900 dark:text-slate-100 whitespace-nowrap">
                      {row.modality}
                    </td>
                    <td className="px-4 py-3.5 text-slate-600 dark:text-slate-400">
                      {row.physicalSignal}
                    </td>
                    <td className="px-4 py-3.5 text-slate-600 dark:text-slate-400">
                      {row.primaryRole}
                    </td>
                    <td className="px-4 py-3.5 text-slate-700 dark:text-slate-300">
                      {row.establishesCancerAlone}
                    </td>
                    <td className="px-5 py-3.5 text-teal-700 dark:text-teal-400 whitespace-nowrap">
                      {row.relationToPlatform}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Core Glossary Snapshot + References */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8 space-y-4">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-50">
            Essential Biology &amp; Pathology Terms
          </h2>
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {RESEARCH_GLOSSARY.filter(
              (g) => g.domain === 'Biology' || g.domain === 'Pathology',
            ).map((entry) => (
              <div
                key={entry.term}
                className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1525] p-4 space-y-1"
              >
                <dt className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {entry.term}
                </dt>
                <dd className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  {entry.definition}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="lg:col-span-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1525] p-5 space-y-3">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Medical Educational Sources
          </h3>
          <ul className="divide-y divide-slate-200 dark:divide-slate-800">
            {bioRefs.map((ref) => (
              <li key={ref.id} className="py-3 first:pt-0 last:pb-0">
                <a
                  href={ref.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group block space-y-1"
                >
                  <p className="text-[11px] font-medium text-teal-700 dark:text-teal-400">
                    {ref.organization}
                  </p>
                  <p className="text-xs font-medium text-slate-900 dark:text-slate-100 group-hover:text-teal-700 dark:group-hover:text-teal-400 inline-flex items-center gap-1.5">
                    <span>{ref.title}</span>
                    <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                  </p>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <ResearchDisclaimer compact />
    </div>
  );
}
