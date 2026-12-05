import { Github, Linkedin, Mail, Rss, Twitter } from "lucide-react";

const ICONS: Record<string, typeof Github> = { github: Github, x: Twitter, twitter: Twitter, linkedin: Linkedin };

type Props = { socials: { label: string; url: string }[]; email: string; rss: string };

export default function SocialIcons({ socials, email, rss }: Props) {
  const links = [...socials, { label: "Email", url: `mailto:${email}` }, { label: "RSS", url: rss }];
  return (
    <ul className="flex flex-row items-center gap-3 text-muted">
      {links.map(({ label, url }) => {
        const Icon = label === "Email" ? Mail : label === "RSS" ? Rss : ICONS[label.toLowerCase()];
        return (
          <li key={label}>
            <a href={url} aria-label={label} title={label} className="hover:text-accent">
              {Icon ? <Icon size={18} strokeWidth={1.75} /> : <span className="font-mono text-xs">{label}</span>}
            </a>
          </li>
        );
      })}
    </ul>
  );
}
