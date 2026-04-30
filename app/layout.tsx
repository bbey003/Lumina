import type { Metadata } from "next";
import "./globals.css";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { ToastProvider } from "@/components/ui/Toast";
import { CookieConsent } from "@/components/CookieConsent";
import { ScrollReveal } from "@/components/ScrollReveal";
import { AuthProvider } from "@/components/auth/AuthProvider";
import { env } from "@/lib/env";

export const metadata: Metadata = {
  metadataBase: new URL(env.NEXT_PUBLIC_APP_URL),
  title: {
    default: "Lumina Labs",
    template: "%s · Lumina Labs",
  },
  description:
    "Lumina is an AI-powered platform that helps creators, founders, and freelancers turn ideas into polished digital products, brands, and experiences.",
  keywords: ["AI", "SaaS", "design tools", "founders", "creators", "freelancers", "product builder"],
  authors: [{ name: "Lumina Labs" }],
  openGraph: {
    title: "Lumina Labs — Get Started",
    description:
      "Lumina is an AI-powered platform that helps creators, founders, and freelancers turn ideas into polished digital products, brands, and experiences.",
    url: env.NEXT_PUBLIC_APP_URL,
    siteName: "Lumina Labs",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Lumina Labs",
    description: "AI-powered platform for shipping polished digital products.",
  },
  robots: { index: true, follow: true },
  icons: { icon: "/favicon.svg" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "Lumina",
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web",
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    description:
      "AI-powered platform that helps creators, founders, and freelancers turn ideas into polished digital products.",
  };

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className="min-h-screen flex flex-col">
        <ToastProvider>
          <AuthProvider>
            <ScrollReveal />
            <a
              href="#main"
              className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:btn-primary"
            >
              Skip to content
            </a>
            <Navbar />
            <main id="main" className="flex-1 flex flex-col">
              {children}
            </main>
            <Footer />
            <CookieConsent />
          </AuthProvider>
        </ToastProvider>
      </body>
    </html>
  );
}
