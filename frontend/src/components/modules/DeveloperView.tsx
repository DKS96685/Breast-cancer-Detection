import {
  ArrowRight,
  Brain,
  Code2,
  Database,
  ExternalLink,
  FileCode2,
  Github,
  Globe,
  Layers,
  Palette,
  Server,
  Terminal,
} from 'lucide-react';
import type { RoutePath } from '@/src/types/research';
import {
  DEVELOPER_CONTRIBUTIONS,
  DEVELOPER_PROFILE,
  DEVELOPER_TECH_STACK,
  type TechStackItem,
} from '@/src/lib/data/developer';
import { SectionHeader } from '@/src/components/shared/SectionHeader';
import { StatusLabel } from '@/src/components/shared/StatusLabel';

interface DeveloperViewProps {
  onNavigate?: (route: RoutePath) => void;
}

const TECH_ICONS: Record<TechStackItem['iconKey'], typeof Code2> = {
  python: Terminal,
  sklearn: Database,
  pytorch: Brain,
  nextjs: Globe,
  react: Layers,
  typescript: FileCode2,
  tailwind: Palette,
  fastapi: Server,
  rag: Code2,
};

export function DeveloperView({ onNavigate }: DeveloperViewProps) {
  return (
    <div className="space-y-12 pb-6">
      {/* 1. Hero Profile Header */}
      <section className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1525] overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          {/* Portrait Column */}
          <div className="lg:col-span-5 bg-slate-100 dark:bg-[#070D19] flex items-center justify-center p-6 sm:p-8 border-b lg:border-b-0 lg:border-r border-slate-200 dark:border-slate-800">
            <figure className="w-full max-w-[340px] space-y-2.5">
              <div className="aspect-[3/4] w-full overflow-hidden rounded-lg border border-slate-200 dark:border-slate-700/80 bg-slate-900">
                <img
                  src={DEVELOPER_PROFILE.portraitSrc}
                  alt={DEVELOPER_PROFILE.portraitAlt}
                  className="h-full w-full object-cover object-[center_18%]"
                />
              </div>
              <figcaption className="text-[11px] text-slate-500 dark:text-slate-400 text-center">
                {DEVELOPER_PROFILE.role}
              </figcaption>
            </figure>
          </div>

          {/* Identity & Biography Column */}
          <div className="lg:col-span-7 p-6 sm:p-8 lg:p-10 flex flex-col justify-between space-y-6">
            <div className="space-y-5">
              <div className="space-y-2">
                <p className="text-[11px] font-semibold tracking-wider text-teal-700 dark:text-teal-400">
                  MEET THE DEVELOPER
                </p>
                <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-slate-50 leading-tight">
                  {DEVELOPER_PROFILE.name}
                </h1>
                <p className="text-sm font-medium text-teal-700 dark:text-teal-400">
                  {DEVELOPER_PROFILE.role}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {DEVELOPER_PROFILE.project}
                </p>
              </div>

              <div className="space-y-3 border-t border-slate-200 dark:border-slate-800 pt-5 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                {DEVELOPER_PROFILE.aboutParagraphs.map((para) => (
                  <p key={para}>{para}</p>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 border-t border-slate-200 dark:border-slate-800 pt-5">
              <a
                href={DEVELOPER_PROFILE.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-md bg-slate-900 px-4 py-2 text-xs font-medium text-white hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-950 dark:hover:bg-white transition-colors whitespace-nowrap"
              >
                <Github className="h-3.5 w-3.5" aria-hidden="true" />
                <span>View GitHub Profile</span>
                <ExternalLink className="h-3 w-3 opacity-75" aria-hidden="true" />
              </a>
              {onNavigate && (
                <>
                  <button
                    type="button"
                    onClick={() => onNavigate('/overview')}
                    className="inline-flex items-center gap-2 rounded-md bg-teal-700 px-4 py-2 text-xs font-medium text-white hover:bg-teal-800 dark:bg-teal-500 dark:text-slate-950 dark:hover:bg-teal-400 transition-colors whitespace-nowrap"
                  >
                    <span>Open Analysis Workspace</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('/research')}
                    className="inline-flex items-center gap-2 rounded-md border border-slate-300 dark:border-slate-700 px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
                  >
                    <span>Inspect ML Benchmarks</span>
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 2. Motivation & Technical Interests */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1525] p-6 space-y-3">
          <p className="text-[11px] font-semibold tracking-wider text-teal-700 dark:text-teal-400">
            RESEARCH MOTIVATION
          </p>
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-50">
            Why Build AROGYA
          </h2>
          <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {DEVELOPER_PROFILE.motivation}
          </p>
          <p className="border-t border-slate-200 dark:border-slate-800 pt-3 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            No unverified academic credentials, awards, or external social accounts are listed here. Only the verified GitHub profile is linked.
          </p>
        </div>

        <div className="lg:col-span-7 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1525] p-6 space-y-4">
          <div className="space-y-1">
            <p className="text-[11px] font-semibold tracking-wider text-teal-700 dark:text-teal-400">
              FOCUS AREAS
            </p>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-50">
              Technical &amp; Research Interests
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {DEVELOPER_PROFILE.technicalInterests.map((interest, idx) => (
              <div
                key={interest}
                className="flex items-start gap-2.5 rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#070D19] px-3.5 py-3 text-xs text-slate-800 dark:text-slate-200"
              >
                <span className="font-mono-tabular text-[11px] text-teal-700 dark:text-teal-400 shrink-0 mt-0.5">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <span className="font-medium leading-snug">{interest}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Contributions Timeline */}
      <section className="space-y-6">
        <SectionHeader
          index="01"
          kicker="Project progression"
          title="Contributions to AROGYA"
          description="Clear separation between completed work, ongoing platform development, and planned future AI integrations."
        />

        <ol className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1525] divide-y divide-slate-200 dark:divide-slate-800">
          {DEVELOPER_CONTRIBUTIONS.map((item) => (
            <li
              key={item.step}
              className="p-5 sm:px-6 grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-5 items-start"
            >
              <div className="md:col-span-3 flex items-center justify-between md:flex-col md:items-start gap-2">
                <span className="font-mono-tabular text-xs font-semibold text-teal-700 dark:text-teal-400">
                  Stage {item.step}
                </span>
                <StatusLabel status={item.status} />
              </div>
              <div className="md:col-span-9 space-y-1">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {item.title}
                </h3>
                <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400 max-w-[72ch]">
                  {item.description}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* 4. Technology Stack */}
      <section className="space-y-6">
        <SectionHeader
          index="02"
          kicker="Engineering tools"
          title="Technology Stack"
          description="Core languages, machine learning libraries, frontend technologies, and planned backend integrations used across the platform."
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 items-stretch">
          {DEVELOPER_TECH_STACK.map((tech) => {
            const Icon = TECH_ICONS[tech.iconKey];
            return (
              <div
                key={tech.name}
                className="flex flex-col justify-between gap-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1525] p-5 hover:border-teal-600/50 dark:hover:border-teal-500/40 transition-colors"
              >
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="inline-flex h-9 w-9 items-center justify-center rounded-md bg-teal-50 text-teal-700 dark:bg-teal-500/15 dark:text-teal-400 shrink-0">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </div>
                    <span className="font-mono-tabular text-[11px] text-slate-500 dark:text-slate-400 whitespace-nowrap">
                      {tech.state}
                    </span>
                  </div>
                  <div className="space-y-0.5">
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {tech.name}
                    </h3>
                    <p className="text-[11px] text-teal-700 dark:text-teal-400">
                      {tech.category}
                    </p>
                  </div>
                </div>
                <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  {tech.note}
                </p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
