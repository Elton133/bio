import type { Metadata } from "next";
export const metadata: Metadata = { title: "Systems Lab", description: "Interactive simulations of the problems behind my work: real-time dispatch and caching." };
export default function Layout({ children }: { children: React.ReactNode }) { return children; }
