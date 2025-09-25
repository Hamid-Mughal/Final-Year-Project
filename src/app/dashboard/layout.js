import DashboardLayout from "@/components/dashboard/DashboardLayout";

export default function Layout({ children }) {
  return (
    <section>
      {/* Place children where you want to render a page or nested layout */}
      <DashboardLayout>{children}</DashboardLayout>
    </section>
  )
}
