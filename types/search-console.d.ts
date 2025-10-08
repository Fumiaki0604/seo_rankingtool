export interface SearchConsoleKey {
  page?: string
  query?: string
  date?: string
}

export interface SearchConsoleRow {
  keys?: SearchConsoleKey[]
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
