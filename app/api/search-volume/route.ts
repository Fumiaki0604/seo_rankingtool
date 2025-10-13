import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/auth"
import { getSearchVolumes } from "@/lib/google-ads"

export async function POST(request: NextRequest) {
  try {
    const session = await auth()

    if (!session?.refreshToken) {
      return NextResponse.json(
        { error: "認証されていません" },
        { status: 401 }
      )
    }

    const body = await request.json()
    const { keywords } = body

    if (!keywords || !Array.isArray(keywords) || keywords.length === 0) {
      return NextResponse.json(
        { error: "キーワードが指定されていません" },
        { status: 400 }
      )
    }

    // 上位10件に制限
    const limitedKeywords = keywords.slice(0, 10)

    console.log("検索ボリューム取得開始:", limitedKeywords)

    const results = await getSearchVolumes(
      session.refreshToken,
      limitedKeywords
    )

    console.log("検索ボリューム取得結果:", results)

    return NextResponse.json({ data: results })
  } catch (error) {
    console.error("検索ボリューム取得エラー:", error)
    return NextResponse.json(
      {
        error: "検索ボリュームの取得に失敗しました",
        details: error instanceof Error ? error.message : "不明なエラー"
      },
      { status: 500 }
    )
  }
}
