import type { Metadata, Viewport } from "next";
import { IBM_Plex_Sans, JetBrains_Mono, Pixelify_Sans } from "next/font/google";
import "./globals.css";
import { profile } from "@/data/profile";
import { osName, siteDescription, siteTitle, siteUrl } from "@/lib/site";

const pixel = Pixelify_Sans({ subsets: ["latin"], variable: "--ff-pixel", display: "swap" });
const body = IBM_Plex_Sans({
  subsets: ["latin"],
  variable: "--ff-body",
  display: "swap",
  weight: ["400", "500", "600"],
});
const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--ff-mono",
  display: "swap",
  weight: ["400", "600"],
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: siteTitle, template: `%s · ${osName}` },
  description: siteDescription,
  applicationName: osName,
  authors: [{ name: profile.name, url: profile.github.url }],
  creator: profile.name,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "/",
    siteName: `${osName} — ${profile.displayName}`,
    title: siteTitle,
    description: siteDescription,
    images: [
      {
        url: "/og.png",
        width: 1200,
        height: 630,
        alt: `${osName} — Interactive personal desktop portfolio for ${profile.displayName}`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: siteTitle,
    description: siteDescription,
    images: ["/og.png"],
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#1b2838",
  colorScheme: "dark",
};

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: profile.name,
  alternateName: osName,
  jobTitle: profile.role,
  description: profile.summary,
  url: siteUrl,
  sameAs: [profile.github.url],
  affiliation: profile.affiliations.map((a) => ({ "@type": "Organization", name: a.name })),
  knowsAbout: [
    "Electronics and Communication Engineering",
    "Artificial Intelligence",
    "Machine Learning",
    "Embedded Systems",
    "Internet of Things",
    "Robotics",
    "Signal Processing",
    "Computer Vision",
  ],
};

/** Runs before first paint: same-session navigation skips the powered-off overlay without flicker, while an explicit page reload returns to POWERED_OFF. */
const powerFlag = `try{var d=document.documentElement;var skip=/[?&]skipboot/.test(location.search);var nav=performance.getEntriesByType&&performance.getEntriesByType('navigation')[0];var isReload=nav?nav.type==='reload':(performance.navigation&&performance.navigation.type===1);if(skip){d.dataset.power='running'}else if(isReload){sessionStorage.removeItem('adwaithos:power')}else if(sessionStorage.getItem('adwaithos:power')==='running'){d.dataset.power='running'}}catch(e){}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${pixel.variable} ${body.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: powerFlag }} />
      </head>
      <body>
        {children}
        <noscript>
          <style>{`.power-off-screen,.boot-screen{display:none!important}`}</style>
        </noscript>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd).replace(/</g, "\\u003c") }}
        />
      </body>
    </html>
  );
}
