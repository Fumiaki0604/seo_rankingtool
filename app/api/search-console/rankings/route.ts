import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/auth"
import { getRankingData } from "@/lib/search-console"

export async function POST(request: NextRequest) {
  try {
    const session = await auth()

    if (!session?.accessToken) {
      return NextResponse.json(
        { error: "認証されていません" },
        { status: 401 }
      )
    }

    const body = await request.json()
    const { property, startDate, endDate } = body

    if (!property || !startDate || !endDate) {
      return NextResponse.json(
        { error: "必須パラメータが不足しています" },
        { status: 400 }
      )
    }

    const data = await getRankingData(session.accessToken, {
      property,
      startDate,
      endDate,
      dimensions: ["query", "page", "date"],
    })

    console.log("Ranking data (first 2 rows):", JSON.stringify(data.slice(0, 2), null, 2))
    console.log("Total rows:", data.length)

    return NextResponse.json({ data })
  } catch (error) {
    console.error("ランキングデータ取得エラー:", error)
    return NextResponse.json(
      { error: "ランキングデータの取得に失敗しました" },
      { status: 500 }
    )
  }
}
