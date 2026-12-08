import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SocialHub Studio",
  description: "Social-Media-Beiträge sicher planen und verwalten.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="de"><body>{children}</body></html>;
}
