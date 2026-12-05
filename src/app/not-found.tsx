import { HOME } from "@/lib/cms";

export default function NotFound() {
  return (
    <main className="column flex flex-col py-24">
      <p className="font-mono text-sm text-accent">404 · page not found</p>
      <h1 className="text-4xl leading-tight mt-4">This page is still in my drafts folder.</h1>
      <p className="mt-4 text-muted">
        Or it never existed and you guessed a URL, which honestly is a very engineer thing to do. Respect.
      </p>
      <pre className="font-mono text-xs text-muted mt-8">{`$ git log -- this-page
fatal: your current branch has no commits yet`}</pre>
      <p className="mt-8">
        <a href={HOME} className="underline">← back to things that exist</a>
        <span className="font-mono text-xs text-muted"> · or press / to search</span>
      </p>
    </main>
  );
}
