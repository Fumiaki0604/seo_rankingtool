export interface SearchConsoleRow {
  keys?: string[] // [query, page, date] の順で文字列配列
  position?: number
  clicks?: number
  impressions?: number
  ctr?: number
}

export interface DimensionFilterGroup {
  groupType?: string
  filters?: Array<{
    dimension?: string
    operator?: string
    expression?: string
  }>
}
