import type { ReactNode } from "react";
import Root, { base, look } from "@/components/root";

export const metadata = base;
export const viewport = look;

export default function Layout({ children }: { children: ReactNode }) {
  return <Root lang="ar">{children}</Root>;
}
