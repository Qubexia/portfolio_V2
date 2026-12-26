import Privacy, { privacy } from "@/components/privacy";

export const metadata = privacy("en");

export default function Page() {
  return <Privacy lang="en" />;
}
