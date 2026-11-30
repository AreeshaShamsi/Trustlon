import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Trustlon · Seller onboarding",
  description: "Set up your Trustlon seller account.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full">
      <body className="min-h-full">{children}</body>
    </html>
  );
}
