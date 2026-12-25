import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Site from "@/components/site";
import { getSite } from "@/lib/content";
import { page } from "@/lib/seo";
import { plain } from "@/lib/site/overlay";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return (await getSite()).cases.map((c) => ({ slug: c.s }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = (await getSite()).cases.find((c) => c.s === slug);
  if (!project) return { title: "Missing page" };
  return page("/work/" + slug, [`${plain(project.n)}, a BLACKCODE project`, `${plain(project.ar.n)}، من مشاريع BLACKCODE`], [plain(project.d), plain(project.ar.d)]);
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  const data = await getSite();
  if (!data.cases.some((c) => c.s === slug)) notFound();
  return <Site data={data} view={{ k: "case", s: slug }} />;
}
