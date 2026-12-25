import Site from "@/components/site";
import { getSite } from "@/lib/content";
import { page } from "@/lib/seo";

export const metadata = page("/projects", ["BLACKCODE projects", "مشاريع BLACKCODE"], ["Sites, apps and systems BLACKCODE has delivered since 2023.", "مواقع وتطبيقات وأنظمة سلّمتها BLACKCODE منذ 2023."]);

export default async function Page() {
  return <Site data={await getSite()} view={{ k: "proj" }} />;
}
