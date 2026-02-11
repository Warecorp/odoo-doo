import type { Metadata } from "next";
import "./globals.css";
import MainLayout from "./main-layout";

export const metadata: Metadata = {
  title: "Odoo Doo - Data Browser",
  description: "Visually rich Odoo data browser with AI capabilities",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <MainLayout>{children}</MainLayout>
      </body>
    </html>
  );
}
