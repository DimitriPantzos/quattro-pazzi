"use client"

import { useEffect, useState } from "react"
import {
  getOpenStatus,
  getVisibleHolidayHours,
  isHolidayNoticeVisible,
} from "@/lib/hours"

export function HolidayHoursNoticeClient({
  initialNow,
  compact = false,
}: {
  initialNow: string
  compact?: boolean
}) {
  const [now, setNow] = useState(() => new Date(initialNow))

  useEffect(() => {
    setNow(new Date())
    const id = window.setInterval(() => setNow(new Date()), 30_000)
    return () => window.clearInterval(id)
  }, [])

  if (!isHolidayNoticeVisible(now)) return null

  const status = getOpenStatus(now)
  const visibleHours = getVisibleHolidayHours(now)

  return (
    <div
      data-holiday-hours=""
      className={
        compact
          ? "mt-2 space-y-1 text-sm"
          : "mt-3 space-y-1.5 rounded-md border border-rosso-500/20 bg-rosso-50/60 p-3 text-sm"
      }
    >
      <p className="font-medium text-foreground">
        Holiday hours
        <span
          className={
            status.isOpen
              ? "ml-2 font-semibold text-oliva-700"
              : "ml-2 font-semibold text-rosso-600"
          }
        >
          {status.label}
        </span>
      </p>
      {visibleHours.map((entry) => (
        <p key={entry.date} className="text-muted-foreground">
          <span className="font-medium text-foreground">
            {entry.label} · {entry.displayDate}:
          </span>{" "}
          {entry.displayHours}
          {entry.note ? (
            <>
              <br />
              <span>{entry.note}</span>
            </>
          ) : null}
        </p>
      ))}
    </div>
  )
}
