import HomePage from "@/components/home-page";
import { getContent } from "@/lib/api";

export default async function Page() {
  return <HomePage content={await getContent()} />;
}
