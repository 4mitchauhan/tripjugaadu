import type { Metadata, Viewport } from "next";
import { Bebas_Neue, Inter } from "next/font/google";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import PageEffects from "@/components/PageEffects";
import OfflineExpeditionBanner from "@/components/OfflineExpeditionBanner";
import { LocaleProvider } from "@/context/LocaleContext";
import { TripProvider } from "@/context/TripContext";
import { TripCartProvider } from "@/context/TripCartContext";
import { AuthProvider } from "@/context/AuthContext";
import { AccountDataProvider } from "@/context/AccountDataContext";
import { TripBuilderDrawer } from "@/components/trip-cart/TripBuilderDrawer";
import { TripCartToast } from "@/components/trip-cart/TripCartToast";
import "./globals.css";

const bebasNeue = Bebas_Neue({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-bebas",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
  weight: ["300", "400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: "TripJugaadu — Travel Smarter. Explore Deeper.",
  description: "Discover India's most incredible destinations, adventures, and experiences.",
  manifest: "/manifest.webmanifest",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
  themeColor: "#010611",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${bebasNeue.variable} ${inter.variable} h-full antialiased scroll-smooth`}
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Caveat:wght@600;700&family=Kaushan+Script&family=Inter:wght@300;400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
        <link rel="preconnect" href="https://images.unsplash.com" />
        <link rel="dns-prefetch" href="https://images.unsplash.com" />
        <link rel="preload" as="image" href="/frames/frame_001.jpg" fetchPriority="high" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <meta name="theme-color" content="#010611" />
      </head>
      <body className={`${bebasNeue.variable} ${inter.variable} min-h-full flex flex-col relative bg-[#010611] text-[#F4F7FA]`} suppressHydrationWarning>
        <LocaleProvider>
          <TripProvider>
            <TripCartProvider>
              <AuthProvider>
                <AccountDataProvider>
                  <Navigation />
                  <main className="flex-1 flex flex-col">
                    {children}
                  </main>
                  <Footer />
                  <OfflineExpeditionBanner />
                  <PageEffects />
                  <TripBuilderDrawer />
                  <TripCartToast />
                </AccountDataProvider>
              </AuthProvider>
            </TripCartProvider>
          </TripProvider>
        </LocaleProvider>
      </body>
    </html>
  );
}
