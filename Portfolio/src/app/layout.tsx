import type { Metadata, Viewport } from "next";
import { GeistMono } from "geist/font/mono";
import { GeistSans } from "geist/font/sans";
import { personal } from "@/data/personal";
import { getContent } from "@/lib/server/content";
import "./globals.css";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: personal.siteTitle,
  description: personal.siteDescription,
  applicationName: `${personal.name} Portfolio`,
  authors: [{ name: personal.name }],
  keywords: [
    "Amit Naganuri",
    "software developer",
    "CSE student",
    "full-stack developer",
    "portfolio",
    "React",
    "Next.js",
    "Python",
  ],
  openGraph: {
    type: "website",
    url: "/",
    siteName: `${personal.name} Portfolio`,
    title: personal.siteTitle,
    description: personal.siteDescription,
  },
  twitter: { card: "summary", title: personal.siteTitle, description: personal.siteDescription },
};

export const viewport: Viewport = {
  themeColor: "#08090D",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { settings, education } = await getContent();
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: personal.name,
    jobTitle: personal.shortTitle,
    url: siteUrl,
    sameAs: [settings.github, settings.linkedin, settings.leetcode].filter(Boolean),
    alumniOf: education.map((e) => ({ "@type": "EducationalOrganization", name: e.institution })),
  };

  return (
    <html lang="en" className={`${GeistSans.variable} ${GeistMono.variable}`}>
      <body className="bg-bg font-sans text-white antialiased">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded-lg focus:bg-accent focus:px-4 focus:py-2 focus:text-white"
        >
          Skip to content
        </a>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        {children}
      </body>
    </html>
  );
}
