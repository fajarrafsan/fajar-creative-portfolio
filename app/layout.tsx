import type { Metadata, Viewport } from "next";
import { headers } from "next/headers";
import { LocaleProvider } from "@/app/lib/i18n";
import { SkipLink } from "@/app/components/skip-link";
import "./globals.css";

// Geist, Geist Mono, and the Archivo display face are self-hosted from
// `public/fonts` and declared in `app/fonts.css`. next/font/google is not used
// here: under vinext it writes absolute local paths into the generated
// @font-face rules, so none of the faces ever reach the bundle.

const title = "Fajar Rafsan, Full-Stack Developer";
const description =
  "Portofolio Fajar Rafsan, full-stack developer dan lulusan akuntansi di Bandung. Menulis back end dengan Go dan Java, membangun tampilannya dengan React.";

export const viewport: Viewport = {
  themeColor: "#d8ff3e",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export async function generateMetadata(): Promise<Metadata> {
  const requestHeaders = await headers();
  const host =
    requestHeaders.get("x-forwarded-host") ??
    requestHeaders.get("host") ??
    "localhost:3000";
  const protocol =
    requestHeaders.get("x-forwarded-proto") ??
    (host.startsWith("localhost") ? "http" : "https");
  const origin = `${protocol}://${host}`;
  const imageUrl = new URL("/og-v4.jpg", origin).toString();

  return {
    metadataBase: new URL(origin),
    title: {
      default: title,
      template: "%s | Fajar Rafsan",
    },
    description,
    applicationName: "Fajar Rafsan Portfolio",
    authors: [{ name: "Fajar Rafsan", url: "https://github.com/fajarrafsan" }],
    creator: "Fajar Rafsan",
    keywords: [
      "Fajar Rafsan",
      "Full-Stack Developer",
      "Java Developer",
      "Go Developer",
      "Golang",
      "Spring Boot",
      "React",
      "TypeScript",
      "Microservices",
      "REST API",
      "Backend Developer Indonesia",
      "Frontend Developer Bandung",
    ],
    alternates: {
      canonical: "/",
    },
    robots: {
      index: true,
      follow: true,
      googleBot: { index: true, follow: true, "max-image-preview": "large" },
    },
    icons: {
      icon: [
        { url: "/favicon.svg?v=4", type: "image/svg+xml" },
        { url: "/favicon-48.png?v=4", sizes: "48x48", type: "image/png" },
        { url: "/favicon-32.png?v=4", sizes: "32x32", type: "image/png" },
        { url: "/favicon-16.png?v=4", sizes: "16x16", type: "image/png" },
      ],
      shortcut: "/favicon.ico?v=4",
      apple: [{ url: "/apple-touch-icon.png?v=4", sizes: "180x180", type: "image/png" }],
    },
    openGraph: {
      title,
      description,
      type: "profile",
      siteName: "Fajar Rafsan",
      locale: "id_ID",
      url: origin,
      images: [{ url: imageUrl, width: 1200, height: 630, alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [imageUrl],
    },
  };
}

const personSchema = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Fajar Rafsan",
  jobTitle: "Full-Stack Developer",
  description,
  address: {
    "@type": "PostalAddress",
    addressLocality: "Bandung",
    addressCountry: "ID",
  },
  alumniOf: {
    "@type": "CollegeOrUniversity",
    name: "Universitas Nasional PASIM",
  },
  knowsAbout: [
    "Java",
    "Spring Boot",
    "Microservices",
    "REST API",
    "PostgreSQL",
    "Redis",
    "RabbitMQ",
    "Docker",
    "React",
    "TypeScript",
  ],
  sameAs: [
    "https://github.com/fajarrafsan",
    "https://www.linkedin.com/in/fajar-rafsan-80822b394/",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" suppressHydrationWarning>
      <head>
        <link rel="preload" href="/fonts/geist-latin.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" href="/fonts/archivo-latin.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
      </head>
      <body className="antialiased">
        <LocaleProvider>
          <SkipLink />
          {children}
        </LocaleProvider>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personSchema) }}
        />
      </body>
    </html>
  );
}
