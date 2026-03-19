import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-xl flex-col justify-center px-4 py-14">
      <h1 className="text-2xl font-semibold text-white">Page not found</h1>
      <p className="mt-3 text-slate-300">The page you are looking for does not exist.</p>
      <div className="mt-8">
        <Link
          href="/"
          className="inline-flex items-center justify-center rounded-lg border border-white/15 bg-white/5 px-4 py-2 text-sm font-semibold text-white no-underline hover:bg-white/10"
        >
          Go home
        </Link>
      </div>
    </main>
  );
}

