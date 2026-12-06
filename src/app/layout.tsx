import type { Metadata } from "next";
import { JetBrains_Mono, Newsreader } from "next/font/google";
import { ThemeProvider } from "@/components/theme-provider";
import CommandPalette, { type Command } from "@/components/command-palette";
import { BLOG_BASE, HOME, getPosts, getProfile } from "@/lib/cms";
import "./globals.css";

const serif = Newsreader({ subsets: ["latin"], variable: "--font-newsreader", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jetbrains", display: "swap" });

export const metadata: Metadata = {
  title: "Vineet Bambah",
  description: "Software Engineer | Open Source Contributor | Tech Enthusiast",
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const [profile, posts] = await Promise.all([getProfile(), getPosts()]);
  const commands: Command[] = [
    ...posts.map((p) => ({ label: p.meta.title, hint: p.meta.type === "note" ? "note" : "post", href: `${BLOG_BASE}/${p.slug}` })),
    { label: "Home", hint: "page", href: HOME },
    { label: "Resume", hint: "page", href: "/resume.pdf" },
    { label: "RSS feed", hint: "page", href: `${BLOG_BASE}/rss.xml` },
    ...profile.socials.map((s) => ({ label: s.label, hint: "link", href: s.url })),
    { label: "Toggle dark mode", hint: "action", action: "theme" },
    { label: "Copy email address", hint: "action", action: "copy-email" },
  ];
  return (
    <html lang="en" suppressHydrationWarning className={`${serif.variable} ${mono.variable}`}>
      <body className="font-serif text-lg antialiased text-ink bg-paper">
        <ThemeProvider attribute="class" defaultTheme="light">
          {children}
          <CommandPalette commands={commands} email={profile.email} />
        </ThemeProvider>
      </body>
    </html>
  );
}
