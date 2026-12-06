import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CasePage from "@/components/case-page";
import { BC, getProject } from "@/lib/content";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return BC.projects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) return { title: "Missing page" };
  return { title: project.title, description: project.desc };
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  if (!getProject(slug)) notFound();
  return <CasePage slug={slug} />;
}
