import type { Metadata } from "next";
import { ProjectList } from "@/components/ProjectList";
import { container, SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { loadProjects } from "@/lib/projects";

export const metadata: Metadata = {
  title: "All projects",
  description: "Every project, searchable by topic and tech stack.",
};

export default async function ProjectsPage() {
  const { projects } = await loadProjects();

  return (
    <div className="theme-dark flex min-h-screen animate-fade-in flex-col bg-canvas text-fg">
      <SiteHeader />
      <main className={`${container} flex-1 py-12 lg:py-16`}>
        <h1 className="mb-8 font-serif text-4xl font-semibold sm:text-5xl">All projects</h1>
        <ProjectList
          projects={projects.map(({ slug, title, summary, domain, stack, year, repoUrl }) => ({
            slug,
            title,
            summary,
            domain,
            stack,
            year,
            repoUrl,
          }))}
        />
      </main>
      <SiteFooter />
    </div>
  );
}
