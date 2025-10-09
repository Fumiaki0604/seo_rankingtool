"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { signOut, useSession } from "next-auth/react"
import { RankingMatrix } from "@/components/ranking-matrix"
import { RankingChart } from "@/components/ranking-chart"
import type { SearchConsoleRow } from "@/types/search-console"

export function DashboardContent() {
  const router = useRouter()
  const { data: session } = useSession()
  const [selectedProperty, setSelectedProperty] = useState<string>("")
  const [startDate, setStartDate] = useState("")
  const [endDate, setEndDate] = useState("")
  const [maxEndDate, setMaxEndDate] = useState("") // 終了日の最大値（当日の5日前）
  const [loading, setLoading] = useState(false)
  const [rankingData, setRankingData] = useState<SearchConsoleRow[]>([])
  const [minClicks, setMinClicks] = useState(1) // 最小クリック数フィルター
  const [maxRows, setMaxRows] = useState(100) // 表示件数上限
  const [urlFilter, setUrlFilter] = useState("") // URLフィルター
  const [urlFilterType, setUrlFilterType] = useState<"exact" | "contains" | "regex">("contains") // URLフィルタータイプ
  const [keywordFilter, setKeywordFilter] = useState("") // キーワードフィルター
  const [keywordFilterType, setKeywordFilterType] = useState<"exact" | "contains" | "regex">("contains") // キーワードフィルタータイプ
  const [isSettingsOpen, setIsSettingsOpen] = useState(true) // 設定パネルの開閉状態

  useEffect(() => {
    const property = localStorage.getItem("selectedProperty")
    if (!property) {
      router.push("/properties")
      return
    }
    setSelectedProperty(property)

    // 終了日の最大値を設定（当日の5日前）
    const today = new Date()
    const maxEnd = new Date(today)
    maxEnd.setDate(today.getDate() - 5)
    setMaxEndDate(maxEnd.toISOString().split("T")[0])

    // デフォルトの日付を設定（終了日：当日の5日前、開始日：終了日の1週間前）
    const end = new Date(maxEnd)
    const start = new Date(end)
    start.setDate(end.getDate() - 7) // 終了日の1週間前

    setEndDate(end.toISOString().split("T")[0])
    setStartDate(start.toISOString().split("T")[0])
  }, [router])

  async function handleFetchData() {
    if (!startDate || !endDate) {
      alert("開始日と終了日を選択してください")
      return
    }

    setLoading(true)
    try {
      const response = await fetch("/api/search-console/rankings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          property: selectedProperty,
          startDate,
          endDate,
        }),
      })

      if (!response.ok) {
        throw new Error("データの取得に失敗しました")
      }

      const result = await response.json()
      setRankingData(result.data)
    } catch (error) {
      alert(error instanceof Error ? error.message : "エラーが発生しました")
    } finally {
      setLoading(false)
    }
  }

  function handleChangeProperty() {
    localStorage.removeItem("selectedProperty")
    router.push("/properties")
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* ヘッダー */}
      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                SEO Ranking Tool
              </h1>
              <p className="mt-1 text-sm text-gray-600">{selectedProperty}</p>
            </div>
            <div className="flex items-center gap-4">
              <button
                onClick={handleChangeProperty}
                className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                プロパティ変更
              </button>
              <button
                onClick={() => signOut({ callbackUrl: "/" })}
                className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                ログアウト
              </button>
              {session?.user?.image && (
                <img
                  src={session.user.image}
                  alt={session.user.name || "User"}
                  className="h-10 w-10 rounded-full border-2 border-gray-300"
                />
              )}
            </div>
          </div>
        </div>
      </header>

      {/* メインコンテンツ */}
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* 設定エリア */}
        <div className="mb-8 rounded-lg bg-white shadow">
          <button
            onClick={() => setIsSettingsOpen(!isSettingsOpen)}
            className="w-full flex items-center justify-between p-6 text-left hover:bg-gray-50 transition-colors"
          >
            <h2 className="text-lg font-semibold text-gray-900">
              データ取得設定
            </h2>
            <svg
              className={`w-6 h-6 text-gray-600 transition-transform ${isSettingsOpen ? 'rotate-180' : ''}`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>
          {isSettingsOpen && (
            <div className="px-6 pb-6 space-y-4 border-t border-gray-200 pt-4">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  開始日
                </label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  終了日
                </label>
                <input
                  type="date"
                  value={endDate}
                  max={maxEndDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  最小クリック数
                </label>
                <input
                  type="number"
                  min="0"
                  value={minClicks}
                  onChange={(e) => setMinClicks(Number(e.target.value))}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  表示件数上限
                </label>
                <input
                  type="number"
                  min="1"
                  value={maxRows}
                  onChange={(e) => setMaxRows(Number(e.target.value))}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>
              <div className="flex items-end">
                <button
                  onClick={handleFetchData}
                  disabled={loading}
                  className="w-full rounded-lg bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700 disabled:bg-gray-400"
                >
                  {loading ? "取得中..." : "データ取得"}
                </button>
              </div>
            </div>

            {/* フィルター設定 */}
            <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  URLフィルター
                </label>
                <div className="flex gap-2">
                  <select
                    value={urlFilterType}
                    onChange={(e) => setUrlFilterType(e.target.value as "exact" | "contains" | "regex")}
                    className="rounded-lg border border-gray-300 px-3 py-2 text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  >
                    <option value="contains">含む</option>
                    <option value="exact">完全一致</option>
                    <option value="regex">正規表現</option>
                  </select>
                  <input
                    type="text"
                    value={urlFilter}
                    onChange={(e) => setUrlFilter(e.target.value)}
                    placeholder="フィルター条件を入力"
                    className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  キーワードフィルター
                </label>
                <div className="flex gap-2">
                  <select
                    value={keywordFilterType}
                    onChange={(e) => setKeywordFilterType(e.target.value as "exact" | "contains" | "regex")}
                    className="rounded-lg border border-gray-300 px-3 py-2 text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  >
                    <option value="contains">含む</option>
                    <option value="exact">完全一致</option>
                    <option value="regex">正規表現</option>
                  </select>
                  <input
                    type="text"
                    value={keywordFilter}
                    onChange={(e) => setKeywordFilter(e.target.value)}
                    placeholder="フィルター条件を入力"
                    className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                </div>
              </div>
            </div>
            </div>
          )}
        </div>

        {/* データ表示エリア */}
        {rankingData.length > 0 && (
          <>
            <RankingChart data={rankingData} startDate={startDate} endDate={endDate} />
            <RankingMatrix
            data={rankingData}
            startDate={startDate}
            endDate={endDate}
            minClicks={minClicks}
            maxRows={maxRows}
            urlFilter={urlFilter}
            urlFilterType={urlFilterType}
            keywordFilter={keywordFilter}
            keywordFilterType={keywordFilterType}
          />
          </>
        )}
      </main>
    </div>
  )
}
