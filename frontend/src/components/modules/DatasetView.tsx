import { useState } from 'react';
import { ExternalLink, Info } from 'lucide-react';
import type { Theme } from '@/src/hooks/useTheme';
import {
  CREDIBLE_REFERENCES,
  RESEARCH_ASSETS,
  WDBC_SUMMARY,
} from '@/src/lib/data/platform';
import { DatasetCompositionChart } from '@/src/components/dashboard/DatasetCompositionChart';
import { SectionHeader } from '@/src/components/shared/SectionHeader';
import { ScientificImage } from '@/src/components/shared/ScientificImage';
import { StatusLabel } from '@/src/components/shared/StatusLabel';
import { ResearchDisclaimer } from '@/src/components/shared/ResearchDisclaimer';
import { cn } from '@/src/lib/utils/cn';

interface DatasetViewProps {
  theme: Theme;
}

type VariantKey = 'mean' | 'se' | 'worst';

const VARIANT_META: Record<
  VariantKey,
  { label: string; suffix: string; explanation: string }
> = {
  mean: {
    label: 'Mean',
    suffix: '_mean',
    explanation: 'Average value across all segmented cell nuclei observed in a digitized FNA image.',
  },
  se: {
    label: 'Standard Error',
    suffix: '_se',
    explanation: 'Standard error reflecting variability of nuclear measurements across the sampled cells.',
  },
  worst: {
    label: 'Worst',
    suffix: '_worst',
    explanation: 'Mean of the three largest (most extreme) measured nuclear values in the digitized aspirate.',
  },
};

const PREPROCESSING_STEPS = [
  {
    step: '01',
    title: 'Schema & data quality verification',
    detail:
      'Confirm 569 rows, 30 numerical input features, valid target encoding (benign vs. malignant), and absence of corrupted or non-numeric entries prior to splitting.',
  },
  {
    step: '02',
    title: 'Stratified train / test split',
    detail:
      'Preserve the approximate 62.74% benign / 37.26% malignant proportion across training and held-out test partitions so rare-class ratios remain consistent.',
  },
  {
    step: '03',
    title: 'Fold-safe feature standardization',
    detail:
      'Fit zero-mean, unit-variance scalers strictly inside each training fold (never on validation or test data) so high-magnitude Area features do not dominate Logistic Regression, SVM, or KNN distances.',
  },
  {
    step: '04',
    title: 'Outlier & multicollinearity inspection',
    detail:
      'Examine heavy-tailed worst-case measurements and strong geometric covariance among radius, perimeter, and area before interpreting coefficients or impurity importances.',
  },
];

const FEATURE_CATEGORIES = [
  {
    category: 'Size & Scale',
    features: 'Radius, Perimeter, Area',
    meaning:
      'Quantify absolute physical extent of each digitized cell nucleus. Because Perimeter scales linearly and Area quadratically with Radius, these three columns exhibit strong geometric collinearity.',
  },
  {
    category: 'Shape & Contour Irregularity',
    features: 'Compactness, Concavity, Concave points, Symmetry',
    meaning:
      'Capture deviations from smooth oval nuclear borders—including indentation depth and count of inward boundary notches—which historically correlate with cytological atypia.',
  },
  {
    category: 'Texture & Boundary Complexity',
    features: 'Texture, Smoothness, Fractal dimension',
    meaning:
      'Measure internal gray-scale intensity variation (chromatin appearance), local radius jitter between adjacent boundary vertices, and coastline-style edge complexity.',
  },
];

const DATASET_LIMITATIONS = [
  'Small single-cohort sample (n = 569) collected in the early 1990s; insufficient for clinical generalization claims.',
  'Contains derived numerical summaries of digitized FNA cytology slides—no raw images, patient demographics, or mammograms.',
  'Moderate class imbalance (62.74% benign vs. 37.26% malignant) requires stratified splits and recall-aware evaluation.',
  'Strong collinearity among size features and Mean/Worst variants can destabilize unregularized linear weights and naive feature importances.',
];

export function DatasetView({ theme }: DatasetViewProps) {
  const [variant, setVariant] = useState<VariantKey>('mean');
  const [selectedFeatureIdx, setSelectedFeatureIdx] = useState<number>(1);

  const selectedFeature =
    WDBC_SUMMARY.baseFeatures.find((f) => f.index === selectedFeatureIdx) ??
    WDBC_SUMMARY.baseFeatures[0];
  const activeVariant = VARIANT_META[variant];
  const uciRef = CREDIBLE_REFERENCES[0];

  return (
    <div className="space-y-14 pb-6">
      {/* Header */}
      <section className="space-y-6 border-b border-slate-200 dark:border-slate-800 pb-8">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-slate-600 dark:text-slate-400">
          <span className="font-mono-tabular">Module 03</span>
          <span aria-hidden="true">·</span>
          <span>Numerical ML foundation</span>
          <span aria-hidden="true">·</span>
          <StatusLabel status="completed" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-center space-y-4">
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-slate-50 leading-tight">
              Dataset Explorer
            </h1>
            <p className="text-[15px] sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-[62ch]">
              Verified schema and feature taxonomy for the <strong className="font-semibold text-slate-900 dark:text-slate-100">{WDBC_SUMMARY.datasetName}</strong> dataset used in our numerical machine learning benchmarks.
            </p>
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-100/75 dark:bg-[#0C1525] p-4 max-w-[62ch]">
              <div className="flex items-start gap-3">
                <Info className="h-4 w-4 shrink-0 mt-0.5 text-teal-700 dark:text-teal-400" aria-hidden="true" />
                <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  <strong className="font-semibold text-slate-900 dark:text-slate-100">Modality separation:</strong>{' '}
                  {WDBC_SUMMARY.dataOriginNote} It is kept strictly separate from future mammography imaging datasets.
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5">
            <ScientificImage
              src={RESEARCH_ASSETS.fnaMicroscopyReference}
              alt="Digitized fine needle aspirate cytology style reference showing cellular nuclei contours"
              caption="Conceptual illustration of digitized FNA cell nuclei quantified into the 30 WDBC columns."
              creditLabel="Illustrative cytology"
              aspectClassName="aspect-[4/3] lg:aspect-auto lg:h-full lg:min-h-[250px]"
              className="flex h-full flex-col justify-between"
            />
          </div>
        </div>

        {/* Verified KPI Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 divide-x divide-slate-200 dark:divide-slate-800 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1525]">
          <div className="p-5">
            <p className="text-xs text-slate-500 dark:text-slate-400">Total records</p>
            <p className="mt-1.5 font-mono-tabular text-3xl font-semibold text-slate-900 dark:text-slate-50">
              {WDBC_SUMMARY.totalSamples}
            </p>
          </div>
          <div className="p-5">
            <p className="text-xs text-slate-500 dark:text-slate-400">Numerical features</p>
            <p className="mt-1.5 font-mono-tabular text-3xl font-semibold text-slate-900 dark:text-slate-50">
              {WDBC_SUMMARY.numericalFeatures}
            </p>
          </div>
          <div className="p-5">
            <p className="text-xs text-slate-500 dark:text-slate-400">Benign (B)</p>
            <p className="mt-1.5 font-mono-tabular text-3xl font-semibold text-teal-700 dark:text-teal-400">
              {WDBC_SUMMARY.benignCount}
            </p>
            <p className="font-mono-tabular text-xs text-slate-500 dark:text-slate-400">
              ≈ {WDBC_SUMMARY.benignPercent.toFixed(2)}%
            </p>
          </div>
          <div className="p-5">
            <p className="text-xs text-slate-500 dark:text-slate-400">Malignant (M)</p>
            <p className="mt-1.5 font-mono-tabular text-3xl font-semibold text-sky-700 dark:text-sky-400">
              {WDBC_SUMMARY.malignantCount}
            </p>
            <p className="font-mono-tabular text-xs text-slate-500 dark:text-slate-400">
              ≈ {WDBC_SUMMARY.malignantPercent.toFixed(2)}%
            </p>
          </div>
        </div>
      </section>

      {/* Interactive 10 base x 3 variant feature matrix */}
      <section className="space-y-6">
        <SectionHeader
          index="01"
          kicker="10 base measurements × 3 variants"
          title="Interactive 30-Feature Taxonomy Explorer"
          description="Select a statistical variant (Mean, Standard Error, or Worst) and click any nuclear measurement to inspect its derived column identifier and geometric definition."
        />

        <div className="flex flex-wrap items-center gap-2">
          {(['mean', 'se', 'worst'] as VariantKey[]).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setVariant(key)}
              className={cn(
                'rounded-md border px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0',
                variant === key
                  ? 'border-teal-600 bg-teal-50 text-teal-800 dark:border-teal-500 dark:bg-teal-500/15 dark:text-teal-300'
                  : 'border-slate-200 text-slate-600 hover:border-slate-300 hover:text-slate-900 dark:border-slate-800 dark:text-slate-400 dark:hover:border-slate-700',
              )}
            >
              {VARIANT_META[key].label} ({VARIANT_META[key].suffix})
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-3">
            {WDBC_SUMMARY.baseFeatures.map((feat) => {
              const colName = `${feat.name.toLowerCase().replace(/\s+/g, '_')}${activeVariant.suffix}`;
              const isSelected = feat.index === selectedFeatureIdx;
              return (
                <button
                  key={feat.index}
                  type="button"
                  onClick={() => setSelectedFeatureIdx(feat.index)}
                  aria-pressed={isSelected}
                  className={cn(
                    'rounded-lg border p-4 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500/60',
                    isSelected
                      ? 'border-teal-600 bg-teal-50/70 dark:border-teal-500 dark:bg-teal-500/10'
                      : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-[#0C1525] dark:hover:border-slate-700',
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono-tabular text-[11px] text-teal-700 dark:text-teal-400">
                      {String(feat.index).padStart(2, '0')}
                    </span>
                    <span className="font-mono-tabular text-[11px] text-slate-500 dark:text-slate-400">
                      {colName}
                    </span>
                  </div>
                  <p className="mt-1.5 text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {feat.name}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    {feat.description}
                  </p>
                </button>
              );
            })}
          </div>

          <aside className="lg:col-span-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1525] p-5 sm:p-6 space-y-5 sticky top-24">
            <div className="space-y-1.5 border-b border-slate-200 dark:border-slate-800 pb-4">
              <p className="text-xs text-slate-500 dark:text-slate-400">Selected feature</p>
              <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-50">
                {selectedFeature.name}
              </h3>
              <p className="font-mono-tabular text-xs text-teal-700 dark:text-teal-400">
                {`${selectedFeature.name.toLowerCase().replace(/\s+/g, '_')}${activeVariant.suffix}`}
              </p>
            </div>

            <div className="space-y-2 text-xs">
              <p className="font-semibold text-slate-900 dark:text-slate-100">
                Measurement definition
              </p>
              <p className="leading-relaxed text-slate-600 dark:text-slate-400">
                {selectedFeature.description}
              </p>
            </div>

            <div className="space-y-2 text-xs">
              <p className="font-semibold text-slate-900 dark:text-slate-100">
                Active variant: {activeVariant.label}
              </p>
              <p className="leading-relaxed text-slate-600 dark:text-slate-400">
                {activeVariant.explanation}
              </p>
            </div>

            <div className="border-t border-slate-200 dark:border-slate-800 pt-4 space-y-2 text-xs">
              <p className="font-semibold text-slate-900 dark:text-slate-100">
                All three derived columns
              </p>
              <ul className="space-y-1 font-mono-tabular text-[11px] text-slate-600 dark:text-slate-400">
                {(['mean', 'se', 'worst'] as VariantKey[]).map((v) => (
                  <li key={v}>
                    {`${selectedFeature.name.toLowerCase().replace(/\s+/g, '_')}${VARIANT_META[v].suffix}`}
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
      </section>

      {/* Class Balance + Honest Raw CSV Notice */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-6">
          <DatasetCompositionChart theme={theme} />
        </div>

        <div className="lg:col-span-6 rounded-lg border border-dashed border-slate-300 dark:border-slate-700 bg-slate-100/50 dark:bg-[#0A1220] p-6 flex flex-col justify-between space-y-5">
          <div className="space-y-2">
            <p className="text-xs font-medium text-amber-700 dark:text-amber-400">
              Raw CSV artifacts not yet connected
            </p>
            <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-50">
              Feature Correlation Heatmap &amp; Distributions
            </h3>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              To preserve scientific integrity, no feature histograms, box plots, or correlation matrices are fabricated here. Once the verified <span className="font-mono-tabular">wdbc.data</span> CSV or the planned <span className="font-mono-tabular">GET /api/dataset/summary</span> FastAPI endpoint is connected, this panel will render exact statistical distributions directly from the 569 rows.
            </p>
          </div>

          <a
            href={uciRef.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex w-fit items-center gap-1.5 text-xs font-medium text-teal-700 hover:text-teal-800 dark:text-teal-400 dark:hover:text-teal-300"
          >
            <span>Inspect primary UCI WDBC source</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
      </section>

      {/* Preprocessing Pipeline */}
      <section className="space-y-5">
        <SectionHeader
          index="02"
          kicker="Leakage-free preparation"
          title="Preprocessing & Validation Protocol"
          description="Steps required before training numerical baseline models on WDBC without contaminating cross-validation estimates."
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {PREPROCESSING_STEPS.map((item) => (
            <div
              key={item.step}
              className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1525] p-5 space-y-2"
            >
              <p className="font-mono-tabular text-xs text-teal-700 dark:text-teal-400">
                Step {item.step}
              </p>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                {item.title}
              </h3>
              <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                {item.detail}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Feature Category Explanations */}
      <section className="space-y-5">
        <SectionHeader
          index="03"
          kicker="Biological & geometric grouping"
          title="Feature Category Explanations"
          description="Grouping the ten base nuclear measurements highlights what physical aspect of digitized FNA cytology each subset captures."
        />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
          {FEATURE_CATEGORIES.map((group) => (
            <div
              key={group.category}
              className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1525] p-5 space-y-2"
            >
              <p className="font-mono-tabular text-[11px] text-teal-700 dark:text-teal-400">
                {group.features}
              </p>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                {group.category}
              </h3>
              <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                {group.meaning}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Outlier Analysis & Dataset Limitations */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-6 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1525] p-6 space-y-3">
          <p className="text-xs font-medium text-teal-700 dark:text-teal-400">
            Methodological consideration
          </p>
          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Outlier Analysis &amp; Extreme Nuclear Values
          </h3>
          <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
            In medical cytology data, extreme numerical entries (particularly in <span className="font-mono-tabular">_se</span> and <span className="font-mono-tabular">_worst</span> columns) may reflect genuine biological heterogeneity rather than sensor errors. Dropping outliers blindly can discard informative malignant cases. Quantitative IQR/z-score outlier counts remain uncomputed here until the raw <span className="font-mono-tabular">wdbc.data</span> CSV is connected via FastAPI.
          </p>
        </div>

        <div className="lg:col-span-6 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1525] p-6 space-y-3">
          <p className="text-xs font-medium text-amber-700 dark:text-amber-400">
            Known constraints
          </p>
          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            WDBC Dataset Limitations
          </h3>
          <ul className="space-y-2 list-disc pl-5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
            {DATASET_LIMITATIONS.map((lim) => (
              <li key={lim}>{lim}</li>
            ))}
          </ul>
        </div>
      </section>

      <ResearchDisclaimer compact />
    </div>
  );
}
