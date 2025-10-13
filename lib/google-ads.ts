import { GoogleAdsApi, Customer } from "google-ads-api"

export interface SearchVolumeResult {
  keyword: string
  searchVolume: number | null
  competition: string | null
  error?: string
}

export async function getSearchVolumes(
  refreshToken: string,
  keywords: string[]
): Promise<SearchVolumeResult[]> {
  try {
    const client = new GoogleAdsApi({
      client_id: process.env.GOOGLE_CLIENT_ID!,
      client_secret: process.env.GOOGLE_CLIENT_SECRET!,
      developer_token: process.env.GOOGLE_ADS_DEVELOPER_TOKEN!,
    })

    const customer: Customer = client.Customer({
      customer_id: process.env.GOOGLE_ADS_CUSTOMER_ID!,
      login_customer_id: process.env.GOOGLE_ADS_LOGIN_CUSTOMER_ID,
      refresh_token: refreshToken,
    })

    // Keyword Planner APIを使用して検索ボリュームを取得
    const response = await customer.keywordPlanIdeas.generateKeywordIdeas({
      customer_id: process.env.GOOGLE_ADS_CUSTOMER_ID!,
      language: "1005", // 日本語
      geo_target_constants: ["geoTargetConstants/2392"], // 日本
      keyword_plan_network: "GOOGLE_SEARCH" as any,
      include_adult_keywords: false,
      keyword_seed: {
        keywords,
      },
    } as any)

    // 結果をマッピング
    const results: SearchVolumeResult[] = keywords.map((keyword) => {
      const idea = response.results.find(
        (r) => r.text?.toLowerCase() === keyword.toLowerCase()
      )

      if (idea) {
        return {
          keyword,
          searchVolume: idea.keyword_idea_metrics?.avg_monthly_searches || null,
          competition: idea.keyword_idea_metrics?.competition || null,
        }
      }

      return {
        keyword,
        searchVolume: null,
        competition: null,
        error: "データが見つかりませんでした",
      }
    })

    return results
  } catch (error) {
    console.error("Google Ads API Error:", error)
    throw error
  }
}
