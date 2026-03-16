import { Geist, Geist_Mono } from "next/font/google";
import AuthProvider from "@/components/AuthProvider";
import EditModeProvider from "@/components/EditModeProvider";
import Sidebar from "@/components/Sidebar";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "Financy Dashboard",
  description: "A modern financial dashboard with draggable components",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased flex`}>
        <AuthProvider>
          <EditModeProvider>
            <Sidebar />
            <main className="flex-1 lg:ml-64 flex flex-col">{children}</main>
          </EditModeProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
