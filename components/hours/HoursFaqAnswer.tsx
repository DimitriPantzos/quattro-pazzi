import { connection } from "next/server"
import { HoursFaqAnswerClient } from "./HoursFaqAnswerClient"

const REGULAR_HOURS_ANSWER =
  "We're open Monday through Thursday 11:30 AM to 9 PM, and Friday through Sunday 11:30 AM to 10 PM."

export async function HoursFaqAnswer() {
  await connection()
  return (
    <HoursFaqAnswerClient
      regularAnswer={REGULAR_HOURS_ANSWER}
      initialNow={new Date().toISOString()}
    />
  )
}
