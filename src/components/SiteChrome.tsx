import Link from "next/link";
import { siteConfig } from "@/config/site";
import { withBasePath } from "@/lib/utils";

export const external = { target: "_blank", rel: "noopener noreferrer" };
export const container = "mx-auto w-full max-w-[1120px] px-5 sm:px-8";

const navLink = "py-2 transition-colors hover:text-fg";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-20 border-b border-subtle bg-canvas">
      <div className={`${container} flex items-center justify-between gap-x-6 py-2.5`}>
        <Link href="/" className="flex items-center gap-2.5 py-1 font-serif text-lg font-semibold">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={withBasePath("/icon.svg")} alt="" width={30} height={30} />
          {siteConfig.name}
        </Link>
        <nav aria-label="Main" className="flex items-center gap-x-5 text-[15px] text-fg-2 sm:gap-x-7">
          <Link href="/projects/" className={navLink}>
            Projects
          </Link>
          <Link href="/#about" className={`${navLink} hidden sm:block`}>
            About
          </Link>
          <Link href="/#journey" className={`${navLink} hidden sm:block`}>
            Journey
          </Link>
          <a href={withBasePath(siteConfig.resumeUrl)} {...external} className={navLink}>
            Resume
          </a>
        </nav>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t border-subtle">
      {/* On phones the bottom padding keeps the links clear of the chat button. */}
      <div className={`${container} flex flex-wrap items-center gap-x-6 gap-y-1 pb-20 pt-6 text-[15px] text-fg-2 sm:pb-8`}>
        <p className="mr-2 py-2">{siteConfig.name}</p>
        <a href={siteConfig.githubUrl} {...external} className={navLink}>
          GitHub
        </a>
        <a href={siteConfig.linkedinUrl} {...external} className={navLink}>
          LinkedIn
        </a>
        <a href={siteConfig.emailHref} className={navLink}>
          Email
        </a>
      </div>
    </footer>
  );
}
