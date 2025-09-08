import { ThemeProvider } from "@/providers/theme-provider";
import "@/styles/globals.css";

import { BillingProvider } from "@/providers/billing-provider";
import { DownloadQueueProvider } from "@/providers/download-queue-provider";
import { PostHogProvider } from "@/providers/posthog-provider";
import { PostHogIdentify } from "@/providers/posthog-identify";
import { GeistSans } from "geist/font/sans";
import { type Metadata } from "next";
import { SessionProvider } from "next-auth/react";

export const metadata: Metadata = {
  title: "Pledgy",
  description: "Your content, their rewards, one place, protected.",
  icons: [{ rel: "icon", url: "/favicon.png" }],
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${GeistSans.variable}`}>
      <body>
        <PostHogProvider>
          <ThemeProvider
            attribute="class"
            defaultTheme="system"
            themes={["light", "dark", "clean-slate", "clean-slate-light", "caffeine-light", "caffeine", "solar-dusk", "solar-dusk-light"]}
            enableSystem
            disableTransitionOnChange
          >
            <SessionProvider>
              <PostHogIdentify />
              <BillingProvider>
                <DownloadQueueProvider>{children}</DownloadQueueProvider>
              </BillingProvider>
            </SessionProvider>
          </ThemeProvider>
        </PostHogProvider>
      </body>
    </html>
  );
}
