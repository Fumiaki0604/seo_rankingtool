import { NextResponse } from "next/server"
import { auth } from "@/auth"
import { getProperties } from "@/lib/search-console"

export async function GET() {
  try {
    const session = await auth()

    if (!session?.accessToken) {
      return NextResponse.json(
        { error: "認証されていません" },
        { status: 401 }
      )
    }

    const properties = await getProperties(session.accessToken)

    return NextResponse.json({ properties })
  } catch (error) {
    console.error("プロパティ取得エラー:", error)
    return NextResponse.json(
      { error: "プロパティの取得に失敗しました" },
      { status: 500 }
    )
  }
}
