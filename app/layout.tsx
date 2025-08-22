import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "CarouselXR",
  description: "A 3D carousel experience with WebXR support",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="manifest" href="/manifest.json" />
        <meta name="theme-color" content="#000000" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content="CarouselXR" />
        <meta
          name="description"
          content="A 3D carousel experience with WebXR support"
        />
        <meta name="format-detection" content="telephone=no" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="msapplication-config" content="/icons/browserconfig.xml" />
        <meta name="msapplication-TileColor" content="#000000" />
        <meta name="msapplication-tap-highlight" content="no" />
        <meta
          name="viewport"
          content="minimum-scale=1, initial-scale=1, width=device-width, shrink-to-fit=no, user-scalable=no, viewport-fit=cover"
        />

        <link rel="apple-touch-icon" href="/icons/icon-152x152.png" />
        <link
          rel="apple-touch-icon"
          sizes="152x152"
          href="/icons/icon-152x152.png"
        />
        <link
          rel="apple-touch-icon"
          sizes="180x180"
          href="/icons/icon-192x192.png"
        />

        <link
          rel="mask-icon"
          href="/icons/safari-pinned-tab.svg"
          color="#000000"
        />
        <link rel="shortcut icon" href="/favicon.ico" />

        <meta name="twitter:card" content="summary" />
        <meta name="twitter:url" content="https://yoursite.com" />
        <meta name="twitter:title" content="CarouselXR" />
        <meta
          name="twitter:description"
          content="A 3D carousel experience with WebXR support"
        />
        <meta
          name="twitter:image"
          content="https://yoursite.com/icons/icon-192x192.png"
        />
        <meta name="twitter:creator" content="@YourHandle" />
        <meta property="og:type" content="website" />
        <meta property="og:title" content="CarouselXR" />
        <meta
          property="og:description"
          content="A 3D carousel experience with WebXR support"
        />
        <meta property="og:site_name" content="CarouselXR" />
        <meta property="og:url" content="https://yoursite.com" />
        <meta
          property="og:image"
          content="https://yoursite.com/icons/icon-512x512.png"
        />

        {/* Script to handle browser extension messaging errors and missing resources */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              // Suppress runtime.lastError messages from browser extensions
              if (typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.lastError) {
                // Override console.error to filter out runtime.lastError messages
                const originalConsoleError = console.error;
                console.error = function(...args) {
                  const message = args[0];
                  if (typeof message === 'string' && message.includes('runtime.lastError')) {
                    return; // Suppress this specific error
                  }
                  originalConsoleError.apply(console, args);
                };
              }
              
              // Handle missing resource errors in development
              if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
                const originalFetch = window.fetch;
                window.fetch = function(...args) {
                  return originalFetch.apply(this, args).catch(error => {
                    // Suppress 404 errors for missing JS files in development
                    if (error.message.includes('404') && (args[0].includes('.js') || args[0].includes('page.js') || args[0].includes('main-app.js'))) {
                      console.warn('Suppressed 404 error for missing resource:', args[0]);
                      return new Response('', { status: 200 });
                    }
                    throw error;
                  });
                };
              }
            `,
          }}
        />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
