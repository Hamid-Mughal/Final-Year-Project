"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  Briefcase,
  ChevronDown,
  ChevronRight,
  PlusCircle,
  FileText,
  Settings,
  User,
} from "lucide-react";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import {  useSession } from "next-auth/react";
import SidebarSkeletonLoader from "./SidebarSkeletonLoader";

export const DashboardSidebar = ({
  isOpen,
  isMobileView,
  closeSidebar,
}) => {
  const pathName = usePathname();
  const { data: session,status } = useSession();


  const userRole = session?.user?.role;

  const [openSections, setOpenSections] = useState({
    organizations: false,
    jobs: false,
    applications: false,
    users : false,
  });

  const toggleSection = (section) => {
    setOpenSections((prev) => ({
      ...prev,
      [section]: !prev[section],
    }));
  };

  const sideBarNavigationRoutes = [
    {
      label: "Organizations",
      href: "/dashboard/organizations",
      openSections: openSections.organizations,
      toggleSection: () => toggleSection("organizations"),
      isActive: "/dashboard/organizations",
      access : ["ADMIN"],
      icon: <Users className="h-5 w-5" />,
      child: [
        {
          href: "/dashboard/organizations",
          label: "All Organizations",
          icon: null,
        },
        {
          href: "/dashboard/organizations/create",
          label: "Create Organization",
          icon: <PlusCircle className="h-4 w-4" />,

        }
      ]
    },
    {
      label: "Jobs",
      href: "/dashboard/jobs",
      openSections: openSections.jobs,
      toggleSection: () => toggleSection("jobs"),
      isActive: "/dashboard/jobs",
      access : ["ADMIN","ORGANIZATION_OWNER"],
      icon: <Briefcase className="h-5 w-5" />,
      child: [
        {
          href: "/dashboard/jobs",
          label: "All Jobs",
          icon: null,
        },
        {
          href: "/dashboard/jobs/create",
          label: "Create Job",
          icon: <PlusCircle className="h-4 w-4" />,

        }
      ]
    },
    {
      label: "Applications", 
      href: "/dashboard/applications",
      openSections: openSections.applications,
      toggleSection: () => toggleSection("applications"),
      isActive: "/dashboard/applications",
      access : ["ADMIN","ORGANIZATION_OWNER"],
      icon: <FileText className="h-5 w-5" />,
      child: [
        {
          href: "/dashboard/applications",
          label: "All Applications",
          icon: null,
        },
        {
          href: "/dashboard/applications/create",
          label: "Create Application",
          icon: <PlusCircle className="h-4 w-4" />,

        }
      ]
    },
    {
      label: "Users", 
      href: "/dashboard/users",
      openSections: openSections.users,
      toggleSection: () => toggleSection("users"),
      isActive: "/dashboard/users",
      access : ["ADMIN"],
      icon: <Users className="h-5 w-5" />,
      child: [
        {
          href: "/dashboard/users",
          label: "All Users",
          icon: null,
        },
        {
          href: "/dashboard/users/create",
          label: "Create User",
          icon: <PlusCircle className="h-4 w-4" />,

        }
      ]
    },

  ]



  const isActive = (path) => pathName === path || pathName.startsWith(`${path}/`);

  const linkBaseClasses = "flex items-center gap-3 rounded-lg px-3 py-2 transition-all";
  const linkActiveClasses = "bg-gray-100 dark:bg-gray-800 text-primary font-medium";
  const linkInactiveClasses = "text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-50 hover:bg-gray-100 dark:hover:bg-gray-800";

  // const subLinkBaseClasses = "flex items-center gap-3 rounded-lg px-3 py-2 pl-9 text-sm transition-all";
  // const subLinkActiveClasses = "bg-gray-100 dark:bg-gray-800 text-primary font-medium";
  // const subLinkInactiveClasses = "text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-50 hover:bg-gray-100 dark:hover:bg-gray-800";

  if (!isOpen) return null;

  return (
    <div
      className={`fixed inset-y-0 left-0 z-20 mt-16 w-64 transform border-r border-gray-200 bg-white pt-2 transition-transform duration-300 ease-in-out dark:border-gray-800 dark:bg-gray-900 ${isOpen ? "translate-x-0" : "-translate-x-full"
        } lg:translate-x-0`}
    >
      {isMobileView && (
        <div className="fixed inset-0 z-10 bg-black/50 lg:hidden" onClick={closeSidebar} />
      )}

      <div className="relative z-20 flex h-full flex-col overflow-y-auto bg-white p-4 dark:bg-gray-900">
        <nav className="space-y-2">
          <SidebarLink href="/dashboard" icon={<LayoutDashboard />} label="Dashboard" pathName={pathName} closeSidebar={closeSidebar} />


          { status === "loading" ? <SidebarSkeletonLoader /> :
          sideBarNavigationRoutes
          .filter((route) => route.access.includes(userRole))
          .map((route, i) => {
            return <Collapsible open={route.openSections} onOpenChange={route.toggleSection} key={i}>
              <CollapsibleTrigger
                className={`${linkBaseClasses} ${isActive(route.isActive) ? linkActiveClasses : linkInactiveClasses
                  } w-full justify-between`}
              >
                <div className="flex items-center gap-3">
                  {route.icon && route.icon}
                  {route.label}
                </div>
                {route.openSections ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
              </CollapsibleTrigger>
              <CollapsibleContent className="mt-1 space-y-1">
                {route.child.map((childRoute, i) => {
                  return <SidebarLink href={childRoute.href} label={childRoute.label} isSub pathName={pathName} closeSidebar={closeSidebar} key={i} icon={childRoute.icon} />

                })}
              </CollapsibleContent>
            </Collapsible>
          })
          }


          {/* <SidebarLink href="/dashboard/settings" icon={<Settings />} label="Settings" pathName={pathName} closeSidebar={closeSidebar} /> */}
        </nav>

        <div className="mt-auto pt-4">
          <div className="rounded-lg bg-gray-50 p-4 dark:bg-gray-800">
            <div className="flex items-center gap-4">
              <Avatar className="h-10 w-10">
                <AvatarImage src="https://github.com/shadcn.png" />
                <AvatarFallback>JD</AvatarFallback>
              </Avatar>
              <div className="space-y-1">
                <p className="text-sm font-medium">{session?.user?.name}</p>
                <p className="text-xs text-gray-500">{userRole === "ADMIN" ? "Admin" : "Organization Owner"}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const SidebarLink = ({ href, label, icon, isSub = false, pathName, closeSidebar }) => {
  const isActive = pathName === href || pathName.startsWith(`${href}/`);
  const baseClass = isSub ? "flex items-center gap-3 rounded-lg px-3 py-2 pl-9 text-sm transition-all" : "flex items-center gap-3 rounded-lg px-3 py-2 transition-all";
  const activeClass = "bg-gray-100 dark:bg-gray-800 text-primary font-medium";
  const inactiveClass = "text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-50 hover:bg-gray-100 dark:hover:bg-gray-800";

  return (
    <Link href={href} onClick={closeSidebar} className={`${baseClass} ${isActive ? activeClass : inactiveClass}`}>
      {icon && icon}
      {label}
    </Link>
  );
};
