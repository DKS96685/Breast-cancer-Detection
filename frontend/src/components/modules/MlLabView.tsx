import { useMemo, useState } from 'react';
import { ArrowUpDown, Info } from 'lucide-react';
import type { Theme } from '@/src/hooks/useTheme';
import { BASELINE_CV_MODELS, TUNED_CV_MODELS } from '@/src/lib/data/platform';
import { EVALUATED_MODEL_DETAILS } from '@/src/lib/data/mlAndRag';
import { ModelCvChart } from '@/src/components/dashboard/ModelCvChart';
import { SectionHeader } from '@/src/components/shared/SectionHeader';
import { StatusLabel } from '@/src/components/shared/StatusLabel';
import { ResearchDisclaimer } from '@/src/components/shared/ResearchDisclaimer';
import { cn, formatDelta, formatMetric } from '@/src/lib/utils/cn';

interface MlLabViewProps {
  theme: Theme;
}

type SortField = 'accuracy' | 'precision' | 'recall' | 'f1Score' | 'rocAuc';

const METRIC_EXPLANATIONS = [
  {
    name: 'Accuracy',
    formula: '(TP + TN) / Total',
    meaning: 'Overall share of correct predictions across benign and malignant classes; can look high even when rare-class errors remain.',
  },
  {
    name: 'Precision',
    formula: 'TP / (TP + FP)',
    meaning: 'Fraction of predicted malignant cases that are truly malignant; reflects false-alarm control.',
  },
  {
    name: 'Recall (Sensitivity)',
    formula: 'TP / (TP + FN)',
    meaning: 'Fraction of truly malignant cases caught by the model; prioritized because missed malignancies carry asymmetric risk.',
  },
  {
    name: 'F1-score',
    formula: '2 × (P × R) / (P + R)',
    meaning: 'Harmonic mean balancing Precision and Recall into a single threshold-dependent measure.',
  },
  {
    name: 'ROC-AUC',
    formula: 'Area under TPR vs. FPR',
    meaning: 'Threshold-independent ranking quality measuring how reliably malignant records score higher than benign records.',
  },
];

const COMPARATOR_METRICS: { key: SortField; label: string }[] = [
  { key: 'accuracy', label: 'Accuracy' },
  { key: 'precision', label: 'Precision' },
  { key: 'recall', label: 'Recall (Sensitivity)' },
  { key: 'f1Score', label: 'F1-score' },
  { key: 'rocAuc', label: 'ROC-AUC' },
];

export function MlLabView({ theme }: MlLabViewProps) {
  const [sortBy, setSortBy] = useState<SortField>('rocAuc');
  const [sortDesc, setSortDesc] = useState(true);
  const [selectedModelId, setSelectedModelId] = useState<string>(EVALUATED_MODEL_DETAILS[0].id);
  const [compareAId, setCompareAId] = useState<string>(BASELINE_CV_MODELS[0].id);
  const [compareBId, setCompareBId] = useState<string>(BASELINE_CV_MODELS[1].id);

  const sortedBaselines = useMemo(() => {
    const copy = [...BASELINE_CV_MODELS];
    copy.sort((a, b) => (sortDesc ? b[sortBy] - a[sortBy] : a[sortBy] - b[sortBy]));
    return copy;
  }, [sortBy, sortDesc]);

  const handleSort = (field: SortField) => {
    if (sortBy === field) {
      setSortDesc((prev) => !prev);
    } else {
      setSortBy(field);
      setSortDesc(true);
    }
  };

  const selectedDetail =
    EVALUATED_MODEL_DETAILS.find((m) => m.id === selectedModelId) ??
    EVALUATED_MODEL_DETAILS[0];

  const modelA =
    BASELINE_CV_MODELS.find((m) => m.id === compareAId) ?? BASELINE_CV_MODELS[0];
  const modelB =
    BASELINE_CV_MODELS.find((m) => m.id === compareBId) ?? BASELINE_CV_MODELS[1];

  const renderSortButton = (label: string, field: SortField) => (
    <button
      type="button"
      onClick={() => handleSort(field)}
      className={cn(
        'inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-slate-100 transition-colors whitespace-nowrap',
        sortBy === field && 'text-teal-700 dark:text-teal-400 font-semibold',
      )}
    >
      <span>{label}</span>
      <ArrowUpDown className="h-3 w-3" aria-hidden="true" />
    </button>
  );

  return (
    <div className="space-y-14 pb-6">
      {/* Header */}
      <section className="space-y-6 border-b border-slate-200 dark:border-slate-800 pb-8">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-slate-600 dark:text-slate-400">
          <span className="font-mono-tabular">Module 04</span>
          <span aria-hidden="true">·</span>
          <span>Numerical WDBC ML (5 evaluated models)</span>
          <span aria-hidden="true">·</span>
          <StatusLabel status="completed" />
        </div>

        <div className="max-w-3xl space-y-4">
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-slate-50 leading-tight">
            Machine Learning Laboratory
          </h1>
          <p className="text-[15px] sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            Quantitative evaluation of the five baseline classifiers and three hyperparameter-tuned models trained on the numerical Wisconsin Diagnostic Breast Cancer (WDBC) dataset.
          </p>
        </div>

        <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-100/75 dark:bg-[#0C1525] p-4 max-w-4xl">
          <div className="flex items-start gap-3">
            <Info className="h-4 w-4 shrink-0 mt-0.5 text-teal-700 dark:text-teal-400" aria-hidden="true" />
            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              <strong className="font-semibold text-slate-900 dark:text-slate-100">Strict evaluation boundary:</strong>{' '}
              Every score below is a <strong className="font-medium text-slate-900 dark:text-slate-100">five-fold stratified cross-validation metric on training data</strong> derived from digitized FNA numerical measurements—not final held-out test-set accuracy, not clinical validation, and completely separate from future mammography image models.
            </p>
          </div>
        </div>
      </section>

      {/* Section A: Baseline 5-Fold Stratified CV */}
      <section className="space-y-6">
        <SectionHeader
          index="01"
          kicker="Verified baseline benchmark"
          title="Five-Fold Stratified Cross-Validation Baselines"
          description="Only the five evaluated baseline models are shown. Sort any metric column in the table or switch visualized metrics in the chart."
        />

        <ModelCvChart theme={theme} />

        <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1525] overflow-hidden">
          <div className="border-b border-slate-200 dark:border-slate-800 px-5 py-3.5 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Sortable Baseline CV Table (Training Splits Only)
            </h3>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              5 evaluated models · Click column headers to sort
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[660px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                  <th className="px-5 py-3 font-medium">Model</th>
                  <th className="px-4 py-3 font-medium">Family</th>
                  <th className="px-4 py-3 text-right font-medium">{renderSortButton('Accuracy', 'accuracy')}</th>
                  <th className="px-4 py-3 text-right font-medium">{renderSortButton('Precision', 'precision')}</th>
                  <th className="px-4 py-3 text-right font-medium">{renderSortButton('Recall', 'recall')}</th>
                  <th className="px-4 py-3 text-right font-medium">{renderSortButton('F1', 'f1Score')}</th>
                  <th className="px-5 py-3 text-right font-medium">{renderSortButton('ROC-AUC', 'rocAuc')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800/80">
                {sortedBaselines.map((model) => (
                  <tr
                    key={model.id}
                    className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30 transition-colors"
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

      {/* Side-by-Side Model Comparator */}
      <section className="space-y-5">
        <SectionHeader
          index="02"
          kicker="Interactive comparison"
          title="Side-by-Side Baseline Model Comparator"
          description="Select any two of the five evaluated baseline classifiers to compare exact five-fold stratified CV training metrics and numeric differences (A − B)."
        />
        <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1525] p-5 sm:p-6 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="space-y-1.5 text-xs">
              <span className="font-medium text-slate-700 dark:text-slate-300">Model A</span>
              <select
                value={compareAId}
                onChange={(e) => setCompareAId(e.target.value)}
                className="w-full rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#070D19] px-3 py-2 text-xs font-medium text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-500/60"
              >
                {BASELINE_CV_MODELS.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} ({m.family})
                  </option>
                ))}
              </select>
            </label>
            <label className="space-y-1.5 text-xs">
              <span className="font-medium text-slate-700 dark:text-slate-300">Model B</span>
              <select
                value={compareBId}
                onChange={(e) => setCompareBId(e.target.value)}
                className="w-full rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#070D19] px-3 py-2 text-xs font-medium text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-500/60"
              >
                {BASELINE_CV_MODELS.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} ({m.family})
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="overflow-x-auto rounded-md border border-slate-200 dark:border-slate-800">
            <table className="w-full min-w-[520px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#070D19] text-slate-500 dark:text-slate-400">
                  <th className="px-4 py-2.5 font-medium">CV Metric</th>
                  <th className="px-4 py-2.5 text-right font-medium">{modelA.name} (A)</th>
                  <th className="px-4 py-2.5 text-right font-medium">{modelB.name} (B)</th>
                  <th className="px-4 py-2.5 text-right font-medium">Delta (A − B)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800/80">
                {COMPARATOR_METRICS.map((metric) => {
                  const valA = modelA[metric.key];
                  const valB = modelB[metric.key];
                  const diff = valA - valB;
                  return (
                    <tr key={metric.key}>
                      <td className="px-4 py-2.5 font-medium text-slate-900 dark:text-slate-100">
                        {metric.label}
                      </td>
                      <td className="px-4 py-2.5 text-right font-mono-tabular text-slate-800 dark:text-slate-200">
                        {formatMetric(valA)}
                      </td>
                      <td className="px-4 py-2.5 text-right font-mono-tabular text-slate-800 dark:text-slate-200">
                        {formatMetric(valB)}
                      </td>
                      <td
                        className={cn(
                          'px-4 py-2.5 text-right font-mono-tabular font-medium',
                          diff > 0
                            ? 'text-teal-700 dark:text-teal-400'
                            : diff < 0
                              ? 'text-amber-700 dark:text-amber-400'
                              : 'text-slate-500',
                        )}
                      >
                        {formatDelta(diff, 4)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Section B: Dedicated Hyperparameter Tuning Results */}
      <section className="space-y-6">
        <SectionHeader
          index="03"
          kicker="Separate from baseline comparison"
          title="Completed Hyperparameter Tuning Results"
          description="Cross-validated hyperparameter search has been completed for three candidate models. Values preserve full 7-decimal ROC-AUC precision from training cross-validation."
        />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
          {TUNED_CV_MODELS.map((item) => (
            <div
              key={item.id}
              className="flex flex-col justify-between rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1525] p-5 space-y-5"
            >
              <div className="space-y-1.5">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Tuned via 5-fold stratified CV
                </p>
                <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                  {item.name}
                </h3>
                <p className="pt-2 font-mono-tabular text-2xl font-semibold text-teal-700 dark:text-teal-400">
                  {formatMetric(item.bestCvRocAuc, 7)}
                </p>
                <p className="text-[11px] font-mono-tabular text-slate-500 dark:text-slate-400">
                  CV ROC-AUC · Δ vs. baseline: {formatDelta(item.deltaRocAuc, 7)}
                </p>
              </div>

              <dl className="border-t border-slate-200 dark:border-slate-800 pt-4 space-y-1.5 text-xs">
                {item.bestParams.map((param) => (
                  <div key={param.key} className="flex items-center justify-between gap-2">
                    <dt className="text-slate-500 dark:text-slate-400">{param.key}</dt>
                    <dd className="font-mono-tabular font-medium text-slate-900 dark:text-slate-100">
                      {param.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
        </div>
      </section>

      {/* Section C: Mathematical & Computational Foundation Explorer */}
      <section className="space-y-6">
        <SectionHeader
          index="04"
          kicker="Model inspection"
          title="Mathematical & Computational Foundations"
          description="Select any of the five evaluated models to inspect its optimization principle, scaling sensitivity, strengths, and limitations on the WDBC dataset."
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-4 space-y-2">
            {EVALUATED_MODEL_DETAILS.map((model) => {
              const isSelected = model.id === selectedModelId;
              return (
                <button
                  key={model.id}
                  type="button"
                  onClick={() => setSelectedModelId(model.id)}
                  aria-pressed={isSelected}
                  className={cn(
                    'flex w-full items-center justify-between gap-3 rounded-lg border px-4 py-3 text-left transition-colors',
                    isSelected
                      ? 'border-teal-600 bg-teal-50/70 dark:border-teal-500 dark:bg-teal-500/10'
                      : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-[#0C1525] dark:hover:border-slate-700',
                  )}
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {model.name}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {model.family}
                    </p>
                  </div>
                  <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 whitespace-nowrap">
                    {model.tuningCompleted ? 'Tuned' : 'Baseline'}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-8 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1525] p-6 space-y-5">
            <div className="border-b border-slate-200 dark:border-slate-800 pb-4 space-y-1">
              <p className="text-xs text-teal-700 dark:text-teal-400 font-medium">
                {selectedDetail.family}
              </p>
              <h3 className="text-xl font-semibold text-slate-900 dark:text-slate-50">
                {selectedDetail.name}
              </h3>
            </div>

            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs">
              <div className="space-y-1.5 sm:col-span-2">
                <dt className="font-semibold text-slate-900 dark:text-slate-100">
                  Mathematical foundation
                </dt>
                <dd className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  {selectedDetail.mathematicalFoundation}
                </dd>
              </div>
              <div className="space-y-1.5">
                <dt className="font-semibold text-slate-900 dark:text-slate-100">
                  Computational notes
                </dt>
                <dd className="leading-relaxed text-slate-600 dark:text-slate-400">
                  {selectedDetail.computationalNotes}
                </dd>
              </div>
              <div className="space-y-1.5">
                <dt className="font-semibold text-slate-900 dark:text-slate-100">
                  Feature scaling sensitivity
                </dt>
                <dd className="leading-relaxed text-slate-600 dark:text-slate-400">
                  {selectedDetail.scalingSensitivity}
                </dd>
              </div>
              <div className="space-y-1.5">
                <dt className="font-semibold text-teal-700 dark:text-teal-400">
                  Observed strength on WDBC CV
                </dt>
                <dd className="leading-relaxed text-slate-600 dark:text-slate-400">
                  {selectedDetail.strengthsOnWdbc}
                </dd>
              </div>
              <div className="space-y-1.5">
                <dt className="font-semibold text-amber-700 dark:text-amber-400">
                  Limitations
                </dt>
                <dd className="leading-relaxed text-slate-600 dark:text-slate-400">
                  {selectedDetail.limitations}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      {/* Section D: Honest Deferred Artifacts + Prospective Note */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-4 rounded-lg border border-dashed border-slate-300 dark:border-slate-700 bg-slate-100/50 dark:bg-[#0A1220] p-5 space-y-2">
          <p className="text-xs font-medium text-amber-700 dark:text-amber-400">
            Awaiting real test artifacts
          </p>
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Confusion Matrix
          </h3>
          <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
            No fabricated counts are shown. Real TP, FP, TN, and FN matrices will render once held-out evaluation arrays are supplied via Python FastAPI.
          </p>
        </div>

        <div className="lg:col-span-4 rounded-lg border border-dashed border-slate-300 dark:border-slate-700 bg-slate-100/50 dark:bg-[#0A1220] p-5 space-y-2">
          <p className="text-xs font-medium text-amber-700 dark:text-amber-400">
            Awaiting prediction score arrays
          </p>
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            ROC &amp; Precision-Recall Curves
          </h3>
          <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
            Actual threshold-sweep curves require per-sample predicted probabilities from cross-validation folds or the locked test split.
          </p>
        </div>

        <div className="lg:col-span-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1525] p-5 space-y-2">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Prospective research only
          </p>
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Not Evaluated in This Project
          </h3>
          <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
            Gradient-boosted trees and deep vision backbones (such as CNNs or Vision Transformers) are prospective future directions—none have been trained, benchmarked, or deployed here.
          </p>
        </div>
      </section>

      {/* CV vs Overfitting Explanation */}
      <section className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1525] p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Why Cross-Validation ≠ Final Test Performance
          </h3>
          <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
            Five-fold stratified cross-validation repeatedly evaluates models on partitions of the training set to guide model selection and hyperparameter tuning. Re-using those folds introduces modest selection optimism, so a strictly untouched held-out test set—and ideally external cohorts—is required before making generalization claims.
          </p>
        </div>
        <div className="space-y-2">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Overfitting &amp; Malignant Recall Priority
          </h3>
          <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
            With only 569 records and 30 correlated features, unregularized or overly deep models can memorize fold-specific noise (as illustrated by single Decision Tree variance). Equally important, overall accuracy masks asymmetric errors: missing a malignant case (false negative) carries far greater consequence than a follow-up false positive.
          </p>
        </div>
      </section>

      {/* Metric Explanations Reference */}
      <section className="space-y-5">
        <SectionHeader
          index="05"
          kicker="Metric literacy"
          title="Evaluation Metric Definitions & Formulas"
          description="Plain-language guide to the five metrics reported across baseline cross-validation benchmarks."
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {METRIC_EXPLANATIONS.map((m) => (
            <div
              key={m.name}
              className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1525] p-4 space-y-1.5"
            >
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                {m.name}
              </h3>
              <p className="font-mono-tabular text-[11px] text-teal-700 dark:text-teal-400">
                {m.formula}
              </p>
              <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                {m.meaning}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Future Mammography Research Progress */}
      <section className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1525] p-5 sm:p-6 space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Future Mammography Research Progress
          </h3>
          <span className="font-mono-tabular text-[11px] text-slate-500 dark:text-slate-400">
            Independent modality · Not yet trained
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div className="rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#070D19] p-4 space-y-1">
            <p className="font-semibold text-slate-900 dark:text-slate-100">Dataset curation</p>
            <p className="text-slate-500 dark:text-slate-400 leading-relaxed">
              Pending licensed CC / MLO mammography cohort with region-level annotations.
            </p>
          </div>
          <div className="rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#070D19] p-4 space-y-1">
            <p className="font-semibold text-slate-900 dark:text-slate-100">Classification &amp; localization</p>
            <p className="text-slate-500 dark:text-slate-400 leading-relaxed">
              PyTorch training for dual-task image classification and suspicious-region localization has not started.
            </p>
          </div>
          <div className="rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#070D19] p-4 space-y-1">
            <p className="font-semibold text-slate-900 dark:text-slate-100">FastAPI serving</p>
            <p className="text-slate-500 dark:text-slate-400 leading-relaxed">
              Viewer and result UI contracts are ready for future <span className="font-mono-tabular">POST /api/analyze-image</span> integration.
            </p>
          </div>
        </div>
      </section>

      <ResearchDisclaimer compact />
    </div>
  );
}
