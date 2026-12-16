'use client';

import { FormEvent, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Search } from 'lucide-react';
import { extractAndValidateGitHubUsername } from '@/lib/devprofile/schemas';
import type { ReadmeGenerationRecord } from '@/lib/devprofile/db';

interface LandingHeroProps {
  isAnalyzing: boolean;
  onAnalyze: (username: string) => void;
  historyItems: ReadmeGenerationRecord[];
  onRestoreHistory: (record: ReadmeGenerationRecord) => void;
}

export default function LandingHero({
  isAnalyzing,
  onAnalyze,
  historyItems,
  onRestoreHistory,
}: LandingHeroProps) {
  const [inputValue, setInputValue] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const res = extractAndValidateGitHubUsername(inputValue);
    if (!res.valid) {
      setValidationError(res.error);
      return;
    }
    setValidationError(null);
    onAnalyze(res.username);
  };

  return (
    <section className="mx-auto max-w-[1120px] px-4 py-14 sm:px-6 lg:py-24">
      <div className="grid gap-14 lg:grid-cols-12 lg:items-start">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="lg:col-span-7"
        >
          <p className="text-xs font-medium text-blue-600">
            GitHub Profile Intelligence &amp; README Studio
          </p>

          <h1 className="mt-3 max-w-xl font-display text-4xl font-bold tracking-tight text-slate-950 [text-wrap:balance] sm:text-5xl lg:leading-[1.08]">
            Turn your GitHub work into a clean profile README.
          </h1>

          <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-600">
            Analyze public repositories, extract verified languages and tools, and let AI write and
            arrange every section of your GitHub README cleanly.
          </p>

          <form onSubmit={handleSubmit} className="mt-8 max-w-xl" noValidate>
            <label
              htmlFor="github-username-input"
              className="block text-xs font-semibold text-slate-700"
            >
              GitHub Username or Profile URL
            </label>

            <div className="mt-2 flex flex-col gap-3 sm:flex-row">
              <div className="relative flex-1">
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  id="github-username-input"
                  type="text"
                  value={inputValue}
                  onChange={(e) => {
                    setInputValue(e.target.value);
                    if (validationError) setValidationError(null);
                  }}
                  placeholder="e.g. Reyhanamd or https://github.com/Reyhanamd"
                  autoComplete="off"
                  spellCheck={false}
                  aria-describedby={validationError ? 'username-error' : undefined}
                  aria-invalid={Boolean(validationError)}
                  className="h-11 w-full rounded-lg border border-slate-300 bg-white pl-10 pr-4 font-mono text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/10"
                />
              </div>

              <button
                type="submit"
                disabled={isAnalyzing}
                className="inline-flex h-11 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-slate-900 px-5 text-sm font-semibold text-white transition-colors hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <span>Analyze Profile</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-2.5 flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span>Want to preview first?</span>
              <button
                type="button"
                disabled={isAnalyzing}
                onClick={() => {
                  setInputValue('Reyhanamd');
                  setValidationError(null);
                  onAnalyze('Reyhanamd');
                }}
                className="font-mono font-semibold text-slate-800 underline decoration-slate-300 underline-offset-4 transition-colors hover:text-blue-600 disabled:opacity-50"
              >
                Try demo (@Reyhanamd)
              </button>
            </div>

            {validationError && (
              <p
                id="username-error"
                role="alert"
                className="mt-2.5 text-sm font-medium text-red-600"
              >
                {validationError}
              </p>
            )}
          </form>

          <div className="mt-10 flex flex-wrap gap-x-8 gap-y-2 border-t border-slate-200 pt-6 text-xs text-slate-500">
            <span>Verified manifest &amp; language metrics</span>
            <span aria-hidden="true">·</span>
            <span>AI-written &amp; auto-arranged sections</span>
            <span aria-hidden="true">·</span>
            <span>Export or publish README.md</span>
          </div>
        </motion.div>

        <motion.aside
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.06 }}
          className="lg:col-span-5 lg:border-l lg:border-slate-200 lg:pl-10"
        >
          <h2 className="font-display text-base font-semibold text-slate-950">
            How it works
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-slate-500">
            Every claim in your README comes directly from inspected GitHub repositories.
          </p>

          <ol className="mt-5 divide-y divide-slate-200/80 text-sm">
            <li className="py-3.5 first:pt-0">
              <p className="font-medium text-slate-900">
                <span className="mr-2 font-mono text-xs text-slate-400 tabular-nums">01.</span>
                Inspect repositories &amp; manifests
              </p>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                Reads public repositories, language byte totals, and dependency files like{' '}
                <code className="font-mono">package.json</code>,{' '}
                <code className="font-mono">requirements.txt</code>, and{' '}
                <code className="font-mono">Dockerfile</code>.
              </p>
            </li>
            <li className="py-3.5">
              <p className="font-medium text-slate-900">
                <span className="mr-2 font-mono text-xs text-slate-400 tabular-nums">02.</span>
                Rank standout projects
              </p>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                Scores repositories across documentation, completeness, stack evidence, and recent
                maintenance while separating forks.
              </p>
            </li>
            <li className="py-3.5 last:pb-0">
              <p className="font-medium text-slate-900">
                <span className="mr-2 font-mono text-xs text-slate-400 tabular-nums">03.</span>
                Generate &amp; arrange README with AI
              </p>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                Crafts clear developer prose, orders your strongest sections automatically, and
                renders live GitHub Markdown ready to copy or publish.
              </p>
            </li>
          </ol>

          {historyItems.length > 0 && (
            <div className="mt-8 border-t border-slate-200 pt-5">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-semibold text-slate-700">Recent READMEs</h3>
                <span className="font-mono text-xs text-slate-400 tabular-nums">
                  {historyItems.length}
                </span>
              </div>
              <ul className="mt-2 divide-y divide-slate-100">
                {historyItems.slice(0, 3).map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => onRestoreHistory(item)}
                      className="flex w-full items-center justify-between py-2.5 text-left text-xs transition-colors hover:text-blue-600"
                    >
                      <div>
                        <span className="font-mono font-semibold text-slate-900">
                          @{item.username}
                        </span>
                        <span className="ml-2 text-slate-500">{item.template_id}</span>
                      </div>
                      <span className="font-mono text-[11px] text-slate-400 tabular-nums">
                        {item.created_at.slice(0, 10)}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </motion.aside>
      </div>
    </section>
  );
}
