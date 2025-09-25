"use client"

import { useState } from "react";
import Link from "next/link";
import { Bell, Menu, User, LogOut, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { toast } from "react-hot-toast";
import { Input } from "@/components/ui/input";
import { handleSignOut } from "@/actions/authActions";
import { useSession } from "next-auth/react";



export const DashboardHeader = ({ isSidebarOpen, toggleSidebar }) => {
  const [notifications] = useState(3);
  const { data: session } = useSession();
  const userRole = session?.user?.role || null;

  const handleLogout = async () => {
    await handleSignOut();
    window.location.href = "/";
    toast.success("Logout Sucessfully", { position: "bottom-right" })

  };

  return (
    <header className="h-16 border-b bg-white dark:bg-gray-800 flex items-center justify-between px-4 lg:px-6">
      <div className="flex items-center">
        <Button
          variant="ghost"
          size="icon"
          className="mr-2 lg:mr-4"
          onClick={toggleSidebar}
          aria-label="Toggle sidebar"
        >
          <Menu />
        </Button>
        <Link href="/dashboard" className="flex items-center">
          {/* <img src="/placeholder.svg" alt="Logo" className="h-8 w-8" /> */}
          <span className="ml-2 text-xl font-bold hidden md:inline-block">
            GetRemotely
          </span>
        </Link>
      </div>

      {/* <div className="flex-1 mx-4 lg:mx-12 max-w-md hidden md:block">
        <div className="relative">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-400" />
          <Input
            type="search"
            placeholder="Search..."
            className="pl-9 bg-gray-50 dark:bg-gray-700 border-gray-200"
          />
        </div>
      </div> */}

      <div className="flex items-center gap-2 ">
        {/* <Button
          variant="ghost"
          size="icon"
          className="relative"
          aria-label="Notifications"
        >
          <Bell className="h-5 w-5" />
          {notifications > 0 && (
            <span className="absolute top-0 right-0 h-4 w-4 rounded-full bg-red-500 text-xs flex items-center justify-center text-white">
              {notifications}
            </span>
          )}
        </Button> */}

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="rounded-full">
              <Avatar className="h-8 w-8">
                <AvatarImage src="https://github.com/shadcn.png" />
                <AvatarFallback>JD</AvatarFallback>
              </Avatar>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <div className="flex items-center justify-start gap-2 p-2">
              <div className="flex flex-col space-y-0.5">
                <p className="text-sm font-medium">{session?.user?.name}</p>
                <p className="text-xs text-gray-500">{session?.user?.email}</p>
              </div>
            </div>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link href={userRole === "ADMIN" ? "/dashboard/admin/profile" : "/dashboard/organizations/profile"} className="cursor-pointer flex w-full">
                <User className="mr-2 h-4 w-4" />
                Profile
              </Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={handleLogout}>
              <LogOut className="mr-2 h-4 w-4" />
              Logout
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
};
