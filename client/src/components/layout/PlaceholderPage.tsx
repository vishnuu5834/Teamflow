interface PlaceholderPageProps {
  title: string
}

export function PlaceholderPage({ title }: PlaceholderPageProps) {
  return (
    <section className="mx-auto flex min-h-screen max-w-5xl items-center justify-center p-6">
      <div className="rounded-xl border border-slate-200 bg-white p-8 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <p className="mb-2 text-sm font-medium uppercase tracking-wider text-indigo-600">DevFlow</p>
        <h1 className="text-2xl font-semibold">{title}</h1>
        <p className="mt-2 text-slate-500">Placeholder page - implementation starts in the next phase.</p>
      </div>
    </section>
  )
}
