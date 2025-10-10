"use client"

import { useMemo, useRef, useEffect, useState } from "react"
import { format, eachDayOfInterval, parseISO, getDay } from "date-fns"
import { ja } from "date-fns/locale"
import { isHoliday } from "japanese-holidays"
import type { SearchConsoleRow } from "@/types/search-console"

interface RankingMatrixProps {
  data: SearchConsoleRow[]
  startDate: string
  endDate: string
  minClicks?: number
  maxRows?: number
  urlFilter?: string
  urlFilterType?: "exact" | "contains" | "regex"
  keywordFilter?: string
  keywordFilterType?: "exact" | "contains" | "regex"
  appliedUrlFilter?: string
  appliedUrlFilterType?: "exact" | "contains" | "regex"
  appliedKeywordFilter?: string
  appliedKeywordFilterType?: "exact" | "contains" | "regex"
  onUrlFilterChange?: (value: string) => void
  onUrlFilterTypeChange?: (type: "exact" | "contains" | "regex") => void
  onKeywordFilterChange?: (value: string) => void
  onKeywordFilterTypeChange?: (type: "exact" | "contains" | "regex") => void
  onApplyFilters?: () => void
  onResetFilters?: () => void
}

interface MatrixRow {
  url: string
  query: string
  rankings: { [date: string]: number | null }
  totalClicks: number
}

export function RankingMatrix({ data, startDate, endDate, minClicks = 1, maxRows = 100, urlFilter = "", urlFilterType = "contains", keywordFilter = "", keywordFilterType = "contains", appliedUrlFilter = "", appliedUrlFilterType = "contains", appliedKeywordFilter = "", appliedKeywordFilterType = "contains", onUrlFilterChange, onUrlFilterTypeChange, onKeywordFilterChange, onKeywordFilterTypeChange, onApplyFilters, onResetFilters }: RankingMatrixProps) {
  const topScrollRef = useRef<HTMLDivElement>(null)
  const tableScrollRef = useRef<HTMLDivElement>(null)
  const [scrollWidth, setScrollWidth] = useState(0)

  // URLからドメイン部分を除去する関数
  const removeProtocolAndDomain = (url: string): string => {
    try {
      const urlObj = new URL(url)
      return urlObj.pathname + urlObj.search + urlObj.hash
    } catch {
      return url
    }
  }

  // フィルター関数
  const matchesFilter = (value: string, filter: string, filterType: "exact" | "contains" | "regex"): boolean => {
    if (!filter) return true

    try {
      switch (filterType) {
        case "exact":
          return value === filter
        case "contains":
          return value.toLowerCase().includes(filter.toLowerCase())
        case "regex":
          const regex = new RegExp(filter, "i")
          return regex.test(value)
        default:
          return true
      }
    } catch {
      // 正規表現エラーの場合は含むで処理
      return value.toLowerCase().includes(filter.toLowerCase())
    }
  }

  // 曜日・祝日に応じた色を取得
  const getDateColor = (dateStr: string): string => {
    const date = parseISO(dateStr)
    const day = getDay(date)

    // 祝日判定（年、月、日を渡す）
    if (isHoliday(date)) return 'text-red-600' // 祝日
    if (day === 0) return 'text-red-600' // 日曜日
    if (day === 6) return 'text-blue-600' // 土曜日
    return 'text-gray-900'
  }

  // スクロール幅の更新
  useEffect(() => {
    const updateScrollWidth = () => {
      if (tableScrollRef.current) {
        setScrollWidth(tableScrollRef.current.scrollWidth)
      }
    }

    updateScrollWidth()
    window.addEventListener('resize', updateScrollWidth)

    return () => {
      window.removeEventListener('resize', updateScrollWidth)
    }
  }, [data, startDate, endDate])

  // スクロール同期
  useEffect(() => {
    const topScroll = topScrollRef.current
    const tableScroll = tableScrollRef.current
    if (!topScroll || !tableScroll) return

    const handleTopScroll = () => {
      if (tableScroll) {
        tableScroll.scrollLeft = topScroll.scrollLeft
      }
    }

    const handleTableScroll = () => {
      if (topScroll) {
        topScroll.scrollLeft = tableScroll.scrollLeft
      }
    }

    topScroll.addEventListener('scroll', handleTopScroll)
    tableScroll.addEventListener('scroll', handleTableScroll)

    return () => {
      topScroll.removeEventListener('scroll', handleTopScroll)
      tableScroll.removeEventListener('scroll', handleTableScroll)
    }
  }, [])

  const { dates, matrixData } = useMemo(() => {
    // 日付の配列を生成
    const dateRange = eachDayOfInterval({
      start: parseISO(startDate),
      end: parseISO(endDate),
    })
    const dates = dateRange.map((date) => format(date, "yyyy-MM-dd"))

    // データを整形
    const grouped = new Map<string, MatrixRow>()

    data.forEach((row) => {
      const keys = row.keys || []
      // Search Console APIは keys を配列で返す
      // keys[0] = query, keys[1] = page, keys[2] = date
      const query = typeof keys[0] === 'string' ? keys[0] : ""
      const url = typeof keys[1] === 'string' ? keys[1] : ""
      const date = typeof keys[2] === 'string' ? keys[2] : ""
      const position = row.position || null

      const key = `${url}|||${query}`

      if (!grouped.has(key)) {
        grouped.set(key, {
          url,
          query,
          rankings: {},
          totalClicks: 0,
        })
      }

      const item = grouped.get(key)!
      item.rankings[date] = position
      item.totalClicks += row.clicks || 0
    })

    // クリック数、URL、キーワードでフィルタリング（適用済みフィルターを使用）
    const filtered = Array.from(grouped.values()).filter((item) => {
      // クリック数フィルター
      if (item.totalClicks < minClicks) return false

      // URLフィルター
      if (!matchesFilter(item.url, appliedUrlFilter, appliedUrlFilterType)) return false

      // キーワードフィルター
      if (!matchesFilter(item.query, appliedKeywordFilter, appliedKeywordFilterType)) return false

      return true
    })

    // クリック数でソート（降順）して上位maxRows件のみ取得
    const sorted = filtered.sort((a, b) => b.totalClicks - a.totalClicks)
    const limited = sorted.slice(0, maxRows)

    return {
      dates,
      matrixData: limited,
    }
  }, [data, startDate, endDate, minClicks, maxRows, appliedUrlFilter, appliedUrlFilterType, appliedKeywordFilter, appliedKeywordFilterType, matchesFilter])

  function exportToCSV() {
    // CSVヘッダー
    const headers = ["URL", "検索キーワード", ...dates]

    // CSVデータ
    const rows = matrixData.map((row) => {
      const rankings = dates.map((date) => row.rankings[date] ?? "-")
      return [row.url, row.query, ...rankings]
    })

    // CSV文字列を生成
    const csvContent = [
      headers.join(","),
      ...rows.map((row) => row.map((cell) => `"${cell}"`).join(",")),
    ].join("\n")

    // BOM付きUTF-8でダウンロード
    const bom = "\uFEFF"
    const blob = new Blob([bom + csvContent], { type: "text/csv;charset=utf-8;" })
    const link = document.createElement("a")
    link.href = URL.createObjectURL(blob)
    link.download = `ranking_data_${startDate}_${endDate}.csv`
    link.click()
  }

  if (matrixData.length === 0) {
    return (
      <div className="rounded-lg bg-yellow-50 p-6">
        <div className="flex items-center justify-between">
          <p className="text-yellow-800">データが見つかりませんでした。フィルター条件を変更するか、リセットしてください。</p>
          <button
            onClick={onResetFilters}
            className="rounded-lg bg-gray-600 px-6 py-2 text-sm font-medium text-white hover:bg-gray-700"
          >
            フィルターリセット
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="rounded-lg bg-white p-6 shadow">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-gray-900">
          ランキングデータ（{matrixData.length}件）
        </h2>
        <button
          onClick={exportToCSV}
          className="rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700"
        >
          CSVエクスポート
        </button>
      </div>

      {/* フィルター設定 */}
      <div className="mb-4 space-y-4">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              URLフィルター
            </label>
            <div className="flex gap-2">
              <select
                value={urlFilterType}
                onChange={(e) => onUrlFilterTypeChange?.(e.target.value as "exact" | "contains" | "regex")}
                className="rounded-lg border border-gray-300 px-3 py-2 text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              >
                <option value="contains">含む</option>
                <option value="exact">完全一致</option>
                <option value="regex">正規表現</option>
              </select>
              <input
                type="text"
                value={urlFilter}
                onChange={(e) => onUrlFilterChange?.(e.target.value)}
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
                onChange={(e) => onKeywordFilterTypeChange?.(e.target.value as "exact" | "contains" | "regex")}
                className="rounded-lg border border-gray-300 px-3 py-2 text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              >
                <option value="contains">含む</option>
                <option value="exact">完全一致</option>
                <option value="regex">正規表現</option>
              </select>
              <input
                type="text"
                value={keywordFilter}
                onChange={(e) => onKeywordFilterChange?.(e.target.value)}
                placeholder="フィルター条件を入力"
                className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>
          </div>
        </div>
        <div className="flex justify-center gap-2">
          <button
            onClick={onApplyFilters}
            className="rounded-lg bg-blue-600 px-6 py-2 text-sm font-medium text-white hover:bg-blue-700"
          >
            フィルター実行
          </button>
          <button
            onClick={onResetFilters}
            className="rounded-lg bg-gray-600 px-6 py-2 text-sm font-medium text-white hover:bg-gray-700"
          >
            フィルターリセット
          </button>
        </div>
      </div>

      {/* 上部固定スクロールバー */}
      <div
        ref={topScrollRef}
        className="overflow-x-auto sticky top-0 z-50 bg-white border-b border-gray-300"
        style={{ height: '20px' }}
      >
        <div style={{ width: `${scrollWidth}px`, height: '1px' }}></div>
      </div>

      <div ref={tableScrollRef} className="overflow-x-auto overflow-y-auto" style={{ maxHeight: 'calc(100vh - 400px)' }}>
        <table className="w-full border-collapse text-sm">
          <thead className="sticky z-40" style={{ top: '0px' }}>
            <tr className="border-b border-gray-200 bg-gray-50">
              <th className="sticky left-0 z-50 bg-gray-50 px-4 py-3 text-left font-semibold text-gray-900 border-r border-gray-300 shadow-[2px_0_5px_-2px_rgba(0,0,0,0.1)]" style={{ width: '200px', minWidth: '200px', maxWidth: '200px' }}>
                URL
              </th>
              <th className="sticky left-[200px] z-50 bg-gray-50 px-4 py-3 text-left font-semibold text-gray-900 border-r border-gray-300 shadow-[2px_0_5px_-2px_rgba(0,0,0,0.1)]" style={{ width: '270px', minWidth: '270px', maxWidth: '270px' }}>
                検索キーワード
              </th>
              {dates.map((date) => (
                <th
                  key={date}
                  className={`whitespace-nowrap px-4 py-3 text-right font-semibold ${getDateColor(date)}`}
                >
                  {format(parseISO(date), "M/d(E)", { locale: ja })}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {matrixData.map((row, idx) => (
              <tr
                key={idx}
                className="border-b border-gray-200 hover:bg-gray-50"
              >
                <td className="sticky left-0 z-20 bg-white px-4 py-3 text-gray-900 border-r border-gray-300 shadow-[2px_0_5px_-2px_rgba(0,0,0,0.1)]" style={{ width: '200px', minWidth: '200px', maxWidth: '200px' }}>
                  <div className="flex items-center gap-2">
                    <span className="truncate flex-1">{removeProtocolAndDomain(row.url)}</span>
                    <a
                      href={row.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-shrink-0 text-blue-600 hover:text-blue-800"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                      </svg>
                    </a>
                  </div>
                </td>
                <td className="sticky left-[200px] z-10 bg-white px-4 py-3 text-gray-900 border-r border-gray-300 shadow-[2px_0_5px_-2px_rgba(0,0,0,0.1)]" style={{ width: '270px', minWidth: '270px', maxWidth: '270px', whiteSpace: 'normal', wordBreak: 'break-word' }}>{row.query}</td>
                {dates.map((date) => (
                  <td
                    key={date}
                    className="whitespace-nowrap px-4 py-3 text-right text-gray-700"
                  >
                    {row.rankings[date]
                      ? row.rankings[date]!.toFixed(2)
                      : "-"}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
