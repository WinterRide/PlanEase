import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import "./globals.css";
import { DesktopNavbar, MobileNavbar } from "./Navbar";
import { ThemeProvider } from "@/components/ui/theme-provider";
import { UserProvider } from "@/UserProvider";
import PageTransition from "@/components/PageTransition";
import AuthGuard from "@/components/AuthGuard";

const poppins = Poppins({
  subsets: ["latin"],
  variable: "--font-poppins",
  weight: ["100", "200", "300", "400", "500", "600", "700", "800", "900"],
});

export const metadata: Metadata = {
  title: "PlanEase",
  description: "Plan your day with ease",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={`${poppins.className} antialiased w-full min-h-screen`}>
        <UserProvider>  
          <ThemeProvider attribute="class" defaultTheme="light">
            <AuthGuard>
              <div className="max-sm:hidden fixed top-0 w-full z-50">
                <DesktopNavbar />
              </div>
              <div className="sm:hidden fixed bottom-0 w-full z-50">
                <MobileNavbar />
              </div>
              <PageTransition>
                <div className="flex w-full h-full max-sm:pb-16">
                  {children}
                </div>
              </PageTransition>
            </AuthGuard>
          </ThemeProvider>
        </UserProvider>
      </body>
    </html>
  );
}
