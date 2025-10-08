import { redirect } from "next/navigation"
import { auth } from "@/auth"
import { PropertyList } from "@/components/property-list"

export default async function PropertiesPage() {
  const session = await auth()

  if (!session) {
    redirect("/")
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            プロパティを選択
          </h1>
          <p className="mt-2 text-gray-600">
            Search Consoleに登録されているプロパティから選択してください
          </p>
        </div>
        <PropertyList />
      </div>
    </div>
  )
}
