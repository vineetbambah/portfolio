import Image from "next/image";
import ResumeButton from "@/components/resume-button";
import ThemeToggle from "@/components/theme-toggle";
import { BLOG_BASE, formatDate, getPosts, getProfile } from "@/lib/cms";

export const revalidate = 300;

export default async function Home() {
  const [profile, posts] = await Promise.all([getProfile(), getPosts()]);
  return (
    <div className="flex flex-col md:w-1/2 mx-auto">
      <div className="m-8 flex flex-row text-sm items-center justify-between">
        <div className="flex flex-row space-x-4 items-center">
          <Image
            src={`https://avatars.githubusercontent.com/${profile.githubUser}?s=160`}
            alt={profile.name}
            width={80}
            height={80}
            className="rounded-full w-20 h-20"
            priority
          />
          <div className="flex flex-col items-start space-y-2">
            <h1 className="text-lg">{profile.name}</h1>
            <ResumeButton />
          </div>
        </div>
        <ThemeToggle />
      </div>

      <p className="mx-8 text-gray-600 dark:text-gray-300">{profile.learning}</p>

      <section className="m-8">
        <h1 className="font-thin text-lg mb-2">Technical Writings</h1>
        <ul className="space-y-3">
          {posts.map(({ slug, meta }) => (
            <li key={slug} className="flex flex-row justify-between gap-4">
              <a href={`${BLOG_BASE}/${slug}`} className="hover:underline">{meta.title}</a>
              <span className="text-sm text-gray-500 dark:text-gray-400 shrink-0">{formatDate(meta.date)}</span>
            </li>
          ))}
        </ul>
      </section>

      <div className="m-8">
        <p>You can reach out to me at <a className="underline md:no-underline" href={`mailto:${profile.email}`}>{profile.email}</a></p>
        <ul className="flex flex-row space-x-4 mt-2">
          {profile.socials.map((s) => (
            <li key={s.label}><a href={s.url} className="underline">{s.label}</a></li>
          ))}
        </ul>
      </div>
    </div>
  );
}
