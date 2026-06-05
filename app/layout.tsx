import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { ThemeProvider } from "next-themes";
import { Toaster } from "sonner";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "DriveMarket — Buy, Sell & Rent Cars",
    template: "%s | DriveMarket",
  },
  description:
    "The premium marketplace for buying, selling, and renting vehicles. Thousands of listings from trusted dealers and private sellers.",
  keywords: [
    "car marketplace", "buy cars", "sell cars", "rent cars", "used cars",
    "new cars", "auto dealer", "vehicle listings",
  ],
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_APP_URL || "https://drivemarket.com"
  ),
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/",
    siteName: "DriveMarket",
    title: "DriveMarket — Buy, Sell & Rent Cars",
    description:
      "The premium marketplace for buying, selling, and renting vehicles.",
    images: [{ url: "/og-image.png", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "DriveMarket — Buy, Sell & Rent Cars",
    description:
      "The premium marketplace for buying, selling, and renting vehicles.",
    images: ["/og-image.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true },
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} font-sans`}>
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem
          disableTransitionOnChange
        >
          {children}
          <Toaster
            position="top-right"
            richColors
            closeButton
            toastOptions={{ duration: 4000 }}
          />
        </ThemeProvider>
      </body>
    </html>
  );
}
