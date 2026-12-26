import type { Metadata } from "next";
import Missing from "@/components/missing";
import Root, { base } from "@/components/root";

export const metadata: Metadata = { ...base, title: "Missing page | BLACKCODE" };

export default function NotFound() {
  return <Root lang="en"><Missing /></Root>;
}
