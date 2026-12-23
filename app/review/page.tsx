import type { Metadata } from "next";
import ReviewForm from "@/components/review-form";
import "./review.css";

/** Sent by hand to clients we worked with, so it stays out of search. */
export const metadata: Metadata = { title: "Your review of BLACKCODE | رأيك في BLACKCODE", description: "", robots: { index: false } };

export default function Page() {
  return <ReviewForm />;
}
