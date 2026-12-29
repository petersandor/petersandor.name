import { unstable_cache } from 'next/cache'
import type { Activity, Props as ActivityCalendarProps, ThemeInput } from 'react-activity-calendar'
import activity2023 from '@/data/github-calendar/github-activity-2023.json'
import activity2024 from '@/data/github-calendar/github-activity-2024.json'
import activity2025 from '@/data/github-calendar/github-activity-2025.json'
import ActivityCalendar from './ActivityCalendar'

export type Year = number | `${number}` | 'last'

export interface ApiResponse {
  total: Record<string, number>
  contributions: Activity[]
}

export interface Props extends Omit<ActivityCalendarProps, 'data'> {
  username: string
  errorMessage?: string
  throwOnError?: boolean
  transformData?: (data: Array<Activity>) => Array<Activity>
  transformTotalCount?: boolean
  year?: Year
}

export const transformData = (
  data: Array<Activity>,
  transformFn?: (data: Array<Activity>) => Array<unknown>
): Array<Activity> => {
  if (typeof transformFn !== 'function') {
    return data
  }

  const transformedData = transformFn(data)

  if (!Array.isArray(transformedData)) {
    throw Error(`transformData() function must return a list of Activity objects.`)
  }

  for (const d of transformedData) {
    if (!isRecord(d)) {
      throw Error(`transformData() must return a list of valid Activity objects.`)
    }

    if (typeof d.count !== 'number' || d.count < 0) {
      throw Error(`Required property "count: number" missing or invalid. Got: ${d.count}`)
    }

    if (typeof d.date !== 'string' || !/\d{4}-\d{2}-\d{2}/.test(d.date)) {
      throw Error(`Required property "date: YYYY-MM-DD" missing or invalid. Got: ${d.date}`)
    }

    if (typeof d.level !== 'number' || !Number.isInteger(d.level) || d.level < 0 || d.level > 4) {
      throw Error(
        `Required property "level: 0 | 1 | 2 | 3 | 4" missing or invalid: Got: ${d.level}.`
      )
    }
  }

  return transformedData as Array<Activity>
}

const isRecord = (o: unknown): o is Record<string, unknown> =>
  Object.prototype.toString.call(o) === '[object Object]'

// Bundle the archived years into the server build so regeneration uses the same
// data as prerendering, including on hosts with a separate function filesystem.
const snapshots = new Map<string, ApiResponse>([
  ['2023', activity2023],
  ['2024', activity2024],
  ['2025', activity2025],
])

const fetchCalendarData = unstable_cache(
  async (username: string, year: Year): Promise<ApiResponse> => {
    const url = new URL(
      encodeURIComponent(username),
      'https://github-contributions-api.jogruber.de/v4/'
    )
    url.searchParams.set('y', String(year))
    const response = await fetch(url, { signal: AbortSignal.timeout(8000) })
    if (!response.ok) throw new Error(`GitHub activity request failed (${response.status})`)
    return response.json()
  },
  ['github-calendar'],
  { revalidate: 3600 * 24 }
)

async function GitHubCalendar({
  username,
  year = 'last',
  labels,
  transformData: transformFn,
  transformTotalCount = true,
  throwOnError = process.env.NODE_ENV === 'development',
  errorMessage = `Error – Fetching GitHub contribution data for "${username}" failed.`,
  ...props
}: Props) {
  let data: ApiResponse

  try {
    const snapshot =
      username.toLowerCase() === 'petersandor' ? snapshots.get(String(year)) : undefined
    data = snapshot ?? (await fetchCalendarData(username, year))
  } catch {
    if (throwOnError) {
      throw new Error('Error fetching GitHub contribution data.')
    } else {
      return <div>{errorMessage}</div>
    }
  }

  const theme = props.theme ?? gitHubTheme

  const defaultLabels = {
    totalCount: `{{count}} contributions in ${year === 'last' ? 'the last year' : '{{year}}'}`,
  }

  const totalCount = year === 'last' ? data.total['lastYear'] : data.total[year]

  return (
    <ActivityCalendar
      data={transformData(data.contributions, transformFn)}
      labels={Object.assign({}, defaultLabels, labels)}
      totalCount={transformFn && transformTotalCount ? undefined : totalCount}
      {...props}
      theme={theme}
      maxLevel={4}
    />
  )
}

GitHubCalendar.displayName = 'GitHubCalendar'

const gitHubTheme = {
  light: ['#ebedf0', '#9be9a8', '#40c463', '#30a14e', '#216e39'],
  dark: ['#161b22', '#0e4429', '#006d32', '#26a641', '#39d353'],
} satisfies ThemeInput

export default GitHubCalendar
