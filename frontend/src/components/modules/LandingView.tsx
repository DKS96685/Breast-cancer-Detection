import {
  ArrowRight,
  BookOpen,
  Database,
  ExternalLink,
  FileSearch,
  FlaskConical,
  Github,
  Layers,
  Moon,
  Play,
  ScanEye,
  ShieldCheck,
  SlidersHorizontal,
  Sun,
} from 'lucide-react';
import type { RoutePath } from '@/src/types/research';
import type { Theme } from '@/src/hooks/useTheme';
import { PLATFORM_META, RESEARCH_ASSETS, WDBC_SUMMARY } from '@/src/lib/data/platform';
import { DEVELOPER_PROFILE } from '@/src/lib/data/developer';
import { ArogyaWordmark } from '@/src/components/shared/ArogyaLogo';
import { ModelCvChart } from '@/src/components/dashboard/ModelCvChart';
import { ResearchDisclaimer } from '@/src/components/shared/ResearchDisclaimer';

interface LandingViewProps {
  theme: Theme;
  onToggleTheme: () => void;
  onNavigate: (route: RoutePath) => void;
  onReplayIntro: () => void;
}

const CORE_AREAS = [
  {
    index: '01',
    title: 'Numerical Machine Learning',
    state: '5-Fold CV Evaluated',
    icon: SlidersHorizontal,
    description:
      'Five baseline classifiers and three tuned configurations benchmarked on the 569-record, 30-feature WDBC (digitized FNA) dataset. Live inference API pending.',
    route: '/numerical-analysis' as RoutePath,
  },
  {
    index: '02',
    title: 'Mammography Image Intelligence',
    state: 'Planned (PyTorch)',
    icon: ScanEye,
    description:
      'Radiology preview viewer architected for future dual-task mammography classification and suspicious-region localization (boxes, masks, or heatmaps).',
    route: '/image-intelligence' as RoutePath,
  },
  {
    index: '03',
    title: 'Explainable AI & Model Reliability',
    state: 'Framework Ready',
    icon: ShieldCheck,
    description:
      'Structured methodology for SHAP attributions, Grad-CAM maps, probability calibration, uncertainty bounds, and sensitivity vs. specificity evaluation.',
    route: '/explainability' as RoutePath,
  },
  {
    index: '04',
    title: 'Evidence-Grounded Medical RAG',
    state: 'Offline UI Ready',
    icon: FileSearch,
    description:
      'Research assistant chat workspace designed to ground educational explanations strictly in verified WHO, NCI, and NCBI sources once indexed.',
    route: '/rag' as RoutePath,
  },
];

const PIPELINE_STAGES = [
  { step: '01', label: 'Medical Data', detail: 'WDBC FNA tables or future CC/MLO mammograms' },
  { step: '02', label: 'Data Processing', detail: 'Validation, fold-safe scaling, or image normalization' },
  { step: '03', label: 'AI Analysis', detail: 'Separate scikit-learn & future PyTorch pipelines' },
  { step: '04', label: 'Explainability', detail: 'SHAP attributions, saliency maps & uncertainty' },
  { step: '05', label: 'Research Insights', detail: 'Auditable benchmarks & cited literature context' },
];

const MODULE_LINKS = [
  { title: 'Analysis Workspace', desc: 'Dual-pathway launcher for imaging & WDBC analysis', route: '/workspace' as RoutePath, icon: Layers },
  { title: 'Mammography Viewer', desc: 'Client-side preview with zoom, fit & overlay slots', route: '/image-intelligence' as RoutePath, icon: ScanEye },
  { title: 'Numerical FNA Form', desc: '30-feature WDBC validation & model selector', route: '/numerical-analysis' as RoutePath, icon: SlidersHorizontal },
  { title: 'Model Performance', desc: 'Baseline CV charts, tuning & comparator', route: '/research' as RoutePath, icon: FlaskConical },
  { title: 'Dataset Explorer', desc: 'WDBC schema, categories & limitations', route: '/dataset' as RoutePath, icon: Database },
  { title: 'Breast Cancer Biology', desc: '14-topic anatomy & pathology guide', route: '/biology' as RoutePath, icon: BookOpen },
];

export function LandingView({
  theme,
  onToggleTheme,
  onNavigate,
  onReplayIntro,
}: LandingViewProps) {
  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="min-h-screen bg-[#F3F6FA] text-slate-900 dark:bg-[#050A12] dark:text-slate-100">
      {/* Public Standalone Navigation Bar with Cylindrical Tabs */}
      <header className="sticky top-0 z-40 border-b border-slate-200/90 dark:border-[#182740] bg-[#F3F6FA]/92 dark:bg-[#050A12]/92 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1320px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-10">
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500/60 rounded-full"
          >
            <ArogyaWordmark size="sm" subtitle="Clinical AI Research" />
          </button>

          <nav
            aria-label="Landing sections"
            className="hidden md:inline-flex items-center rounded-full border border-slate-200/90 dark:border-[#182740] bg-white/85 dark:bg-[#0A1220] p-1 gap-0.5 text-xs font-medium text-slate-600 dark:text-slate-400"
          >
            <button type="button" onClick={() => scrollToSection('mission')} className="rounded-full px-3.5 py-1.5 hover:bg-slate-100 hover:text-slate-950 dark:hover:bg-[#101B2E] dark:hover:text-slate-100 transition-colors">
              Mission
            </button>
            <button type="button" onClick={() => scrollToSection('pillars')} className="rounded-full px-3.5 py-1.5 hover:bg-slate-100 hover:text-slate-950 dark:hover:bg-[#101B2E] dark:hover:text-slate-100 transition-colors">
              Capabilities
            </button>
            <button type="button" onClick={() => scrollToSection('workflow')} className="rounded-full px-3.5 py-1.5 hover:bg-slate-100 hover:text-slate-950 dark:hover:bg-[#101B2E] dark:hover:text-slate-100 transition-colors">
              Pipeline
            </button>
            <button type="button" onClick={() => scrollToSection('highlights')} className="rounded-full px-3.5 py-1.5 hover:bg-slate-100 hover:text-slate-950 dark:hover:bg-[#101B2E] dark:hover:text-slate-100 transition-colors">
              Research
            </button>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onReplayIntro}
              title="Replay 3D DNA intro animation"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-slate-200 dark:border-[#182740] bg-white dark:bg-[#0A1220] px-3 py-1.5 text-[11px] font-medium text-slate-600 hover:border-teal-500/60 hover:text-slate-950 dark:text-slate-300 dark:hover:text-white transition-colors whitespace-nowrap"
            >
              <Play className="h-3 w-3" aria-hidden="true" />
              <span>Replay Intro</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('/overview')}
              className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-teal-700 to-cyan-700 px-4 py-1.5 text-xs font-semibold text-white hover:opacity-95 dark:from-teal-500 dark:to-sky-500 dark:text-slate-950 transition-opacity whitespace-nowrap"
            >
              <span>Open App</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              title={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-slate-200 dark:border-[#182740] bg-white dark:bg-[#0A1220] px-3 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-teal-500/60 transition-colors"
            >
              {theme === 'dark' ? (
                <Sun className="h-3.5 w-3.5 text-teal-400" aria-hidden="true" />
              ) : (
                <Moon className="h-3.5 w-3.5 text-sky-700" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-10">
        {/* HERO SECTION */}
        <section className="py-12 sm:py-16 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center border-b border-slate-200 dark:border-slate-800">
          <div className="lg:col-span-7 space-y-6">
            <div className="space-y-4">
              <p className="font-mono-tabular text-xs font-semibold tracking-[0.22em] text-teal-700 dark:text-teal-400">
                AROGYA · BREAST CANCER INTELLIGENCE &amp; RESEARCH PLATFORM
              </p>
              <h1 className="text-[clamp(2.3rem,4.6vw,3.85rem)] font-bold tracking-tight text-slate-900 dark:text-slate-50 leading-[1.06]">
                Intelligence for Better Breast Cancer Research
              </h1>
              <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-[58ch]">
                {PLATFORM_META.mission}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => onNavigate('/overview')}
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-teal-700 to-cyan-700 px-6 py-3 text-sm font-semibold text-white hover:opacity-95 dark:from-teal-500 dark:to-sky-500 dark:text-slate-950 transition-opacity whitespace-nowrap"
              >
                <span>Explore the Platform</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('/research')}
                className="inline-flex items-center gap-2 rounded-full border border-slate-300 dark:border-[#233756] bg-white/70 dark:bg-[#0A1220] px-6 py-3 text-sm font-medium text-slate-800 dark:text-slate-200 hover:border-teal-500/60 transition-colors whitespace-nowrap"
              >
                <span>Discover the Research</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-2 text-xs text-slate-500 dark:text-slate-400">
              <span>WDBC cytology benchmarked (5-fold CV)</span>
              <span aria-hidden="true" className="hidden sm:inline text-slate-300 dark:text-slate-700">·</span>
              <span>Mammography AI &amp; RAG planned</span>
              <span aria-hidden="true" className="hidden sm:inline text-slate-300 dark:text-slate-700">·</span>
              <span>Research &amp; education only</span>
            </div>
          </div>

          <div className="lg:col-span-5">
            <figure className="overflow-hidden rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1525]">
              <div className="aspect-[4/3] w-full overflow-hidden bg-slate-950">
                <img
                  src={RESEARCH_ASSETS.heroCellularAtlas}
                  alt="Scientific fluorescence-style rendering representing mammary ductal cellular organization"
                  className="h-full w-full object-cover"
                />
              </div>
              <figcaption className="flex items-center justify-between gap-2 px-4 py-2.5 text-[11px] text-slate-500 dark:text-slate-400 border-t border-slate-200 dark:border-slate-800">
                <span>Conceptual cellular architecture visual</span>
                <span className="font-mono-tabular">AROGYA</span>
              </figcaption>
            </figure>
          </div>
        </section>

        {/* A. OUR MISSION */}
        <section id="mission" className="scroll-mt-20 py-14 sm:py-16 border-b border-slate-200 dark:border-slate-800 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-4 space-y-2">
            <p className="font-mono-tabular text-xs font-semibold text-teal-700 dark:text-teal-400">
              01 · OUR MISSION
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
              Bridging Biomedical Science and Artificial Intelligence
            </h2>
          </div>
          <div className="lg:col-span-8 space-y-4 text-sm sm:text-base leading-relaxed text-slate-600 dark:text-slate-300 max-w-[68ch]">
            <p>
              AROGYA brings breast cancer biology, rigorous statistical modeling, future radiology imaging workflows, and evidence-grounded medical knowledge into one transparent research platform.
            </p>
            <p>
              Rather than presenting black-box outputs or inflated accuracy claims, every module separates verified cross-validation findings from planned deep-learning and backend integrations—helping researchers, doctors, students, and visitors evaluate what AI can and cannot responsibly conclude.
            </p>
          </div>
        </section>

        {/* B. WHAT WE ARE BUILDING */}
        <section id="pillars" className="scroll-mt-20 py-14 sm:py-16 border-b border-slate-200 dark:border-slate-800 space-y-8">
          <div className="max-w-2xl space-y-2">
            <p className="font-mono-tabular text-xs font-semibold text-teal-700 dark:text-teal-400">
              02 · WHAT WE ARE BUILDING
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
              Four Interdisciplinary Research Pillars
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Existing numerical cross-validation benchmarks are presented clearly alongside planned imaging, explainability, and retrieval integrations.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-stretch">
            {CORE_AREAS.map((area) => {
              const Icon = area.icon;
              return (
                <button
                  key={area.index}
                  type="button"
                  onClick={() => onNavigate(area.route)}
                  className="group flex flex-col justify-between gap-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1525] p-6 text-left hover:border-teal-600/70 dark:hover:border-teal-500/60 transition-colors"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="inline-flex h-10 w-10 items-center justify-center rounded-md bg-teal-50 text-teal-700 dark:bg-teal-500/15 dark:text-teal-400 shrink-0">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </div>
                      <span className="font-mono-tabular text-[11px] text-slate-500 dark:text-slate-400">
                        {area.state}
                      </span>
                    </div>
                    <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                      {area.title}
                    </h3>
                    <p className="text-xs sm:text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                      {area.description}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-teal-700 dark:text-teal-400">
                    <span>Open module</span>
                    <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-0.5 transition-transform" aria-hidden="true" />
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* C. HOW THE PLATFORM WORKS */}
        <section id="workflow" className="scroll-mt-20 py-14 sm:py-16 border-b border-slate-200 dark:border-slate-800 space-y-8">
          <div className="max-w-2xl space-y-2">
            <p className="font-mono-tabular text-xs font-semibold text-teal-700 dark:text-teal-400">
              03 · HOW THE PLATFORM WORKS
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
              From Medical Data to Transparent Research Insights
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Numerical feature analysis (digitized FNA cytology) and mammography image analysis (X-ray scans) operate as two independent, strictly separated modalities.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {PIPELINE_STAGES.map((stage, idx) => (
              <div
                key={stage.step}
                className="relative rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1525] p-5 space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono-tabular text-xs font-semibold text-teal-700 dark:text-teal-400">
                    {stage.step}
                  </span>
                  {idx < PIPELINE_STAGES.length - 1 && (
                    <ArrowRight className="hidden lg:block h-3.5 w-3.5 text-slate-400 dark:text-slate-600" aria-hidden="true" />
                  )}
                </div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {stage.label}
                </h3>
                <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  {stage.detail}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* D. RESEARCH HIGHLIGHTS */}
        <section id="highlights" className="scroll-mt-20 py-14 sm:py-16 border-b border-slate-200 dark:border-slate-800 space-y-8">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div className="space-y-2 max-w-2xl">
              <p className="font-mono-tabular text-xs font-semibold text-teal-700 dark:text-teal-400">
                04 · RESEARCH HIGHLIGHTS
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
                Verified WDBC Dataset &amp; Baseline Benchmarks
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Five-fold stratified cross-validation metrics on training splits only—never reported as clinical or held-out test-set accuracy.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/research')}
              className="inline-flex w-fit items-center gap-1.5 text-xs font-medium text-teal-700 hover:underline dark:text-teal-400 whitespace-nowrap"
            >
              <span>Full model performance</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 divide-x divide-slate-200 dark:divide-slate-800 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1525]">
            <div className="p-5">
              <p className="text-xs text-slate-500 dark:text-slate-400">Total records</p>
              <p className="mt-1.5 font-mono-tabular text-3xl font-bold text-slate-900 dark:text-slate-50">
                {WDBC_SUMMARY.totalSamples}
              </p>
              <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">Digitized FNA samples</p>
            </div>
            <div className="p-5">
              <p className="text-xs text-slate-500 dark:text-slate-400">Features</p>
              <p className="mt-1.5 font-mono-tabular text-3xl font-bold text-slate-900 dark:text-slate-50">
                {WDBC_SUMMARY.numericalFeatures}
              </p>
              <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">10 base × Mean, SE, Worst</p>
            </div>
            <div className="p-5">
              <p className="text-xs text-slate-500 dark:text-slate-400">Benign</p>
              <p className="mt-1.5 font-mono-tabular text-3xl font-bold text-teal-700 dark:text-teal-400">
                {WDBC_SUMMARY.benignCount}
              </p>
              <p className="mt-1 font-mono-tabular text-[11px] text-slate-500 dark:text-slate-400">
                ≈ {WDBC_SUMMARY.benignPercent.toFixed(2)}%
              </p>
            </div>
            <div className="p-5">
              <p className="text-xs text-slate-500 dark:text-slate-400">Malignant</p>
              <p className="mt-1.5 font-mono-tabular text-3xl font-bold text-sky-700 dark:text-sky-400">
                {WDBC_SUMMARY.malignantCount}
              </p>
              <p className="mt-1 font-mono-tabular text-[11px] text-slate-500 dark:text-slate-400">
                ≈ {WDBC_SUMMARY.malignantPercent.toFixed(2)}%
              </p>
            </div>
          </div>

          <ModelCvChart theme={theme} />
        </section>

        {/* E. EXPLORE AROGYA */}
        <section className="py-14 sm:py-16 border-b border-slate-200 dark:border-slate-800 space-y-8">
          <div className="max-w-2xl space-y-2">
            <p className="font-mono-tabular text-xs font-semibold text-teal-700 dark:text-teal-400">
              05 · EXPLORE AROGYA
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
              Application Modules
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {MODULE_LINKS.map((mod) => {
              const Icon = mod.icon;
              return (
                <button
                  key={mod.route}
                  type="button"
                  onClick={() => onNavigate(mod.route)}
                  className="group flex items-start justify-between gap-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1525] p-5 text-left hover:border-teal-600/60 dark:hover:border-teal-500/50 transition-colors"
                >
                  <div className="space-y-1.5">
                    <div className="inline-flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
                      <Icon className="h-4 w-4 text-teal-700 dark:text-teal-400 shrink-0" aria-hidden="true" />
                      <span>{mod.title}</span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                      {mod.desc}
                    </p>
                  </div>
                  <ArrowRight className="h-4 w-4 text-slate-400 group-hover:text-teal-600 dark:group-hover:text-teal-400 shrink-0 mt-0.5" aria-hidden="true" />
                </button>
              );
            })}
          </div>
        </section>

        {/* F. DEVELOPER INTRODUCTION */}
        <section className="py-14 sm:py-16 border-b border-slate-200 dark:border-slate-800">
          <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1525] p-6 sm:p-8 flex flex-col md:flex-row md:items-center gap-6 sm:gap-8">
            <div className="h-28 w-28 sm:h-32 sm:w-32 shrink-0 overflow-hidden rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-900">
              <img
                src={DEVELOPER_PROFILE.portraitSrc}
                alt={DEVELOPER_PROFILE.portraitAlt}
                className="h-full w-full object-cover object-[center_18%]"
              />
            </div>

            <div className="flex-1 min-w-0 space-y-2.5">
              <p className="font-mono-tabular text-[11px] font-semibold tracking-wider text-teal-700 dark:text-teal-400">
                06 · PROJECT DEVELOPER
              </p>
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-50">
                {DEVELOPER_PROFILE.name}
              </h2>
              <p className="text-xs font-medium text-teal-700 dark:text-teal-400">
                {DEVELOPER_PROFILE.role}
              </p>
              <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300 max-w-2xl">
                {DEVELOPER_PROFILE.shortIntro}
              </p>
              <div className="flex flex-wrap items-center gap-4 pt-2">
                <button
                  type="button"
                  onClick={() => onNavigate('/developer')}
                  className="inline-flex items-center gap-1.5 rounded-md bg-teal-700 px-4 py-2 text-xs font-medium text-white hover:bg-teal-800 dark:bg-teal-500 dark:text-slate-950 dark:hover:bg-teal-400 transition-colors"
                >
                  <span>Full Developer Profile</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <a
                  href={DEVELOPER_PROFILE.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 hover:text-teal-700 dark:text-slate-300 dark:hover:text-teal-400 transition-colors"
                >
                  <Github className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>View GitHub Profile</span>
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* G. FINAL CTA */}
        <section className="py-14 sm:py-16 text-center space-y-5">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            Explore AROGYA
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 max-w-lg mx-auto">
            Enter the medical AI analysis workspace to preview mammography workflows, validate WDBC numerical features, and inspect verified benchmarks.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('/overview')}
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-teal-700 to-cyan-700 px-7 py-3 text-sm font-semibold text-white hover:opacity-95 dark:from-teal-500 dark:to-sky-500 dark:text-slate-950 transition-opacity"
            >
              <span>Enter Analysis Workspace</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
          <div className="pt-6 text-left">
            <ResearchDisclaimer compact />
          </div>
        </section>
      </main>

      {/* Public Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0A1220]">
        <div className="mx-auto flex max-w-[1280px] flex-col gap-4 sm:flex-row sm:items-center sm:justify-between px-4 sm:px-6 lg:px-10 py-6 text-xs text-slate-600 dark:text-slate-400">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <ArogyaWordmark size="sm" />
            <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">·</span>
            <span>
              Developed by{' '}
              <button
                type="button"
                onClick={() => onNavigate('/developer')}
                className="font-medium text-teal-700 hover:underline dark:text-teal-400"
              >
                {DEVELOPER_PROFILE.name}
              </button>
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <a
              href={DEVELOPER_PROFILE.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 hover:text-teal-700 dark:hover:text-teal-400 transition-colors"
            >
              <Github className="h-3.5 w-3.5" aria-hidden="true" />
              <span>GitHub</span>
            </a>
            <button
              type="button"
              onClick={onReplayIntro}
              className="hover:text-teal-700 dark:hover:text-teal-400 transition-colors"
            >
              Replay Intro
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/overview')}
              className="hover:text-teal-700 dark:hover:text-teal-400 transition-colors"
            >
              Workspace
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
