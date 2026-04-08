import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CPM Calculator — Free Online CPM, CPC & CTR Calculator | AdMetrics",
  description:
    "Free CPM, CPC, and CTR calculator for digital marketers. Calculate ad costs instantly with industry benchmarks, budget scenarios, and optimization tips. No signup required.",
  keywords:
    "cpm calculator, cpc calculator, ctr calculator, cost per mille, cost per click, click through rate, ad cost calculator, advertising calculator, digital marketing calculator",
  openGraph: {
    title: "CPM Calculator — Free Online CPM, CPC & CTR Calculator",
    description:
      "Calculate CPM, CPC, and CTR instantly. Free, no signup. Industry benchmarks included.",
    type: "website",
  },
  alternates: {
    canonical: "https://yoursite.com/",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600;9..40,700&family=JetBrains+Mono:wght@400;500;600&display=swap"
          rel="stylesheet"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebApplication",
              name: "AdMetrics Calculator",
              url: "https://yoursite.com/",
              description:
                "Free CPM, CPC, and CTR calculator for digital marketers.",
              applicationCategory: "BusinessApplication",
              operatingSystem: "Any",
              offers: {
                "@type": "Offer",
                price: "0",
                priceCurrency: "USD",
              },
            }),
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "FAQPage",
              mainEntity: [
                {
                  "@type": "Question",
                  name: "What is a good CPM rate?",
                  acceptedAnswer: {
                    "@type": "Answer",
                    text: "Display ads: $3-$10. Social media: $5-$15. Video: $15-$30+. LinkedIn: $30-$50+.",
                  },
                },
                {
                  "@type": "Question",
                  name: "How do I convert CPM to CPC?",
                  acceptedAnswer: {
                    "@type": "Answer",
                    text: "CPC = CPM / (CTR × 10). Example: CPM $5 with 2% CTR = $0.25 CPC.",
                  },
                },
                {
                  "@type": "Question",
                  name: "What is the difference between CPM and RPM?",
                  acceptedAnswer: {
                    "@type": "Answer",
                    text: "CPM is the advertiser cost per 1,000 impressions. RPM is the publisher revenue per 1,000 page views.",
                  },
                },
                {
                  "@type": "Question",
                  name: "What is a good CTR for digital ads?",
                  acceptedAnswer: {
                    "@type": "Answer",
                    text: "Google Search: 3-5%. Display: 0.5-1%. Facebook: 0.9-1.5%. LinkedIn: 0.4-0.6%.",
                  },
                },
              ],
            }),
          }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
