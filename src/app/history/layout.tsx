import type { Metadata } from "next";

// Personal page (data lives in the visitor's browser): keep it out of search results.
export const metadata: Metadata = { robots: { index: false, follow: true } };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
