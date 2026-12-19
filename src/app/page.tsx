import Link from "next/link";
import { AskButton } from "@/components/AskButton";
import { LegacyProjectRedirect } from "@/components/LegacyProjectRedirect";
import { ProjectArt } from "@/components/ProjectArt";
import { container, external, SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { profile } from "@/config/profile";
import { siteConfig } from "@/config/site";
import { loadProjects } from "@/lib/projects";
import { withBasePath } from "@/lib/utils";

const sectionTitle = "font-serif text-3xl font-semibold sm:text-4xl";
const outlineButton =
  "rounded-lg border border-strong px-5 py-3 text-base font-medium transition-colors hover:border-accent hover:text-accent";

export default async function HomePage() {
  const { projects } = await loadProjects();
  const featured = projects.filter((p) => p.featured).slice(0, 2);
  const hasBeyond = profile.beyond.text !== "" || profile.beyond.photos.length > 0;

  return (
    <div className="animate-fade-in">
      <LegacyProjectRedirect slugs={projects.map((p) => p.slug)} />
      <SiteHeader />

      <main>
        <div className={`${container} grid items-center gap-10 py-12 md:grid-cols-2 lg:gap-16 lg:py-20`}>
          <div className="flex min-w-0 flex-col gap-5">
            <h1 className="font-serif text-5xl font-semibold leading-[1.05] sm:text-6xl md:text-5xl lg:text-6xl">{profile.greeting}</h1>
            <p className="font-serif text-2xl leading-snug lg:text-[30px]">{profile.headline}</p>
            <p className="text-lg leading-relaxed text-fg-2">{profile.intro}</p>
            <div className="mt-2 flex flex-wrap items-center gap-3">
              <AskButton />
              <a href={withBasePath(siteConfig.resumeUrl)} {...external} className={outlineButton}>
                Resume
              </a>
            </div>
          </div>
          {profile.photo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={withBasePath(profile.photo)}
              alt={siteConfig.name}
              className="aspect-[5/4] w-full rounded-2xl object-cover"
            />
          ) : (
            <ProjectArt slug="automated-aerial-photogrammetry" className="aspect-[5/4] rounded-2xl" />
          )}
        </div>

        <section id="work" className="border-y border-subtle bg-elevated py-14 lg:py-20">
          <div className={container}>
            <div className="mb-8 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
              <h2 className={sectionTitle}>Things I’ve built</h2>
              <Link href="/projects/" className="py-1 font-medium text-accent underline-offset-4 hover:underline">
                All projects →
              </Link>
            </div>
            <ul className="grid gap-6 md:grid-cols-2">
              {featured.map((project) => (
                <li
                  key={project.slug}
                  className="relative flex flex-col overflow-hidden rounded-2xl border border-subtle bg-surface transition-colors hover:border-accent"
                >
                  <ProjectArt slug={project.slug} className="aspect-[16/9]" />
                  <div className="flex flex-1 flex-col gap-2 p-6">
                    <p className="text-sm text-fg-2">
                      {project.domain}, {project.year}
                    </p>
                    <h3 className="font-serif text-2xl font-semibold leading-tight">
                      {project.storyTitle ?? project.title}
                    </h3>
                    <p className="text-fg-2">{project.tagline ?? project.summary}</p>
                    <div className="mt-auto flex items-center justify-between gap-4 pt-1 font-medium text-accent underline-offset-4">
                      {/* The ::after stretches this link over the whole card; GitHub sits above it. */}
                      <Link
                        href={`/projects/${project.slug}/`}
                        className="py-2 after:absolute after:inset-0 hover:underline"
                      >
                        Read the story →<span className="sr-only"> of {project.title}</span>
                      </Link>
                      {project.repoUrl && (
                        <a href={project.repoUrl} {...external} className="relative py-2 hover:underline">
                          GitHub<span className="sr-only"> code for {project.title}</span>
                        </a>
                      )}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <div className={`${container} grid gap-x-16 gap-y-12 py-14 md:grid-cols-12 lg:py-20`}>
          {profile.about.length > 0 && (
            <section id="about" className="md:col-span-7">
              <h2 className={sectionTitle}>About me</h2>
              <div className="mt-6 space-y-4 text-lg leading-relaxed">
                {profile.about.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
              {profile.now.length > 0 && (
                <div className="mt-8 rounded-2xl bg-elevated p-6">
                  <h3 className="font-serif text-xl font-semibold">Now</h3>
                  <ul className="mt-1 space-y-2 text-lg">
                    {profile.now.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              )}
            </section>
          )}

          <section id="journey" className="md:col-span-5">
            <h2 className={sectionTitle}>Journey</h2>
            <ol className="ml-1.5 mt-7 space-y-8 border-l-2 border-subtle">
              {profile.journey.map((entry) => (
                <li key={entry.title} className="relative pl-7">
                  <span aria-hidden className="absolute -left-[7px] top-1.5 h-3 w-3 rotate-45 bg-accent" />
                  <p className="text-sm text-fg-2">{entry.when}</p>
                  <h3 className="mt-0.5 text-lg font-semibold">{entry.title}</h3>
                  <p className="text-fg-2">{entry.detail}</p>
                </li>
              ))}
            </ol>
          </section>
        </div>

        <div className={container}>
          <section id="toolbox" className="border-t border-subtle py-14 lg:py-20">
            <h2 className={sectionTitle}>Toolbox</h2>
            <dl className="mt-7 space-y-6">
              {profile.toolbox.map((group) => (
                <div key={group.label} className="grid gap-x-6 gap-y-2 md:grid-cols-[180px_minmax(0,1fr)]">
                  <dt className="font-semibold md:py-1.5">{group.label}</dt>
                  <dd>
                    <ul className="flex flex-wrap gap-2">
                      {group.items.split(", ").map((item) => (
                        <li key={item} className="rounded-md bg-elevated px-3 py-1.5 text-[15px]">
                          {item}
                        </li>
                      ))}
                    </ul>
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        </div>

        {hasBeyond && (
          <div className={container}>
            <section id="beyond" className="border-t border-subtle py-14 lg:py-20">
              <h2 className={sectionTitle}>Beyond code</h2>
              {profile.beyond.text && <p className="mt-5 text-lg leading-relaxed">{profile.beyond.text}</p>}
              <div className="mt-6 grid gap-4 sm:grid-cols-3">
                {profile.beyond.photos.map((photo) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    key={photo.src}
                    src={withBasePath(photo.src)}
                    alt={photo.alt}
                    className="aspect-[4/3] w-full rounded-2xl object-cover"
                  />
                ))}
              </div>
            </section>
          </div>
        )}

        <section id="contact" className="theme-dark bg-canvas py-14 text-fg lg:py-20">
          <div className={container}>
            <h2 className={sectionTitle}>Say hello</h2>
            <p className="mt-4 max-w-[620px] text-xl leading-relaxed text-fg-2">{profile.contact}</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <a
                href={siteConfig.emailHref}
                className="rounded-lg bg-accent px-5 py-3 font-medium text-on-accent transition-opacity hover:opacity-90"
              >
                {siteConfig.email}
              </a>
              <a href={siteConfig.linkedinUrl} {...external} className={outlineButton}>
                LinkedIn
              </a>
              <a href={siteConfig.githubUrl} {...external} className={outlineButton}>
                GitHub
              </a>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
