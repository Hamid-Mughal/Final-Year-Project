"use client"

import { usePathname } from "next/navigation";
// import { Facebook, Instagram, Linkedin, Twitter } from "lucide-react";
import { Button } from "./ui/button";
import Link from "next/link";

const Footer = () => {

  const pathName = usePathname();

  if (pathName.startsWith("/dashboard") || pathName.startsWith("/auth") || pathName.startsWith("/interview")) {
    return null;
  } else {
    return (
      <footer className="bg-gray-900 text-gray-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {/* Company Info */}
            <div className="space-y-4">
              <h3 className="text-xl font-bold text-white">GetRemotely</h3>
              <p className="text-sm">
                Streamline your interview process and make better hiring decisions with our intelligent platform.
              </p>
            </div>

            {/* Quick Links */}
            <div className="space-y-4">
              <h4 className="text-lg font-semibold text-white">Quick Links</h4>
              <ul className="space-y-2">
                <li><Link href="/" className="hover:text-blue-400 transition-colors">Home</Link></li>
                <li><Link href="/about" className="hover:text-blue-400 transition-colors">About Us</Link></li>
                <li><Link href="/features" className="hover:text-blue-400 transition-colors">Features</Link></li>
                <li><Link href="/faqs" className="hover:text-blue-400 transition-colors">Faqs</Link></li>
              </ul>
            </div>

            {/* Contact Info */}
            <div className="space-y-4">
              <h4 className="text-lg font-semibold text-white">Contact Us</h4>
              <ul className="space-y-2">
                <li>support@getremotely.com</li>
                <li>+92 (303) 5383338</li>
                <li>123 Business Ave, Suite 100</li>
                <li>Faisalabad, Punjab </li>
              </ul>
            </div>

            {/* Newsletter */}
            <div className="space-y-4">
              <h4 className="text-lg font-semibold text-white">Stay Updated</h4>
              <p className="text-sm">Subscribe to our newsletter for the latest updates.</p>
              <div className="flex gap-2">
                <input
                  type="email"
                  placeholder="Enter your email"
                  className="px-4 py-2 rounded-lg bg-gray-800 text-white w-full"
                />
                <Button variant="secondary">Subscribe</Button>
              </div>
            </div>
          </div>

          {/* Social Links & Copyright */}
          <div className="mt-12 pt-8 border-t border-gray-800">
            <div className="flex flex-col md:flex-row justify-between items-center gap-4">
              <p className="text-sm">© 2024 GetRemotely. All rights reserved.</p>
              {/* <div className="flex space-x-6">
                <a href="#" className="hover:text-blue-400 transition-colors">
                  <Facebook size={20} />
                </a>
                <a href="#" className="hover:text-blue-400 transition-colors">
                  <Twitter size={20} />
                </a>
                <a href="#" className="hover:text-blue-400 transition-colors">
                  <Linkedin size={20} />
                </a>
                <a href="#" className="hover:text-blue-400 transition-colors">
                  <Instagram size={20} />
                </a>
              </div> */}
            </div>
          </div>
        </div>
      </footer>
    );
  }


};

export default Footer;