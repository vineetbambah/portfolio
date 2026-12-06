import { NextResponse, type NextRequest } from "next/server";

const MAIN_HOSTS = ["vineetbambah.com", "www.vineetbambah.com"];
const isBlogPath = (p: string) => p === "/blog" || p.startsWith("/blog/");

export function middleware(req: NextRequest) {
  const host = req.headers.get("host")?.split(":")[0] ?? "";
  const { pathname } = req.nextUrl;

  if (host.startsWith("blog.")) {
    // one public URL per post: blog.vineetbambah.com/blog/x -> /x
    if (isBlogPath(pathname)) return NextResponse.redirect(new URL(pathname.slice(5) || "/", req.url), 308);
    // blog.vineetbambah.com/x is served by /blog/x
    return NextResponse.rewrite(new URL(`/blog${pathname === "/" ? "" : pathname}`, req.url));
  }

  // vineetbambah.com/blog/x -> blog.vineetbambah.com/x
  if (MAIN_HOSTS.includes(host) && isBlogPath(pathname)) {
    return NextResponse.redirect(`https://blog.vineetbambah.com${pathname.slice(5) || "/"}`, 308);
  }
}

export const config = {
  // skip Next internals, API routes and static files
  matcher: ["/((?!_next|api|.*\\.(?:ico|png|jpe?g|gif|svg|webp|pdf|txt)$).*)"],
};
