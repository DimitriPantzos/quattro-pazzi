import { connection } from "next/server"
import { REGULAR_HOURS_FAQ_ANSWER } from "@/lib/hours"
import { HoursFaqAnswerClient } from "./HoursFaqAnswerClient"

export async function HoursFaqAnswer() {
  await connection()
  return (
    <HoursFaqAnswerClient
      regularAnswer={REGULAR_HOURS_FAQ_ANSWER}
      initialNow={new Date().toISOString()}
    />
  )
}
