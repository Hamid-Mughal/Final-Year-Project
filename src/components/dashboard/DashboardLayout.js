"use client"

import { useState, useEffect } from "react";
// import { Outlet } from "react-router-dom";
import { DashboardSidebar } from "./DashboardSidebar";
import { DashboardHeader } from "./DashboardHeader";
import ScrollToTop from "../ScrollToTop";

const DashboardLayout = ({children}) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isMobileView, setIsMobileView] = useState(false);

  // Handle responsive sidebar
  useEffect(() => {
    const handleResize = () => {
      setIsMobileView(window.innerWidth < 1024);
      if (window.innerWidth < 1024) {
        setIsSidebarOpen(false);
      } else {
        setIsSidebarOpen(true);
      }
    };

    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return (
    <div className="h-full bg-gray-50 dark:bg-gray-900">
      <DashboardHeader 
        isSidebarOpen={isSidebarOpen} 
        toggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)} 
      />
      
      <div className="flex h-[calc(100vh-64px)]">
        <DashboardSidebar 
          isOpen={isSidebarOpen} 
          isMobileView={isMobileView}
          closeSidebar={() => isMobileView && setIsSidebarOpen(false)} 
        />
        
        <main className={`flex-1 overflow-y-auto p-4 transition-all duration-300 ${
          isSidebarOpen ? 'lg:ml-64' : 'ml-0'
        }`}>
          <div className="container mx-auto pb-12">
            {/* <Outlet /> */}
            {children}
          </div>
        </main>
      </div>
      
      <ScrollToTop />
    </div>
  );
};

export default DashboardLayout;
