"use client"

import React from "react";
import Link from "next/link";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { LogOut, User, Menu, X, LayoutDashboard } from "lucide-react";
import { useState } from "react";
import { handleSignOut } from "@/actions/authActions";
import { usePathname } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import toast from "react-hot-toast";
import { useSession } from "next-auth/react";


export default function Navbar() {

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);


  const toggleMobileMenu = () => {
    setMobileMenuOpen(!mobileMenuOpen);
  };

  const pathName = usePathname();
  const { state } = useAuth();
  const { isAuthenticated, loading } = state;
  const { data: session } = useSession();
  const userRole = session?.user?.role || null;


  const handleLogOut = async () => {
    await handleSignOut();
    window.location.href = "/";
    toast.success("Logout Sucessfully", { position: "bottom-right" })
  }


  const NavbarRoutes = [
    { name: "Home", path: "/" },
    { name: "Jobs", path: "/jobs" },
    { name: "About", path: "/about" },
    { name: "Features", path: "/features" },
    { name: "Faqs", path: "/faqs" },
  ]


  if (pathName.startsWith("/dashboard") || pathName.startsWith("/auth") || pathName.startsWith("/interview")) {
    return null;
  } else {
    return (
      <nav className="fixed top-0 w-full z-50 border-b border-gray-200 bg-white/80 backdrop-blur-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <div className="flex-shrink-0">
              <Link href="/" className="flex items-center">
                {/* <img
                src="/placeholder.svg"
                alt="Logo"
                className="h-8 w-8"
              /> */}
                <span className="ml-2 text-xl font-bold text-gray-900">GetRemotely</span>
              </Link>
            </div>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center space-x-8">
              {NavbarRoutes.map((link) => (
                <Link
                  key={link.name}
                  href={link.path}
                  className={`relative px-3 py-2 text-sm font-medium transition-colors duration-200
                  ${pathName === link.path
                      ? "text-blue-600"
                      : "text-gray-600 hover:text-gray-900"
                    }
                  after:content-[''] after:absolute after:w-full after:scale-x-0 
                  after:h-0.5 after:bottom-0 after:left-0 after:bg-blue-600 
                  after:origin-bottom-right after:transition-transform after:duration-300 
                  hover:after:scale-x-100 hover:after:origin-bottom-left`}
                >
                  {link.name}
                </Link>
              ))}
            </div>

            {/* Mobile menu button */}
            <div className="md:hidden flex items-center">
              <button
                type="button"
                className="inline-flex items-center justify-center p-2 rounded-md text-gray-700 hover:text-gray-900 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-blue-500"
                aria-expanded="false"
                onClick={toggleMobileMenu}
              >
                <span className="sr-only">Open main menu</span>
                {mobileMenuOpen ? (
                  <X className="block h-6 w-6" aria-hidden="true" />
                ) : (
                  <Menu className="block h-6 w-6" aria-hidden="true" />
                )}
              </button>
            </div>

            {/* Auth Buttons or Profile */}

            <div className="hidden md:flex items-center space-x-4">

              {loading ? <div className="flex items-center space-x-3 animate-pulse">
                <div className="w-10 h-10 rounded-full bg-gray-300 dark:bg-gray-600" />
              </div>
                : !isAuthenticated ? (
                  <>
                    <Button variant="ghost" className="text-gray-600 hover:text-gray-900" asChild>
                      <Link href="/auth/login">Login</Link>
                    </Button>
                    <Button className="bg-blue-600 hover:bg-blue-700 text-white" asChild>
                      <Link href="/auth/signup">Sign Up</Link>
                    </Button>
                  </>
                ) : (
                  <DropdownMenu>
                    <DropdownMenuTrigger className="focus:outline-none">
                      <Avatar className="h-8 w-8 transition-transform hover:scale-105">
                        <AvatarImage src="https://github.com/shadcn.png" alt="User" />
                        {/* <AvatarFallback>{user?.name?.charAt(0)}</AvatarFallback> */}
                      </Avatar>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-56">
                      {userRole === "ADMIN" || userRole === "ORGANIZATION_OWNER" ? <DropdownMenuItem asChild>
                        <Link href="/dashboard">
                          <LayoutDashboard className="mr-2 h-4 w-4" />
                          <span>Dashboard</span>
                        </Link>
                      </DropdownMenuItem> : <>
                        <DropdownMenuItem asChild>
                          <Link href="/profile">
                            <User className="mr-2 h-4 w-4" />
                            Profile
                          </Link>
                        </DropdownMenuItem>

                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={handleLogOut} className="text-red-600">
                          <LogOut className="mr-2 h-4 w-4" />
                          Logout
                        </DropdownMenuItem>
                      </>}
                    </DropdownMenuContent>
                  </DropdownMenu>
                )}



            </div>
          </div>
        </div>

        {/* Mobile menu, show/hide based on menu state */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-white border-b border-gray-200 shadow-lg">
            <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
              {NavbarRoutes.map((link) => (
                <Link
                  key={link.name}
                  href={link.path}
                  className={`block px-3 py-2 rounded-md text-base font-medium ${pathName === link.path
                    ? "bg-blue-50 text-blue-600"
                    : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                    }`}
                  onClick={toggleMobileMenu}
                >
                  {link.name}
                </Link>
              ))}

              {loading ? <div className="flex items-center space-x-3 animate-pulse px-3">
                <div className="w-10 h-10 rounded-full bg-gray-300 dark:bg-gray-600" />
              </div> : isAuthenticated ? (
                <DropdownMenu >
                  <DropdownMenuTrigger className="focus:outline-none px-3 py-2">
                    <Avatar className="h-10 w-10 transition-transform hover:scale-105">
                      <AvatarImage src="https://github.com/shadcn.png" alt="User" />
                    </Avatar>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56 mx-3">
                    {userRole === "ADMIN" || userRole === "ORGANIZATION_OWNER" ? <DropdownMenuItem asChild>
                      <Link href="/dashboard" onClick={toggleMobileMenu}>
                        <LayoutDashboard className="mr-2 h-4 w-4" />
                        <span>Dashboard</span>
                      </Link>
                    </DropdownMenuItem> : <>
                      <DropdownMenuItem asChild>
                        <Link href="/profile" onClick={toggleMobileMenu}>
                          <User className="mr-2 h-4 w-4" />
                          Profile
                        </Link>
                      </DropdownMenuItem>

                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={() => {
                        handleLogOut()
                        toggleMobileMenu()
                      }} className="text-red-600">
                        <LogOut className="mr-2 h-4 w-4" />
                        Logout
                      </DropdownMenuItem>
                    </>}
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <div className="pt-4 pb-3 border-t border-gray-200">
                  <div className="flex items-center px-5 space-x-3">
                    <Link
                      href="/login"
                      className="block w-full px-4 py-2 text-center text-sm font-medium text-gray-700 bg-gray-50 hover:bg-gray-100 rounded-md"
                      onClick={toggleMobileMenu}
                    >
                      Login
                    </Link>
                    <Link
                      href="/login?tab=signup"
                      className="block w-full px-4 py-2 text-center text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-md"
                      onClick={toggleMobileMenu}
                    >
                      Sign Up
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </nav>
    );
  }
};

