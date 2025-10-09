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

  const requestBody = {
    startDate: params.startDate,
    endDate: params.endDate,
    dimensions: params.dimensions || ["query", "page", "date"],
    dimensionFilterGroups: params.dimensionFilterGroups,
    rowLimit: 25000, // 最大値
  }

  console.log("Search Console API Request:", {
    siteUrl: params.property,
    requestBody,
  })

  const response = await client.searchanalytics.query({
    siteUrl: params.property,
    requestBody,
  })

  console.log("Search Console API Response:", {
    rowCount: response.data.rows?.length || 0,
    responseKeys: Object.keys(response.data),
  })

  return response.data.rows || []
}
