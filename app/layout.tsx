import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";
import { PlayerProvider } from "@/components/PlayerContext";
import PlayerBar from "@/components/PlayerBar";
import UserSearch from "@/components/UserSearch";

export const metadata: Metadata = {
  title: "Whyd Radio — play Openwhyd",
  description:
    "A listening room for Openwhyd: hot tracks by genre, anyone's posts and playlists, continuous playback and exports.",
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
