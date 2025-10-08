import { google } from "googleapis"
import type { DimensionFilterGroup } from "@/types/search-console"

export async function getSearchConsoleClient(accessToken: string) {
  const auth = new google.auth.OAuth2()
  auth.setCredentials({ access_token: accessToken })

  return google.webmasters({ version: "v3", auth })
}

export async function getProperties(accessToken: string) {
  const client = await getSearchConsoleClient(accessToken)
  const response = await client.sites.list()
  return response.data.siteEntry || []
}

export interface RankingParams {
  property: string
  startDate: string
  endDate: string
  dimensions?: string[]
  dimensionFilterGroups?: DimensionFilterGroup[]
}

export async function getRankingData(
  accessToken: string,
  params: RankingParams
) {
  const client = await getSearchConsoleClient(accessToken)

  const response = await client.searchanalytics.query({
    siteUrl: params.property,
    requestBody: {
      startDate: params.startDate,
      endDate: params.endDate,
      dimensions: params.dimensions || ["query", "page", "date"],
      dimensionFilterGroups: params.dimensionFilterGroups,
      rowLimit: 25000, // 最大値
    },
  })

  return response.data.rows || []
}
