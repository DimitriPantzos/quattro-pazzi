import { LOCATION, type DayHours } from "./locations.ts"

export const RESTAURANT_TIME_ZONE = "America/New_York"

/** Visible holiday hours stay up through this calendar date in America/New_York. */
export const HOLIDAY_NOTICE_LAST_DATE = "2027-01-01"

export type SpecialHours = {
  date: string
  label: string
  displayDate: string
  closed: boolean
  open?: string
  close?: string
  displayHours: string
  note?: string
}

/**
 * Date-specific hours for Christmas 2026. Regular weekly hours in
 * LOCATION.hours stay unchanged; these override a single calendar date.
 */
export const HOLIDAY_HOURS: SpecialHours[] = [
  {
    date: "2026-12-24",
    label: "Christmas Eve",
    displayDate: "Thursday, December 24",
    closed: false,
    open: "11:00 AM",
    close: "9:00 PM",
    displayHours: "11 AM – 9 PM",
    note: "Limited reservations remaining. Please call ahead.",
  },
  {
    date: "2026-12-25",
    label: "Christmas Day",
    displayDate: "Friday, December 25",
    closed: true,
    displayHours: "Closed",
  },
  {
    date: "2027-01-01",
    label: "New Year's Day",
    displayDate: "Friday, January 1",
    closed: false,
    open: "4:00 PM",
    close: "10:00 PM",
    displayHours: "4:00 PM – 10:00 PM, dinner only",
  },
]

export type ZonedNow = {
  date: string
  weekday: string
  minutes: number
}

export type OpenStatus = {
  isOpen: boolean
  label: "Open now" | "Closed"
  hoursLabel: string
}

export function getZonedNow(
  now: Date = new Date(),
  timeZone: string = RESTAURANT_TIME_ZONE,
): ZonedNow {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-US", {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      weekday: "long",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    })
      .formatToParts(now)
      .map((part) => [part.type, part.value]),
  )

  const hour = Number(parts.hour)
  const minute = Number(parts.minute)

  return {
    date: `${parts.year}-${parts.month}-${parts.day}`,
    weekday: parts.weekday,
    minutes: hour * 60 + minute,
  }
}

export function parseClockToMinutes(time: string): number {
  const [clock, period] = time.split(" ")
  const [rawHours, rawMinutes] = clock.split(":")
  let hours = Number(rawHours)
  const minutes = Number(rawMinutes)
  if (period === "PM" && hours !== 12) hours += 12
  if (period === "AM" && hours === 12) hours = 0
  return hours * 60 + minutes
}

export function getSpecialHoursForDate(date: string): SpecialHours | undefined {
  return HOLIDAY_HOURS.find((entry) => entry.date === date)
}

export function getVisibleHolidayHours(now: Date = new Date()): SpecialHours[] {
  const today = getZonedNow(now).date
  if (today > HOLIDAY_NOTICE_LAST_DATE) return []
  return HOLIDAY_HOURS.filter((entry) => entry.date >= today)
}

export function isHolidayNoticeVisible(now: Date = new Date()): boolean {
  return getVisibleHolidayHours(now).length > 0
}

export function getRegularHoursForWeekday(weekday: string): DayHours | undefined {
  return LOCATION.hours.find((entry) => entry.day === weekday)
}

export function getEffectiveHours(
  now: Date = new Date(),
): { closed: boolean; open?: string; close?: string; hoursLabel: string } {
  const zoned = getZonedNow(now)
  const special = getSpecialHoursForDate(zoned.date)
  if (special) {
    return {
      closed: special.closed,
      open: special.open,
      close: special.close,
      hoursLabel: special.closed
        ? `${special.label}: Closed`
        : `${special.label}: ${special.displayHours}`,
    }
  }

  const regular = getRegularHoursForWeekday(zoned.weekday)
  if (!regular || regular.closed) {
    return { closed: true, hoursLabel: "Closed" }
  }

  return {
    closed: false,
    open: regular.open,
    close: regular.close,
    hoursLabel: `${regular.open} – ${regular.close}`,
  }
}

export function getOpenStatus(now: Date = new Date()): OpenStatus {
  const zoned = getZonedNow(now)
  const hours = getEffectiveHours(now)

  if (hours.closed || !hours.open || !hours.close) {
    return { isOpen: false, label: "Closed", hoursLabel: hours.hoursLabel }
  }

  const opens = parseClockToMinutes(hours.open)
  const closes = parseClockToMinutes(hours.close)
  const isOpen = zoned.minutes >= opens && zoned.minutes < closes

  return {
    isOpen,
    label: isOpen ? "Open now" : "Closed",
    hoursLabel: hours.hoursLabel,
  }
}

export const REGULAR_HOURS_FAQ_ANSWER =
  "We're open Monday through Thursday 11:30 AM to 9 PM, and Friday through Sunday 11:30 AM to 10 PM."

export function getHolidayFaqSuffix(now: Date = new Date()): string {
  const visible = getVisibleHolidayHours(now)
  if (visible.length === 0) return ""

  const parts = visible.map((entry) => {
    if (entry.closed) {
      return `${entry.label}, ${entry.displayDate}, closed`
    }
    const note = entry.note ? ` ${entry.note}` : ""
    return `${entry.label}, ${entry.displayDate}, ${entry.displayHours}.${note}`
  })

  return ` Holiday hours: ${parts.join(" ")}`
}

export function getHoursFaqAnswer(now: Date = new Date()): string {
  return `${REGULAR_HOURS_FAQ_ANSWER}${getHolidayFaqSuffix(now)}`
}
