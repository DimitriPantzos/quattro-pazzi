"use client"

import { useEffect, useState } from "react"
import { getHolidayFaqSuffix } from "@/lib/hours"

export function HoursFaqAnswerClient({
  regularAnswer,
  initialNow,
}: {
  regularAnswer: string
  initialNow: string
}) {
  const [now, setNow] = useState(() => new Date(initialNow))

  useEffect(() => {
    setNow(new Date())
    const id = window.setInterval(() => setNow(new Date()), 30_000)
    return () => window.clearInterval(id)
  }, [])

  return (
    <>
      {regularAnswer}
      {getHolidayFaqSuffix(now)}
    </>
  )
}
