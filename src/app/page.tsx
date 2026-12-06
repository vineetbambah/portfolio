import Image from "next/image";
import ResumeButton from "@/components/resume-button";
import ThemeToggle from "@/components/theme-toggle";
import SocialIcons from "@/components/social-icons";
import Scribble from "@/components/scribble";
import { StickerBoard, StickerRow } from "@/components/stickers";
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

function timeAgo(date: string) {
  const days = Math.floor((Date.now() - new Date(date).getTime()) / 86_400_000);
  if (days <= 0) return "today";
  if (days === 1) return "yesterday";
  if (days < 60) return `${days} days ago`;
  return `${Math.floor(days / 30)} months ago`;
}

export default async function Home() {
  const [profile, posts] = await Promise.all([getProfile(), getPosts()]);
  const writings = posts.filter((p) => p.meta.type !== "note");
  const notes = posts.filter((p) => p.meta.type === "note");
  const stickers = profile.stickers ?? [];
  return (
    <div className="relative min-h-screen">
      <StickerBoard stickers={stickers} />
      <div className="column relative flex flex-col py-8">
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

        <div className="mt-10 flex flex-row items-baseline gap-3">
          <span className="relative flex h-2.5 w-2.5 shrink-0 translate-y-[-2px]" aria-hidden>
            <span className="absolute inline-flex h-full w-full rounded-full bg-accent opacity-60 motion-safe:animate-ping" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-accent" />
          </span>
          <p>
            {profile.learning}
            {profile.learningUpdated && (
              <span className="font-mono text-xs text-muted ml-2 whitespace-nowrap">updated {timeAgo(profile.learningUpdated)}</span>
            )}
          </p>
        </div>

        <section className="mt-12">
          <h2 className="text-2xl mb-4"><Scribble>Technical Writings</Scribble></h2>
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

        <StickerRow stickers={stickers} />

        <footer className="mt-16 pt-6 border-t border-muted/30 font-mono text-xs text-muted">
          Made with{" "}
          <a href="https://claude.ai" className="font-semibold text-[#D97757] hover:text-[#D97757] hover:underline">Claude</a>
          {" "}· words live in <a href="https://github.com/vineetbambah/portfolio-cms" className="underline">portfolio-cms</a>
          <span className="hidden md:inline"> · press <kbd className="border border-muted/40 rounded px-1">/</kbd> to jump anywhere</span>
        </footer>
      </div>
    </div>
  );
}
