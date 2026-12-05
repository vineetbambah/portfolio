import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ThemeToggle from "@/components/theme-toggle";
import YouTube from "@/components/youtube";
import { BLOG_BASE, BLOG_ORIGIN, HOME, formatDate, getPost, getPosts } from "@/lib/cms";

export const revalidate = 300;

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return (await getPosts()).map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) return {};
  const url = `${BLOG_ORIGIN}/${slug}`;
  return {
    title: `${post.meta.title} | Vineet Bambah`,
    description: post.meta.description,
    alternates: { canonical: url },
    openGraph: { title: post.meta.title, description: post.meta.description, url, type: "article" },
  };
}

export default async function PostPage({ params }: Props) {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) notFound();
  const { meta, content, toc, readingMinutes } = post;

  // Newest first, so "newer" is the previous index.
  const posts = await getPosts();
  const i = posts.findIndex((p) => p.slug === slug);
  const newer = posts[i - 1];
  const older = posts[i + 1];

  return (
    <article className="column flex flex-col py-8">
      <div className="flex flex-row items-center justify-between mb-8">
        <a href={HOME} className="font-mono text-sm">← vineet bambah</a>
        <ThemeToggle />
      </div>
      <h1 className="text-4xl leading-tight mb-2">{meta.title}</h1>
      <p className="font-mono text-sm text-muted">{formatDate(meta.date)} · {readingMinutes} min read</p>
      {meta.youtubeId && (
        <>
          <YouTube id={meta.youtubeId} />
          <a className="font-mono text-sm underline" href={`https://www.youtube.com/watch?v=${meta.youtubeId}`}>Watch on YouTube</a>
        </>
      )}

      {toc.length >= 3 && (
        <nav className="mt-8 border-l-2 border-accent pl-4" aria-label="Contents">
          <p className="font-mono text-xs uppercase tracking-wider text-muted mb-2">Contents</p>
          <ol className="space-y-1 text-base">
            {toc.map((h) => (
              <li key={h.id} className={h.depth === 3 ? "ml-4" : ""}>
                <a href={`#${h.id}`} className="hover:underline">{h.text}</a>
              </li>
            ))}
          </ol>
        </nav>
      )}

      <div className="prose prose-lg dark:prose-invert max-w-none mt-8">{content}</div>

      {meta.citation && (
        <section className="mt-12">
          <p className="font-mono text-xs uppercase tracking-wider text-muted mb-2">Cite this post</p>
          <pre className="font-mono text-xs overflow-x-auto p-4 rounded bg-black/5 dark:bg-white/5">{bibtex(slug, meta.title, meta.date)}</pre>
        </section>
      )}

      <nav className="mt-12 pt-6 border-t border-muted/30 flex flex-row justify-between gap-4 font-mono text-sm">
        {older ? <a href={`${BLOG_BASE}/${older.slug}`}>← {older.meta.title}</a> : <span />}
        {newer ? <a href={`${BLOG_BASE}/${newer.slug}`} className="text-right">{newer.meta.title} →</a> : <span />}
      </nav>
    </article>
  );
}

function bibtex(slug: string, title: string, date: string | Date) {
  const year = formatDate(date).slice(0, 4);
  return `@misc{bambah${year}${slug.replace(/[^a-z0-9]/gi, "")},
  author = {Vineet Bambah},
  title  = {${title}},
  year   = {${year}},
  url    = {${BLOG_ORIGIN}/${slug}}
}`;
}
