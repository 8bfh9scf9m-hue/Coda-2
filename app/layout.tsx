import type { Metadata } from "next";
import { APP_NAME, APP_TAGLINE } from "@/lib/config";
import "./globals.css";

export const metadata: Metadata = {
  title: `${APP_NAME} — ${APP_TAGLINE}`,
  description:
    "Log every concert you've been to and see your stats: shows, artists, cities, hours and spend. Build your gig history.",
};

// ---------------------------------------------------------------------------
// GOOGLE ANALYTICS (GA4) PLACEHOLDER
// To switch on tracking: replace G-XXXXXXXXXX, then uncomment the two scripts.
// ---------------------------------------------------------------------------
const GA_ID = "G-XXXXXXXXXX";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        {/*
        <script async src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}></script>
        <script
          dangerouslySetInnerHTML={{
            __html: `window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', '${GA_ID}');`,
          }}
        />
        */}
      </head>
      <body>{children}</body>
    </html>
  );
}
