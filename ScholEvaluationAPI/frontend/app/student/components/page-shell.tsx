import type { ReactNode } from "react";
import Link from "next/link";

interface StudentPageShellProps {
  title: string;
  subtitle: string;
  children: ReactNode;
  backHref?: string;
  backLabel?: string;
  action?: ReactNode;
}

export default function StudentPageShell({
  title,
  subtitle,
  children,
  backHref,
  backLabel = "Back to dashboard",
  action,
}: StudentPageShellProps) {
  return (
    <main className="student-page min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-cyan-50 p-4 sm:p-6">
      <div className="mx-auto max-w-4xl space-y-6">
        <header className="relative isolate overflow-hidden rounded-3xl border border-blue-100 bg-white/85 p-6 shadow-xl shadow-blue-100/60 backdrop-blur sm:p-8">
          <div aria-hidden="true" className="pointer-events-none absolute -right-10 -top-16 z-0 size-56 rounded-full bg-cyan-200/50 blur-3xl" />
          <div aria-hidden="true" className="pointer-events-none absolute -bottom-24 right-1/3 z-0 size-48 rounded-full bg-indigo-200/50 blur-3xl" />
          <div className="relative z-10 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-indigo-600">Student portal</p>
              <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-800 sm:text-4xl">{title}</h1>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">{subtitle}</p>
            </div>
            {(backHref || action) && (
              <div className="relative flex shrink-0 flex-wrap items-center gap-3">
                {action}
                {backHref && (
                  <Link
                    href={backHref}
                    className="rounded-xl border border-blue-100 bg-white px-4 py-2.5 text-sm font-bold text-indigo-700 shadow-sm transition-all hover:-translate-y-0.5 hover:border-indigo-200 hover:bg-indigo-50 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
                  >
                    {backLabel}
                  </Link>
                )}
              </div>
            )}
          </div>
        </header>
        {children}
      </div>
    </main>
  );
}
