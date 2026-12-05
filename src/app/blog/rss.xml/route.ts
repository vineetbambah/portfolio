import { BLOG_ORIGIN, getPosts } from "@/lib/cms";

export const revalidate = 300;

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export async function GET() {
  const items = (await getPosts())
    .map(({ slug, meta }) => {
      const url = `${BLOG_ORIGIN}/${slug}`;
      return `<item><title>${esc(meta.title)}</title><link>${url}</link><guid>${url}</guid><pubDate>${new Date(meta.date).toUTCString()}</pubDate><description>${esc(meta.description ?? "")}</description></item>`;
    })
    .join("");
  const xml = `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>Vineet Bambah: Technical Writings</title><link>${BLOG_ORIGIN}</link><description>Technical writings with companion videos</description>${items}</channel></rss>`;
  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
