import { headers } from "next/headers";
import DashboardShell from "./DashboardShell";

export default async function DashboardLayout({ children }) {
  const headersList = await headers();
  const userRole = headersList.get("x-user-role")?.toUpperCase();

  return (
    <DashboardShell userRole={userRole}>
      {children}
    </DashboardShell>
  );
}
