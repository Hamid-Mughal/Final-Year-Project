import { Suspense } from "react";
import ApplicationsList from "./AllApplications";
import Loader from "@/components/Loader";

export default function ApplicationsListPage() {
  return (
    <Suspense fallback={<Loader />}>
      <ApplicationsList />
    </Suspense>
  );
}
