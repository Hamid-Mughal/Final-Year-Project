import { Skeleton } from "@/components/ui/skeleton";
import { ChevronDown,ChevronRight } from "lucide-react";

export default function SidebarSkeletonLoader() {
  return (
    <div className="space-y-4 px-4 py-2">
      {[...Array(3)].map((_, index) => (
        <div key={index} className="space-y-2">
          {/* Trigger */}
          <div className="flex justify-between items-center w-full">
            <div className="flex items-center gap-3 w-full">
              <Skeleton className="h-5 w-5 rounded-md" />
              <Skeleton className="h-4 w-40 rounded-md" />
            </div>
          </div>

        </div>
      ))}
    </div>
  );
}
