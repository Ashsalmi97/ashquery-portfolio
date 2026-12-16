import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Caveat, Inter, JetBrains_Mono } from "next/font/google";
import { Providers } from "@/components/providers/Providers";
import { site } from "@/content/site";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const bricolage = Bricolage_Grotesque({ variable: "--font-bricolage", subsets: ["latin"] });
const jetbrains = JetBrains_Mono({ variable: "--font-jetbrains", subsets: ["latin"], weight: ["400", "500"] });
const caveat = Caveat({ variable: "--font-caveat", subsets: ["latin"], weight: ["500", "600"] });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: `${site.name} · ${site.role}, Kaunas`,
  description: site.description,
  openGraph: { title: `${site.name} · ${site.role}`, description: site.description, type: "website" },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#fbfaf7" };

/**
 * Dev only: some browser extensions stamp attributes such as `bis_skin_checked` onto every element
 * before React hydrates, which floods the dev overlay with hydration-mismatch errors. This strips
 * them as they appear, ahead of hydration. Production builds never include it (and React doesn't
 * report these mismatches in production anyway).
 */
const scrubExtensionAttrs = `(() => {
  const isExt = (n) => n === "bis_skin_checked" || n === "bis_register" || n.startsWith("__processed_");
  const clean = (el) => {
    if (!el.attributes) return;
    for (const a of [...el.attributes]) if (isExt(a.name)) el.removeAttribute(a.name);
  };
  const sweep = (root) => { clean(root); root.querySelectorAll && root.querySelectorAll("*").forEach(clean); };
  const mo = new MutationObserver((list) => {
    for (const m of list) {
      if (m.type === "attributes" && m.attributeName && isExt(m.attributeName)) m.target.removeAttribute(m.attributeName);
      else if (m.type === "childList") m.addedNodes.forEach((n) => n.nodeType === 1 && sweep(n));
    }
  });
  mo.observe(document.documentElement, { attributes: true, childList: true, subtree: true });
  addEventListener("load", () => setTimeout(() => { sweep(document.documentElement); mo.disconnect(); }, 4000));
})();`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" suppressHydrationWarning className={`${inter.variable} ${bricolage.variable} ${jetbrains.variable} ${caveat.variable} antialiased`}>
      {process.env.NODE_ENV === "development" && (
        <head>
          <script dangerouslySetInnerHTML={{ __html: scrubExtensionAttrs }} />
        </head>
      )}
      <body suppressHydrationWarning className="min-h-dvh overflow-x-clip bg-paper text-ink">
        <a href="#main" className="pill fixed left-3 top-3 z-[100] -translate-y-24 px-4 py-2 text-sm focus:translate-y-0">
          Skip to content
        </a>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
