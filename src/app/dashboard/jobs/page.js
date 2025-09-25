import { Suspense } from "react";
import JobsList from "./AllJobs";
import Loader from "@/components/Loader";

export default function JobsListPage() {
  return (
    <Suspense fallback={<Loader />}>
      <JobsList />
    </Suspense>
  );
}
