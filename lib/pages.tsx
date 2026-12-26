/* Every page of the site, once. The files in app/(en) and app/(ar) say which language and address each one has. */
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Site from "@/components/site";
import { getSite } from "./content";
import { ld } from "./ld";
import { AGENCY, page } from "./seo";
import services from "./site/data/services.json";
import type { Lang } from "./site/lang";
import { plain } from "./site/overlay";
import { caseTitle, homeTitle, projectsTitle, serviceTitle } from "./site/titles";
import type { Pair, SiteData, View } from "./site/types";

type Props = { params: Promise<{ slug: string }> };

const about = (d: SiteData): Pair => [d.o.seo?.desc?.[0] || AGENCY[0], d.o.seo?.desc?.[1] || AGENCY[1]];

async function Screen({ view, lang }: { view: View; lang: Lang }) {
  const data = await getSite();
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld(data, view, lang, about(data)) }} />
      <Site data={data} view={view} lang={lang} />
    </>
  );
}

export const home = (lang: Lang) => ({
  async meta(): Promise<Metadata> {
    const data = await getSite();
    return page(lang, "/", homeTitle(data), about(data));
  },
  Page: () => <Screen lang={lang} view={{ k: "home" }} />,
});

export const projects = (lang: Lang) => ({
  meta: page(lang, "/projects", projectsTitle, [
    "Websites, mobile apps, stores and business systems BLACKCODE has delivered since 2023, with what each one does and how long it took.",
    "مواقع وتطبيقات ومتاجر وأنظمة شركات سلّمتها BLACKCODE منذ 2023، وماذا يفعل كل مشروع وكم أخذ من الوقت.",
  ]),
  Page: () => <Screen lang={lang} view={{ k: "proj" }} />,
});

export const service = (lang: Lang) => ({
  params: () => services.map((s) => ({ slug: s.s })),
  async meta({ params }: Props): Promise<Metadata> {
    const { slug } = await params, s = (await getSite()).services.find((x) => x.s === slug);
    return s ? page(lang, "/services/" + slug, serviceTitle(s), [plain(`${s.h[0]} ${s.d[0]}`), plain(`${s.h[1]} ${s.d[1]}`)]) : { title: "Missing page" };
  },
  async Page({ params }: Props) {
    const { slug } = await params, data = await getSite();
    if (data.o.hide?.["s." + slug] || !data.services.some((s) => s.s === slug)) notFound();
    return <Screen lang={lang} view={{ k: "serv", s: slug }} />;
  },
});

export const work = (lang: Lang) => ({
  params: async () => (await getSite()).cases.map((c) => ({ slug: c.s })),
  async meta({ params }: Props): Promise<Metadata> {
    const { slug } = await params, c = (await getSite()).cases.find((x) => x.s === slug);
    return c ? page(lang, "/work/" + slug, caseTitle(c), [plain(c.d), plain(c.ar.d)]) : { title: "Missing page" };
  },
  async Page({ params }: Props) {
    const { slug } = await params;
    if (!(await getSite()).cases.some((c) => c.s === slug)) notFound();
    return <Screen lang={lang} view={{ k: "case", s: slug }} />;
  },
});
