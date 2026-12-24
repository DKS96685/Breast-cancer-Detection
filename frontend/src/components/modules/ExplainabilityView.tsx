import { useEffect, useState } from 'react';
import { LoaderCircle, ShieldAlert } from 'lucide-react';
import { EXPLAINABILITY_METHODS } from '@/src/lib/data/mlAndRag';
import { arogyaApi, loadExplainFeatures, type ExplainResponse } from '@/src/lib/arogyaApi';
import { SectionHeader } from '@/src/components/shared/SectionHeader';
import { StatusLabel } from '@/src/components/shared/StatusLabel';
import { ResearchDisclaimer } from '@/src/components/shared/ResearchDisclaimer';
import { cn } from '@/src/lib/utils/cn';

export function ExplainabilityView() {
  const [selectedId, setSelectedId] = useState<string>(EXPLAINABILITY_METHODS[0].id);
  const [features, setFeatures] = useState<ReturnType<typeof loadExplainFeatures>>(null);
  const [explanation, setExplanation] = useState<ExplainResponse | null>(null);
  const [isExplaining, setIsExplaining] = useState(false);
  const [explanationError, setExplanationError] = useState<string | null>(null);

  useEffect(() => { setFeatures(loadExplainFeatures()); }, []);

  const requestExplanation = async () => {
    if (!features) return;
    setIsExplaining(true);
    setExplanationError(null);
    setExplanation(null);
    try { setExplanation(await arogyaApi.explain({ features })); }
    catch (error) { setExplanationError(error instanceof Error ? error.message : 'SHAP explanation request failed.'); }
    finally { setIsExplaining(false); }
  };

  const selected =
    EXPLAINABILITY_METHODS.find((m) => m.id === selectedId) ?? EXPLAINABILITY_METHODS[0];

  return (
    <div className="space-y-14 pb-6">
      {/* Header */}
      <section className="space-y-6 border-b border-slate-200 dark:border-slate-800 pb-8">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-slate-600 dark:text-slate-400">
          <span className="font-mono-tabular">Module 06</span>
          <span aria-hidden="true">·</span>
          <span>Transparency &amp; safety evaluation</span>
          <span aria-hidden="true">·</span>
          <StatusLabel status="in-development" />
        </div>

        <div className="max-w-3xl space-y-4">
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-slate-50 leading-tight">
            Explainable AI &amp; Model Reliability
          </h1>
          <p className="text-[15px] sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            Framework explaining how future tabular attributions (SHAP), spatial imaging maps (Grad-CAM), probability calibration, uncertainty estimates, and error-asymmetry auditing support transparent scientific evaluation.
          </p>
        </div>

        <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-100/75 dark:bg-[#0C1525] p-4 max-w-4xl">
          <div className="flex items-start gap-3">
            <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5 text-amber-700 dark:text-amber-400" aria-hidden="true" />
            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              <strong className="font-semibold text-slate-900 dark:text-slate-100">Core transparency rule:</strong>{' '}
              Numerical SHAP is available on demand from the verified WDBC API. It describes model behavior and is never proof that a prediction is medically correct. Mammography Grad-CAM remains unavailable because no image model is connected.
            </p>
          </div>
        </div>
      </section>

      {/* Interactive Method Explorer */}
      <section className="space-y-6">
        <SectionHeader
          index="01"
          kicker="Reliability pillars"
          title="Planned Explainability & Reliability Methods"
          description="Inspect what each technique reveals, what it cannot prove, and what artifact is required before it can run."
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-4 space-y-2">
            {EXPLAINABILITY_METHODS.map((method) => {
              const isSelected = method.id === selectedId;
              return (
                <button
                  key={method.id}
                  type="button"
                  onClick={() => setSelectedId(method.id)}
                  aria-pressed={isSelected}
                  className={cn(
                    'flex w-full flex-col items-start gap-1 rounded-lg border px-4 py-3 text-left transition-colors',
                    isSelected
                      ? 'border-teal-600 bg-teal-50/70 dark:border-teal-500 dark:bg-teal-500/10'
                      : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-[#0C1525] dark:hover:border-slate-700',
                  )}
                >
                  <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {method.title}
                  </span>
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    {method.targetModality}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-8 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1525] p-6 space-y-5">
            <div className="border-b border-slate-200 dark:border-slate-800 pb-4 space-y-1">
              <p className="text-xs font-medium text-teal-700 dark:text-teal-400">
                {selected.targetModality}
              </p>
              <h3 className="text-xl font-semibold text-slate-900 dark:text-slate-50">
                {selected.title}
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed pt-1">
                {selected.purpose}
              </p>
            </div>

            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs">
              <div className="space-y-1.5">
                <dt className="font-semibold text-teal-700 dark:text-teal-400">
                  What it shows
                </dt>
                <dd className="leading-relaxed text-slate-600 dark:text-slate-400">
                  {selected.whatItShows}
                </dd>
              </div>
              <div className="space-y-1.5">
                <dt className="font-semibold text-amber-700 dark:text-amber-400">
                  What it does not prove
                </dt>
                <dd className="leading-relaxed text-slate-600 dark:text-slate-400">
                  {selected.whatItDoesNotProve}
                </dd>
              </div>
              <div className="sm:col-span-2 border-t border-slate-200 dark:border-slate-800 pt-4 space-y-1">
                <dt className="font-semibold text-slate-900 dark:text-slate-100">
                  Integration prerequisite
                </dt>
                <dd className="leading-relaxed text-slate-600 dark:text-slate-400">
                  {selected.prerequisite}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      {/* Error Asymmetry & Generalization Matrix */}
      <section className="space-y-5">
        <SectionHeader
          index="02"
          kicker="Clinical evaluation perspective"
          title="False Positives vs. False Negatives & Dataset Bias"
          description="Accuracy alone hides asymmetric real-world risk. Research evaluation explicitly examines malignant recall, calibration, and generalization limits."
        />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
          <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1525] p-5 space-y-2">
            <p className="text-xs font-medium text-sky-700 dark:text-sky-400">
              False positive (Type I)
            </p>
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Benign flagged as malignant
            </h3>
            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              Increases follow-up imaging, biopsy burden, and patient anxiety. Evaluated through precision and specificity across thresholds.
            </p>
          </div>

          <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1525] p-5 space-y-2">
            <p className="text-xs font-medium text-amber-700 dark:text-amber-400">
              False negative (Type II)
            </p>
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Malignant missed as benign
            </h3>
            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              Carries serious risk of delayed evaluation. This is why malignant recall (sensitivity) receives primary attention alongside ROC-AUC in breast cancer research.
            </p>
          </div>

          <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1525] p-5 space-y-2">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              External validity
            </p>
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Dataset bias &amp; shift
            </h3>
            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              Models trained on one cytology cohort (WDBC, 569 samples) or one mammography scanner vendor can degrade sharply across new demographics, densities, or imaging protocols.
            </p>
          </div>
        </div>
      </section>

      {/* Sensitivity & Specificity + Tabular vs. Image Explainability */}
      <section className="space-y-6">
        <SectionHeader
          index="03"
          kicker="Cross-modality comparison"
          title="Sensitivity vs. Specificity & Modality Explainability"
          description="Comparing the two core diagnostic error rates alongside how explainability techniques differ between numerical WDBC records and future mammography images."
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">
          <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1525] p-5 space-y-2">
            <div className="flex items-baseline justify-between gap-2">
              <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Sensitivity (Recall / True Positive Rate)
              </h3>
              <span className="font-mono-tabular text-[11px] text-teal-700 dark:text-teal-400">
                TP / (TP + FN)
              </span>
            </div>
            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              Measures the proportion of genuinely malignant cases correctly flagged. High sensitivity reduces missed malignancies (false negatives), which is why breast cancer screening evaluations monitor recall closely alongside ROC-AUC.
            </p>
          </div>

          <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1525] p-5 space-y-2">
            <div className="flex items-baseline justify-between gap-2">
              <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Specificity (True Negative Rate)
              </h3>
              <span className="font-mono-tabular text-[11px] text-sky-700 dark:text-sky-400">
                TN / (TN + FP)
              </span>
            </div>
            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              Measures the proportion of genuinely benign cases correctly cleared. High specificity reduces unnecessary callbacks, extra imaging, and biopsy anxiety caused by false positives.
            </p>
          </div>
        </div>

        <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1525] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                  <th className="px-5 py-3 font-medium">Dimension</th>
                  <th className="px-4 py-3 font-medium">Tabular ML (WDBC Cytology)</th>
                  <th className="px-5 py-3 font-medium">Image AI (Future Mammography)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800/80">
                <tr>
                  <td className="px-5 py-3 font-medium text-slate-900 dark:text-slate-100 whitespace-nowrap">
                    Input representation
                  </td>
                  <td className="px-4 py-3 text-slate-600 dark:text-slate-400">
                    30 continuous nuclear geometry columns per FNA case
                  </td>
                  <td className="px-5 py-3 text-slate-600 dark:text-slate-400">
                    High-resolution 2D X-ray pixel grids (CC / MLO views)
                  </td>
                </tr>
                <tr>
                  <td className="px-5 py-3 font-medium text-slate-900 dark:text-slate-100 whitespace-nowrap">
                    Primary explanation methods
                  </td>
                  <td className="px-4 py-3 text-slate-600 dark:text-slate-400">
                    SHAP (global beeswarm &amp; local waterfall), linear coefficients, permutation importance
                  </td>
                  <td className="px-5 py-3 text-slate-600 dark:text-slate-400">
                    Grad-CAM saliency maps, bounding-box detectors, pixel segmentation masks
                  </td>
                </tr>
                <tr>
                  <td className="px-5 py-3 font-medium text-slate-900 dark:text-slate-100 whitespace-nowrap">
                    Interpretation unit
                  </td>
                  <td className="px-4 py-3 text-slate-600 dark:text-slate-400">
                    Signed contribution of named features (e.g., concavity_worst)
                  </td>
                  <td className="px-5 py-3 text-slate-600 dark:text-slate-400">
                    Spatial coordinates or highlighted anatomical region over the scan
                  </td>
                </tr>
                <tr>
                  <td className="px-5 py-3 font-medium text-slate-900 dark:text-slate-100 whitespace-nowrap">
                    Main failure mode
                  </td>
                  <td className="px-4 py-3 text-slate-600 dark:text-slate-400">
                    Correlated features splitting attribution arbitrarily across size metrics
                  </td>
                  <td className="px-5 py-3 text-slate-600 dark:text-slate-400">
                    Coarse heatmaps highlighting scanner markers or edge artifacts instead of tissue
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* On-demand numerical SHAP output and separate image-model placeholder */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1525] p-6 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-2">
              <p className="text-xs font-medium text-teal-700 dark:text-teal-400">Live numerical WDBC explainability</p>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">On-demand SHAP explanation</h3>
              <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">Calls POST /api/explain only when requested. Submit a complete 30-feature numerical FNA vector in Numerical Feature Analysis first.</p>
            </div>
            <button type="button" disabled={!features || isExplaining} onClick={requestExplanation} className="inline-flex items-center gap-2 rounded-md bg-teal-700 px-3.5 py-2 text-xs font-medium text-white hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-teal-500 dark:text-slate-950 dark:hover:bg-teal-400">
              {isExplaining && <LoaderCircle className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />}
              {isExplaining ? 'Computing SHAP…' : explanation ? 'Recompute SHAP' : 'Request SHAP explanation'}
            </button>
          </div>
          {!features && <p className="rounded-md bg-slate-100 dark:bg-[#070D19] px-3 py-2 text-[11px] text-slate-600 dark:text-slate-400">No successful numerical prediction is available in this browser session yet.</p>}
          {explanationError && <p role="alert" className="rounded-md border border-amber-500/40 bg-amber-50/70 dark:bg-amber-500/10 px-3 py-2 text-[11px] text-slate-700 dark:text-slate-300">SHAP request failed: {explanationError}</p>}
          {explanation && <div className="space-y-4">
            <div className="grid grid-cols-2 gap-2 text-[11px]">
              <div className="rounded-md bg-slate-50 dark:bg-[#070D19] p-3"><p className="text-slate-500 dark:text-slate-400">Base value</p><p className="mt-1 font-mono-tabular font-semibold text-slate-900 dark:text-slate-100">{explanation.base_value.toFixed(6)}</p></div>
              <div className="rounded-md bg-slate-50 dark:bg-[#070D19] p-3"><p className="text-slate-500 dark:text-slate-400">Actual malignant probability</p><p className="mt-1 font-mono-tabular font-semibold text-slate-900 dark:text-slate-100">{(explanation.probability_malignant * 100).toFixed(2)}%</p></div>
              <div className="rounded-md bg-slate-50 dark:bg-[#070D19] p-3"><p className="text-slate-500 dark:text-slate-400">Prediction reconstructed from SHAP</p><p className="mt-1 font-mono-tabular font-semibold text-slate-900 dark:text-slate-100">{explanation.prediction_from_shap.toFixed(6)}</p></div>
              <div className="rounded-md bg-slate-50 dark:bg-[#070D19] p-3"><p className="text-slate-500 dark:text-slate-400">Additivity error · {explanation.explanation_method}</p><p className="mt-1 font-mono-tabular font-semibold text-slate-900 dark:text-slate-100">{explanation.additivity_error.toExponential(2)}</p></div>
            </div>
            <div className="space-y-2">
              <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">Top returned feature contributions toward malignant probability</p>
              {(() => {
                const maxAbs = Math.max(...explanation.top_features.map((item) => item.abs_shap_value), Number.EPSILON);
                return explanation.top_features.map((item) => {
                  const positive = item.shap_value > 0;
                  const width = Math.max(0, Math.min(100, (item.abs_shap_value / maxAbs) * 100));
                  return <div key={item.feature} className="grid grid-cols-[minmax(110px,1.2fr)_2fr_auto] items-center gap-2 text-[10px]">
                    <span className="truncate font-mono-tabular text-slate-700 dark:text-slate-300" title={item.feature}>{item.feature}</span>
                    <div className="h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800"><div className={`h-full rounded-full ${positive ? 'bg-rose-500' : 'bg-teal-500'}`} style={{ width: `${width}%` }} /></div>
                    <span className={`min-w-[76px] text-right font-mono-tabular ${positive ? 'text-rose-700 dark:text-rose-300' : 'text-teal-700 dark:text-teal-300'}`} title={item.direction}>{item.shap_value > 0 ? '+' : ''}{item.shap_value.toFixed(6)}</span>
                    <span className="col-span-3 -mt-1 text-right text-[9px] text-slate-400">Input {item.value} · {item.direction === 'increases_malignant' ? 'increases' : item.direction === 'decreases_malignant' ? 'decreases' : 'neutral'}</span>
                  </div>;
                });
              })()}
              <p className="text-[10px] text-slate-500 dark:text-slate-400">Bars use returned absolute SHAP values, scaled to the largest displayed contribution. Positive values increase the malignant-class output; negative values decrease it.</p>
            </div>
          </div>}
        </div>

        <div className="rounded-lg border border-dashed border-slate-300 dark:border-slate-700 bg-slate-100/50 dark:bg-[#0A1220] p-6 space-y-2">
          <p className="text-xs font-medium text-amber-700 dark:text-amber-400">
            Not yet connected
          </p>
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Mammography Grad-CAM &amp; Calibration Curves
          </h3>
          <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
            Spatial activation maps and reliability diagrams remain unavailable until a separate PyTorch mammography model is trained and evaluated. The WDBC SHAP endpoint does not process image inputs.
          </p>
        </div>
      </section>

      <ResearchDisclaimer compact />
      <p className="rounded-lg border border-amber-500/30 bg-amber-50/60 dark:bg-amber-500/10 px-4 py-3 text-xs leading-relaxed text-slate-700 dark:text-slate-300">AROGYA is a research and educational prototype. Predictions are statistical estimates from the UCI Wisconsin Diagnostic Breast Cancer dataset and are not a medical diagnosis or clinical recommendation. Results must not replace professional medical assessment.</p>
    </div>
  );
}
