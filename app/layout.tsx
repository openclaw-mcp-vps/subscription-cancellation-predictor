import type { Metadata } from "next";
import "./globals.css";

const APP_NAME = "Subscription Cancellation Predictor";
const APP_DESCRIPTION =
  "Predict subscriber churn 30-60 days in advance with behavior-driven risk scoring and practical intervention recommendations.";

export const metadata: Metadata = {
  title: {
    default: APP_NAME,
    template: `%s | ${APP_NAME}`
  },
  description: APP_DESCRIPTION,
  applicationName: APP_NAME,
  keywords: [
    "churn prediction",
    "subscription analytics",
    "saas retention",
    "customer success",
    "stripe churn"
  ],
  openGraph: {
    title: APP_NAME,
    description: APP_DESCRIPTION,
    type: "website",
    siteName: APP_NAME
  },
  twitter: {
    card: "summary_large_image",
    title: APP_NAME,
    description: APP_DESCRIPTION
  },
  robots: {
    index: true,
    follow: true
  }
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="bg-[#0d1117] text-slate-100 antialiased">{children}</body>
    </html>
  );
}
