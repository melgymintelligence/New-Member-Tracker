import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { headers } from "next/headers";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export async function generateMetadata(): Promise<Metadata> {
  const requestHeaders = await headers();
  const host = requestHeaders.get("x-forwarded-host") ?? requestHeaders.get("host") ?? "localhost:3000";
  const protocol = requestHeaders.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  const imageUrl = `${protocol}://${host}/og.png`;

  return {
    title: "Urban Muaythai · Team Workspace",
    description: "A simple team workspace for member attendance, outreach, and rollover conversations.",
    icons: { icon: "/urban-muaythai-logo.png", shortcut: "/urban-muaythai-logo.png" },
    openGraph: {
      title: "Urban Muaythai · Team Workspace",
      description: "Every member. Every conversation.",
      images: [{ url: imageUrl, width: 1915, height: 1570, alt: "Urban Muaythai Team Workspace" }],
    },
    twitter: {
      card: "summary_large_image",
      title: "Urban Muaythai · Team Workspace",
      description: "Every member. Every conversation.",
      images: [imageUrl],
    },
  };
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable}`}>{children}</body>
    </html>
  );
}
