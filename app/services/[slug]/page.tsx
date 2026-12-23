import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Site from "@/components/site";
import { getSite } from "@/lib/content";
import services from "@/lib/site/data/services.json";
import { plain } from "@/lib/site/overlay";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return services.map((service) => ({ slug: service.s }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const service = (await getSite()).services.find((s) => s.s === slug);
  if (!service) return { title: "Missing page" };
  return { title: `${plain(service.n[0])}, BLACKCODE`, description: plain(service.d[0]) };
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  const data = await getSite();
  if (data.o.hide?.["s." + slug] || !data.services.some((s) => s.s === slug)) notFound();
  return <Site data={data} view={{ k: "serv", s: slug }} />;
}
