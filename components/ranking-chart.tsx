"use client"

import { useMemo } from "react"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts"
import { format, parseISO } from "date-fns"
import { ja } from "date-fns/locale"
import type { SearchConsoleRow } from "@/types/search-console"

interface RankingChartProps {
  data: SearchConsoleRow[]
  startDate: string
  endDate: string
  appliedUrlFilter?: string
  appliedUrlFilterType?: "exact" | "contains" | "regex"
  appliedKeywordFilter?: string
  appliedKeywordFilterType?: "exact" | "contains" | "regex"
}

export function RankingChart({ data, startDate, endDate, appliedUrlFilter = "", appliedUrlFilterType = "contains", appliedKeywordFilter = "", appliedKeywordFilterType = "contains" }: RankingChartProps) {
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
      return value.toLowerCase().includes(filter.toLowerCase())
    }
  }

  const chartData = useMemo(() => {
    // フィルタリングされたデータ
    const filteredData = data.filter((row) => {
      const keys = row.keys || []
      const query = typeof keys[0] === 'string' ? keys[0] : ""
      const url = typeof keys[1] === 'string' ? keys[1] : ""

      // URLフィルター
      if (appliedUrlFilter && !matchesFilter(url, appliedUrlFilter, appliedUrlFilterType)) {
        return false
      }

      // キーワードフィルター
      if (appliedKeywordFilter && !matchesFilter(query, appliedKeywordFilter, appliedKeywordFilterType)) {
        return false
      }

      return true
    })

    // 日付ごとの平均順位、クリック数、表示回数、CTRを計算
    const grouped = new Map<string, { position: number[], clicks: number, impressions: number }>()

    filteredData.forEach((row) => {
      const keys = row.keys || []
      const date = typeof keys[2] === 'string' ? keys[2] : ""

      if (!date) return

      if (!grouped.has(date)) {
        grouped.set(date, { position: [], clicks: 0, impressions: 0 })
      }

      const item = grouped.get(date)!
      if (row.position) {
        item.position.push(row.position)
      }
      item.clicks += row.clicks || 0
      item.impressions += row.impressions || 0
    })

    // 日付順にソートしてグラフデータを作成
    const chartArray = Array.from(grouped.entries())
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([date, stats]) => {
        const avgPosition = stats.position.length > 0
          ? stats.position.reduce((sum, pos) => sum + pos, 0) / stats.position.length
          : 0
        const ctr = stats.impressions > 0 ? (stats.clicks / stats.impressions) * 100 : 0

        return {
          date,
          dateLabel: format(parseISO(date), "M/d(E)", { locale: ja }),
          平均掲載順位: Number(avgPosition.toFixed(2)),
          合計クリック数: stats.clicks,
          合計表示回数: Math.round(stats.impressions / 10000), // 万単位
          平均CTR: Number(ctr.toFixed(2)),
        }
      })

    return chartArray
  }, [data, appliedUrlFilter, appliedUrlFilterType, appliedKeywordFilter, appliedKeywordFilterType])

  if (chartData.length === 0) {
    return null
  }

  return (
    <div className="rounded-lg bg-white p-6 shadow mb-8">
      <h2 className="text-lg font-semibold text-gray-900 mb-4">
        パフォーマンス推移
      </h2>

      {/* 統計カード */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-blue-50 rounded-lg p-4">
          <div className="text-sm text-blue-600 font-medium mb-1">合計クリック数</div>
          <div className="text-2xl font-bold text-blue-900">
            {chartData.reduce((sum, d) => sum + d.合計クリック数, 0).toLocaleString()}
          </div>
        </div>
        <div className="bg-purple-50 rounded-lg p-4">
          <div className="text-sm text-purple-600 font-medium mb-1">合計表示回数</div>
          <div className="text-2xl font-bold text-purple-900">
            {(chartData.reduce((sum, d) => sum + d.合計表示回数, 0) * 10000).toLocaleString()}
          </div>
        </div>
        <div className="bg-green-50 rounded-lg p-4">
          <div className="text-sm text-green-600 font-medium mb-1">平均CTR</div>
          <div className="text-2xl font-bold text-green-900">
            {((chartData.reduce((sum, d) => sum + d.合計クリック数, 0) /
               (chartData.reduce((sum, d) => sum + d.合計表示回数, 0) * 10000)) * 100).toFixed(1)}%
          </div>
        </div>
        <div className="bg-orange-50 rounded-lg p-4">
          <div className="text-sm text-orange-600 font-medium mb-1">平均掲載順位</div>
          <div className="text-2xl font-bold text-orange-900">
            {(chartData.reduce((sum, d) => sum + d.平均掲載順位, 0) / chartData.length).toFixed(1)}
          </div>
        </div>
      </div>

      {/* グラフ */}
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis
            dataKey="dateLabel"
            style={{ fontSize: '12px' }}
          />
          <YAxis
            yAxisId="left"
            reversed
            domain={[0, 'auto']}
            style={{ fontSize: '12px' }}
            label={{ value: '掲載順位', angle: -90, position: 'insideLeft' }}
          />
          <YAxis
            yAxisId="right"
            orientation="right"
            style={{ fontSize: '12px' }}
            label={{ value: 'クリック数', angle: 90, position: 'insideRight' }}
          />
          <Tooltip />
          <Legend />
          <Line
            yAxisId="left"
            type="monotone"
            dataKey="平均掲載順位"
            stroke="#f97316"
            strokeWidth={2}
            dot={{ r: 4 }}
          />
          <Line
            yAxisId="right"
            type="monotone"
            dataKey="合計クリック数"
            stroke="#3b82f6"
            strokeWidth={2}
            dot={{ r: 4 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
