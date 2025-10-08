"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"

interface Property {
  siteUrl: string
  permissionLevel: string
}

export function PropertyList() {
  const router = useRouter()
  const [properties, setProperties] = useState<Property[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchProperties()
  }, [])

  async function fetchProperties() {
    try {
      const response = await fetch("/api/search-console/properties")
      if (!response.ok) {
        throw new Error("プロパティの取得に失敗しました")
      }
      const data = await response.json()
      setProperties(data.properties || [])
    } catch (err) {
      setError(err instanceof Error ? err.message : "エラーが発生しました")
    } finally {
      setLoading(false)
    }
  }

  function handleSelectProperty(siteUrl: string) {
    // プロパティをローカルストレージに保存
    localStorage.setItem("selectedProperty", siteUrl)
    router.push("/dashboard")
  }

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-gray-200 border-t-blue-600"></div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="rounded-lg bg-red-50 p-4 text-red-800">
        <p>{error}</p>
      </div>
    )
  }

  if (properties.length === 0) {
    return (
      <div className="rounded-lg bg-yellow-50 p-4 text-yellow-800">
        <p>Search Consoleにプロパティが登録されていません</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {properties.map((property) => (
        <button
          key={property.siteUrl}
          onClick={() => handleSelectProperty(property.siteUrl)}
          className="w-full rounded-lg border border-gray-200 bg-white p-4 text-left transition-colors hover:border-blue-500 hover:bg-blue-50"
        >
          <div className="font-medium text-gray-900">{property.siteUrl}</div>
          <div className="mt-1 text-sm text-gray-500">
            権限: {property.permissionLevel}
          </div>
        </button>
      ))}
    </div>
  )
}
