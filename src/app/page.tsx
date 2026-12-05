import Image from "next/image";
import ResumeButton from "@/components/resume-button";
import ThemeToggle from "@/components/theme-toggle";
import SocialIcons from "@/components/social-icons";
import { BLOG_BASE, formatDate, getPosts, getProfile } from "@/lib/cms";

export const revalidate = 300;

// Posts arrive newest first, so years come out in descending order.
function byYear<T extends { meta: { date: string | Date } }>(posts: T[]): [string, T[]][] {
  const groups = new Map<string, T[]>();
  for (const p of posts) {
    const year = formatDate(p.meta.date).slice(0, 4);
    groups.set(year, [...(groups.get(year) ?? []), p]);
  }
  return [...groups];
}

export default async function Home() {
  const [profile, posts] = await Promise.all([getProfile(), getPosts()]);
  const writings = posts.filter((p) => p.meta.type !== "note");
  const notes = posts.filter((p) => p.meta.type === "note");
  return (
    <div className="column flex flex-col py-8">
      <header className="flex flex-row items-start justify-between">
        <div className="flex flex-row gap-5 items-center">
          <Image
            src={`https://avatars.githubusercontent.com/${profile.githubUser}?s=160`}
            alt={profile.name}
            width={80}
            height={80}
            className="rounded-full w-20 h-20"
            priority
          />
          <div className="flex flex-col items-start gap-1">
            <h1 className="text-2xl">{profile.name}</h1>
            {profile.tagline && <p className="text-base text-muted">{profile.tagline}</p>}
            <div className="flex flex-row items-center gap-4 mt-1">
              <SocialIcons socials={profile.socials} email={profile.email} rss={`${BLOG_BASE}/rss.xml`} />
              <ResumeButton />
            </div>
          </div>
        </div>
        <ThemeToggle />
      </header>

      <p className="mt-8 text-muted">{profile.learning}</p>

      <section className="mt-12">
        <h2 className="text-2xl mb-4">Technical Writings</h2>
        {byYear(writings).map(([year, list]) => (
          <div key={year} className="mt-6">
            <h3 className="font-mono text-sm text-muted mb-2">{year}</h3>
            <ul className="space-y-5">
              {list.map(({ slug, meta, readingMinutes }) => (
                <li key={slug}>
                  <a href={`${BLOG_BASE}/${slug}`} className="text-xl hover:underline">{meta.title}</a>
                  {meta.description && <p className="text-muted">{meta.description}</p>}
                  <p className="font-mono text-xs text-muted mt-1">
                    {formatDate(meta.date)} · {readingMinutes} min read{meta.youtubeId && " · ▶ video"}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>

      {notes.length > 0 && (
        <section className="mt-12">
          <h2 className="text-2xl mb-4">Notes</h2>
          <ul className="space-y-2">
            {notes.map(({ slug, meta }) => (
              <li key={slug} className="flex flex-row justify-between gap-4">
                <a href={`${BLOG_BASE}/${slug}`} className="hover:underline">{meta.title}</a>
                <span className="font-mono text-xs text-muted shrink-0">{formatDate(meta.date)}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <footer className="mt-16 pt-6 border-t border-muted/30 font-mono text-xs text-muted">
        Built with Next.js · words live in <a href="https://github.com/vineetbambah/portfolio-cms" className="underline">portfolio-cms</a>
      </footer>
    </div>
  );
}
