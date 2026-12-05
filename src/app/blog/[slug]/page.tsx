import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ThemeToggle from "@/components/theme-toggle";
import YouTube from "@/components/youtube";
import { BLOG_ORIGIN, HOME, formatDate, getPost, getPosts } from "@/lib/cms";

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
  const post = await getPost((await params).slug);
  if (!post) notFound();
  const { meta, content } = post;
  return (
    <article className="flex flex-col md:w-1/2 mx-auto p-8 md:px-0">
      <div className="flex flex-row items-center justify-between mb-8">
        <a href={HOME} className="underline text-sm">← vineet bambah</a>
        <ThemeToggle />
      </div>
      <h1 className="text-2xl mb-1">{meta.title}</h1>
      <p className="text-sm text-gray-500 dark:text-gray-400">{formatDate(meta.date)}</p>
      {meta.youtubeId && (
        <>
          <YouTube id={meta.youtubeId} />
          <a className="underline text-sm" href={`https://www.youtube.com/watch?v=${meta.youtubeId}`}>Watch on YouTube</a>
        </>
      )}
      <div className="prose dark:prose-invert max-w-none mt-8">{content}</div>
    </article>
  );
}
