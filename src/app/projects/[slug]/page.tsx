import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MdxContent } from "@/components/MdxContent";
import { ProjectArt } from "@/components/ProjectArt";
import { container, external, SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { loadProjects } from "@/lib/projects";
import { cn } from "@/lib/utils";

export const dynamicParams = false;

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  const { projects } = await loadProjects();
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const { projects } = await loadProjects();
  const project = projects.find((p) => p.slug === slug);
  return project ? { title: project.title, description: project.summary } : {};
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const { projects } = await loadProjects();
  const index = projects.findIndex((p) => p.slug === slug);
  const project = projects[index];
  if (!project) notFound();
  const next = projects.length > 1 ? projects[(index + 1) % projects.length] : undefined;

  const links = [
    { href: project.repoUrl, label: "View code on GitHub" },
    { href: project.liveUrl, label: "Live demo" },
    { href: project.paperUrl, label: "Paper" },
  ];
  const details = [
    { label: "Field", value: project.domain },
    { label: "Year", value: project.year },
    { label: "Built with", value: project.stack.join(", ") },
  ];

  return (
    <div className="animate-fade-in">
      <SiteHeader />
      <main className={`${container} py-8 lg:py-12`}>
        <Link href="/projects/" className="inline-block py-1 text-[15px] text-accent underline-offset-4 hover:underline">
          ← All projects
        </Link>

        <header className="mt-6 grid items-center gap-8 md:grid-cols-2 lg:gap-14">
          <div className="flex min-w-0 flex-col gap-4">
            <h1 className="text-balance font-serif text-4xl font-semibold leading-[1.1] lg:text-5xl">
              {project.storyTitle ?? project.title}
            </h1>
            <p className="text-xl leading-snug text-fg-2">{project.tagline ?? project.summary}</p>
            <div className="mt-2 flex flex-wrap gap-3">
              {links.map(
                (link, i) =>
                  link.href && (
                    <a
                      key={link.label}
                      href={link.href}
                      {...external}
                      className={cn(
                        "rounded-lg border border-accent px-5 py-2.5 font-medium transition-opacity hover:opacity-80",
                        i === 0 ? "bg-accent text-on-accent" : "text-accent",
                      )}
                    >
                      {link.label}
                    </a>
                  ),
              )}
            </div>
          </div>
          <ProjectArt slug={project.slug} className="aspect-[16/10] rounded-2xl" />
        </header>

        <div className="mt-12 grid gap-x-14 gap-y-10 border-t border-subtle pt-10 lg:grid-cols-[240px_minmax(0,1fr)]">
          <aside aria-label="Project details">
            <dl className="grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-4 lg:sticky lg:top-24 lg:grid-cols-1">
              {project.stats.map((stat) => (
                <div key={stat.label} className="flex flex-col-reverse justify-end">
                  <dt className="text-[15px] text-fg-2">{stat.label}</dt>
                  <dd className="font-serif text-5xl font-semibold leading-tight text-accent">{stat.value}</dd>
                </div>
              ))}
              {details.map((detail) => (
                <div key={detail.label}>
                  <dt className="text-sm text-fg-2">{detail.label}</dt>
                  <dd className="mt-0.5 font-medium">{detail.value}</dd>
                </div>
              ))}
            </dl>
          </aside>

          <article className="min-w-0 max-w-[760px]">
            <MdxContent source={project.mdxSource} format={project.bodyFormat} repoUrl={project.repoUrl} />
          </article>
        </div>

        {next && (
          <nav aria-label="More projects" className="mt-16">
            <Link
              href={`/projects/${next.slug}/`}
              className="grid overflow-hidden rounded-2xl border border-subtle bg-surface transition-colors hover:border-accent sm:grid-cols-[260px_minmax(0,1fr)]"
            >
              <ProjectArt slug={next.slug} className="aspect-[16/10]" />
              <span className="flex flex-col justify-center gap-1 p-6">
                <span className="text-sm text-fg-2">Next project</span>
                <span className="font-serif text-2xl font-semibold leading-tight">{next.storyTitle ?? next.title}</span>
                <span className="text-fg-2">{next.tagline ?? next.summary}</span>
              </span>
            </Link>
          </nav>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}
