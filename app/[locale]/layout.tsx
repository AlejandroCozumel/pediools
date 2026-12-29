import type { Metadata } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import { NextIntlClientProvider } from "next-intl";
import { getMessages } from "next-intl/server";
import { notFound } from "next/navigation";
import { Toaster } from "@/components/ui/toaster";
import ProvidersQuery from "@/providers/ProviderQuery";
import { routing } from "@/i18n/routing";
import GoogleAnalytics from "@/components/GoogleAnalytics";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

// Always render per request: the calculators default to today's date, which a
// prerendered page would freeze at build time.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: {
    template: "%s | PediMath",
    default: "PediMath - Pediatric Calculator Suite",
  },
  description:
    "Professional pediatric calculation tools for healthcare providers. Growth charts, blood pressure, BMI, bilirubin, dose calculator, and more.",
  icons: {
    icon: [
      { url: "/pedimathLogo.svg", type: "image/svg+xml" },
      { url: "/favicon.ico", type: "image/x-icon" },
    ],
    shortcut: "/pedimathLogo.svg",
  },
};

export default async function RootLayout(
  props: {
    children: React.ReactNode;
    params: Promise<{ locale: string }>;
  }
) {
  const params = await props.params;

  const {
    locale
  } = params;

  const {
    children
  } = props;

  // Validate locale
  if (!routing.locales.includes(locale as any)) {
    notFound();
  }

  // Fetch messages for the current locale
  const messages = await getMessages({ locale });

  return (
    <html lang={locale}>
      <body
        className={`${inter.variable} ${plusJakarta.variable} font-sans antialiased`}
      >
        <GoogleAnalytics />
        <NextIntlClientProvider messages={messages} locale={locale}>
          <ProvidersQuery>{children}</ProvidersQuery>
          <Toaster />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
