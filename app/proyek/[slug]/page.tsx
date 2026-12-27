import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/app/components/site-header";
import { projects } from "@/app/content";
import { cases, findCase } from "@/app/lib/cases";
import { CasePage } from "@/app/sections/case-page";
import { CvPreview } from "@/app/sections/cv-preview";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return cases.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const story = findCase((await params).slug);
  const project = projects.find((item) => item.variant === story?.variant);
  if (!story || !project) return {};
  const title = `${project.title}, ${project.type.id}`;
  const path = `/proyek/${story.slug}`;
  return {
    title,
    description: story.summary.id,
    alternates: { canonical: path },
    // A page's own object replaces the layout's, so every field is repeated.
    openGraph: { title, description: story.summary.id, type: "article", siteName: "Fajar Rafsan", locale: "id_ID", url: path, images: ["/og-v4.jpg"] },
    twitter: { card: "summary_large_image", title, description: story.summary.id, images: ["/og-v4.jpg"] },
  };
}

export default async function Page({ params }: Props) {
  const story = findCase((await params).slug);
  if (!story) notFound();
  return (
    <>
      <SiteHeader home={false} />
      <CasePage slug={story.slug} />
      <CvPreview />
    </>
  );
}
