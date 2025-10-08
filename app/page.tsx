import { redirect } from "next/navigation"
import { auth } from "@/auth"
import { LoginButton } from "@/components/login-button"

export default async function Home() {
  const session = await auth()

  if (session) {
    redirect("/properties")
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50">
      <div className="w-full max-w-md space-y-8 rounded-lg bg-white p-8 shadow-lg">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-900">
            SEO Ranking Tool
          </h1>
          <p className="mt-2 text-gray-600">
            Google Search Consoleのランキングデータを可視化
          </p>
        </div>
        <div className="mt-8">
          <LoginButton />
        </div>
      </div>
    </div>
  )
}
