import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CasePage from "@/components/case-page";
import { getContent } from "@/lib/api";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return (await getContent()).projects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = (await getContent()).projects.find((p) => p.slug === slug);
  if (!project) return { title: "Missing page" };
  return { title: project.title, description: project.desc };
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  const content = await getContent();
  if (!content.projects.some((p) => p.slug === slug)) notFound();
  return <CasePage slug={slug} content={content} />;
}
