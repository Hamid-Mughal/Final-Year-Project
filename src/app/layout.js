
import "./globals.css";

import { SessionProvider } from "next-auth/react"
import Navbar from "@/components/navbar";
import Footer from "@/components/Footer";
import ScrollToTop from "@/components/ScrollToTop";
import { Toaster } from "react-hot-toast";
import { AuthProvider } from "@/contexts/AuthContext";


export const metadata = {
  title: "Get Remotely",
  description: "Remote Jobs Platform",
};



export default function RootLayout({ children }) {



  return (
    <html suppressHydrationWarning >
      <body suppressHydrationWarning>
        <SessionProvider>
          <AuthProvider>
            <Navbar />
            {children}
            <Footer />
            <ScrollToTop />
          </AuthProvider>
        </SessionProvider>
        <Toaster />
      </body>
    </html>
  );
}
