import type { Metadata, Viewport } from "next";
import Link from "next/link";
import "./globals.css";
import { PlayerProvider } from "@/components/PlayerContext";
import PlayerBar from "@/components/PlayerBar";
import UserSearch from "@/components/UserSearch";

export const metadata: Metadata = {
  title: "Whyd Radio — play Openwhyd",
  description:
    "A listening room for Openwhyd: hot tracks, artist search, anyone's posts and playlists, continuous playback and exports.",
  applicationName: "Whyd Radio",
  appleWebApp: { capable: true, title: "Whyd Radio", statusBarStyle: "black-translucent" },
  icons: {
    icon: [
      { url: "/icons/favicon-32.png?v=2", sizes: "32x32", type: "image/png" },
      { url: "/icons/favicon-64.png?v=2", sizes: "64x64", type: "image/png" },
    ],
    apple: [{ url: "/icons/apple-touch-icon.png?v=2", sizes: "180x180" }],
  },
};

export const viewport: Viewport = {
  themeColor: "#121013",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <PlayerProvider>
          <header className="site-header">
            <Link href="/" className="logo">
              <span className="logo-disc" aria-hidden />
              Whyd<span>Radio</span>
            </Link>
            <nav className="site-nav">
              <Link href="/">Hot</Link>
              <Link href="/people">People</Link>
            </nav>
            <UserSearch />
          </header>
          <main className="page">{children}</main>
          <footer className="site-footer">
            Data from the{" "}
            <a href="https://openwhyd.github.io/openwhyd/API" target="_blank" rel="noreferrer">
              Openwhyd Data Export API
            </a>
            . Not affiliated with Openwhyd. Go post your tracks on{" "}
            <a href="https://openwhyd.org" target="_blank" rel="noreferrer">
              openwhyd.org
            </a>
            .
          </footer>
          <PlayerBar />
        </PlayerProvider>
      </body>
    </html>
  );
}
