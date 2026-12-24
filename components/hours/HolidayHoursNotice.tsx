import { connection } from "next/server"
import { HolidayHoursNoticeClient } from "./HolidayHoursNoticeClient"

export async function HolidayHoursNotice({
  compact = false,
}: {
  compact?: boolean
}) {
  await connection()
  return (
    <HolidayHoursNoticeClient
      compact={compact}
      initialNow={new Date().toISOString()}
    />
  )
}
