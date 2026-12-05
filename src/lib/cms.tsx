import fs from "node:fs/promises";
import { cache } from "react";
import path from "node:path";
import { compileMDX } from "next-mdx-remote/rsc";
import rehypePrettyCode from "rehype-pretty-code";
import rehypeSlug from "rehype-slug";
import remarkGfm from "remark-gfm";
import GithubSlugger from "github-slugger";
import YouTube from "@/components/youtube";
import type { Sticker } from "@/components/stickers";

const REPO = "vineetbambah/portfolio-cms";
const RAW = `https://raw.githubusercontent.com/${REPO}/main`;
const REVALIDATE = 300; // site picks up CMS pushes within 5 minutes
// Local preview: CMS_DIR=../portfolio-cms in .env.local reads from disk instead of GitHub.
const LOCAL = process.env.CMS_DIR;

// Only the live Vercel deployment links across domains; previews and local runs keep links on their own host.
const isProd = process.env.VERCEL_ENV === "production";
export const HOME = isProd ? "https://vineetbambah.com" : "/";
export const BLOG_ORIGIN = "https://blog.vineetbambah.com";
export const BLOG_BASE = isProd ? BLOG_ORIGIN : "/blog";

export type Profile = {
  name: string;
  githubUser: string;
  tagline?: string;
  learning: string;
  learningUpdated?: string; // YYYY-MM-DD, shown as "updated N days ago"
  email: string;
  socials: { label: string; url: string }[];
  stickers?: Sticker[];
};

export type PostMeta = {
  title: string;
  date: string | Date; // YAML turns 2026-12-06 into a Date
  description?: string;
  youtubeId?: string;
  tags?: string[];
  draft?: boolean;
  type?: "post" | "note"; // notes are short TIL-style entries, listed separately
  citation?: boolean; // show a "Cite this post" BibTeX block
};

async function read(p: string): Promise<string> {
  if (LOCAL) return fs.readFile(path.join(LOCAL, p), "utf8");
  const res = await fetch(`${RAW}/${p}`, { next: { revalidate: REVALIDATE } });
  if (!res.ok) throw new Error(`CMS fetch failed: ${p} (${res.status})`);
  return res.text();
}

async function blogFiles(): Promise<string[]> {
  let names: string[];
  if (LOCAL) {
    names = await fs.readdir(path.join(LOCAL, "blogs"));
  } else {
    const token = process.env.GITHUB_TOKEN; // optional, only raises GitHub's rate limit
    const res = await fetch(`https://api.github.com/repos/${REPO}/contents/blogs`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      next: { revalidate: REVALIDATE },
    });
    if (!res.ok) throw new Error(`CMS listing failed (${res.status})`);
    names = (await res.json()).map((f: { name: string }) => f.name);
  }
  return names.filter((n) => /\.mdx?$/.test(n));
}

export const formatDate = (d: string | Date) => new Date(d).toISOString().slice(0, 10);

export async function getProfile(): Promise<Profile> {
  return JSON.parse(await read("profile.json"));
}

const components = {
  YouTube,
  // Relative image paths in posts point into the CMS repo's blogs/ folder.
  img: (p: React.ComponentProps<"img">) => {
    const src = typeof p.src === "string" && !/^https?:/.test(p.src) ? `${RAW}/blogs/${p.src.replace(/^\.?\//, "")}` : p.src;
    // ![alt](src "caption") renders the title as a caption; spans because markdown wraps images in <p>.
    return (
      <span className="block my-6">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img {...p} src={src} alt={p.alt ?? ""} title={undefined} className="mx-auto my-0" />
        {p.title && <span className="block text-center text-sm text-muted mt-2">{p.title}</span>}
      </span>
    );
  },
};

// ## and ### headings, with the same ids rehype-slug gives them.
function tableOfContents(source: string) {
  const slugger = new GithubSlugger();
  const body = source.replace(/^---[\s\S]*?---/, "").replace(/```[\s\S]*?```/g, "");
  return [...body.matchAll(/^(#{2,3})\s+(.+)$/gm)].map(([, hashes, raw]) => {
    const text = raw.replace(/\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/[`*_]/g, "").trim();
    return { depth: hashes.length, text, id: slugger.slug(text) };
  });
}

export async function getPost(slug: string) {
  const file = (await blogFiles()).find((f) => f.replace(/\.mdx?$/, "") === slug);
  if (!file) return null;
  const source = await read(`blogs/${file}`);
  const { content, frontmatter } = await compileMDX<PostMeta>({
    source,
    components,
    options: {
      parseFrontmatter: true,
      mdxOptions: {
        format: file.endsWith(".mdx") ? "mdx" : "md",
        remarkPlugins: [remarkGfm], // footnotes, tables, task lists
        rehypePlugins: [rehypeSlug, [rehypePrettyCode, { theme: { light: "github-light", dark: "github-dark" } }]],
      },
    },
  });
  if (frontmatter.draft) return null;
  const readingMinutes = Math.max(1, Math.round(source.split(/\s+/).length / 230));
  return { slug, content, meta: frontmatter, readingMinutes, toc: tableOfContents(source) };
}

// cache: layout, page and metadata all ask for the post list in one render.
export const getPosts = cache(async () => {
  const slugs = (await blogFiles()).map((f) => f.replace(/\.mdx?$/, ""));
  const posts = (await Promise.all(slugs.map(getPost))).filter((p) => p !== null);
  return posts.sort((a, b) => +new Date(b.meta.date) - +new Date(a.meta.date));
});
