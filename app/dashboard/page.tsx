import { redirect } from "next/navigation"
import { auth } from "@/auth"
import { DashboardContent } from "@/components/dashboard-content"

export default async function DashboardPage() {
  const session = await auth()

  if (!session) {
    redirect("/")
  }

  return <DashboardContent />
}
