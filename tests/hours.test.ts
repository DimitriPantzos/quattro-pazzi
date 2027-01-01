import assert from "node:assert/strict"
import { describe, it } from "node:test"
import { LOCATION } from "../lib/locations.ts"
import {
  HOLIDAY_HOURS,
  getEffectiveHours,
  getHolidayFaqSuffix,
  getOpenStatus,
  getZonedNow,
  isHolidayNoticeVisible,
} from "../lib/hours.ts"
import { restaurantSchema } from "../lib/seo.ts"

describe("regular weekly hours", () => {
  it("keeps the standing Thursday and Friday schedule", () => {
    assert.deepEqual(
      LOCATION.hours.find((entry) => entry.day === "Thursday"),
      { day: "Thursday", open: "11:30 AM", close: "9:00 PM" },
    )
    assert.deepEqual(
      LOCATION.hours.find((entry) => entry.day === "Friday"),
      { day: "Friday", open: "11:30 AM", close: "10:00 PM" },
    )
  })
})

describe("America/New_York holiday hours", () => {
  it("reads calendar dates in America/New_York", () => {
    // 11:30 PM EST on Christmas Eve is still December 24 in New York.
    const lateChristmasEve = new Date("2026-12-25T04:30:00.000Z")
    assert.equal(getZonedNow(lateChristmasEve).date, "2026-12-24")
    assert.equal(getZonedNow(lateChristmasEve).weekday, "Thursday")
  })

  it("opens at 11 AM on Christmas Eve, earlier than the regular Thursday time", () => {
    const beforeOpen = new Date("2026-12-24T15:59:00.000Z") // 10:59 AM EST
    const atOpen = new Date("2026-12-24T16:00:00.000Z") // 11:00 AM EST
    const beforeRegularOpen = new Date("2026-12-24T16:15:00.000Z") // 11:15 AM EST
    const beforeClose = new Date("2026-12-25T01:59:00.000Z") // 8:59 PM EST
    const atClose = new Date("2026-12-25T02:00:00.000Z") // 9:00 PM EST

    assert.equal(getOpenStatus(beforeOpen).isOpen, false)
    assert.equal(getOpenStatus(atOpen).isOpen, true)
    assert.equal(getOpenStatus(beforeRegularOpen).label, "Open now")
    assert.equal(getEffectiveHours(atOpen).hoursLabel, "Christmas Eve: 11 AM – 9 PM")
    assert.equal(getOpenStatus(beforeClose).isOpen, true)
    assert.equal(getOpenStatus(atClose).isOpen, false)
  })

  it("is closed all day on Christmas Day", () => {
    const morning = new Date("2026-12-25T16:00:00.000Z") // 11:00 AM EST
    const evening = new Date("2026-12-26T02:00:00.000Z") // 9:00 PM EST
    assert.equal(getOpenStatus(morning).label, "Closed")
    assert.equal(getOpenStatus(evening).isOpen, false)
    assert.equal(getEffectiveHours(morning).closed, true)
  })

  it("shows the holiday note through December 25 and hides it on December 26", () => {
    const christmasEve = new Date("2026-12-24T17:00:00.000Z")
    const christmasDay = new Date("2026-12-25T17:00:00.000Z")
    const dayAfterChristmas = new Date("2026-12-26T05:00:00.000Z") // midnight EST

    assert.equal(isHolidayNoticeVisible(christmasEve), true)
    assert.equal(isHolidayNoticeVisible(christmasDay), true)
    assert.match(getHolidayFaqSuffix(christmasEve), /Limited reservations remaining/)
    assert.equal(isHolidayNoticeVisible(dayAfterChristmas), true)
    assert.match(getHolidayFaqSuffix(dayAfterChristmas), /New Year's Day/)
  })

  it("uses New Year's Day dinner hours and hides the note on January 2", () => {
    const beforeOpen = new Date("2027-01-01T20:59:00.000Z") // 3:59 PM EST
    const atOpen = new Date("2027-01-01T21:00:00.000Z") // 4:00 PM EST
    const beforeClose = new Date("2027-01-02T02:59:00.000Z") // 9:59 PM EST
    const atClose = new Date("2027-01-02T03:00:00.000Z") // 10:00 PM EST
    const dayAfter = new Date("2027-01-02T05:00:00.000Z") // midnight EST

    assert.equal(getZonedNow(atOpen).date, "2027-01-01")
    assert.equal(getOpenStatus(beforeOpen).label, "Closed")
    assert.equal(getOpenStatus(atOpen).label, "Open now")
    assert.equal(
      getEffectiveHours(atOpen).hoursLabel,
      "New Year's Day: 4:00 PM – 10:00 PM, dinner only",
    )
    assert.equal(getOpenStatus(beforeClose).isOpen, true)
    assert.equal(getOpenStatus(atClose).isOpen, false)
    assert.equal(isHolidayNoticeVisible(atOpen), true)
    assert.match(getHolidayFaqSuffix(atOpen), /4:00 PM – 10:00 PM, dinner only/)
    assert.equal(isHolidayNoticeVisible(dayAfter), false)
    assert.equal(getHolidayFaqSuffix(dayAfter), "")
  })

  it("returns to regular Saturday hours after the holiday", () => {
    const saturday = new Date("2026-12-26T17:00:00.000Z") // noon EST Saturday
    assert.equal(getZonedNow(saturday).weekday, "Saturday")
    assert.equal(getEffectiveHours(saturday).open, "11:30 AM")
    assert.equal(getOpenStatus(saturday).isOpen, true)
  })
})

describe("holiday structured data", () => {
  it("publishes specialOpeningHoursSpecification without changing regular hours", () => {
    assert.equal(restaurantSchema.openingHoursSpecification.length, 7)
    assert.equal(
      restaurantSchema.openingHoursSpecification.find((entry) => entry.dayOfWeek === "Thursday")
        ?.opens,
      "11:30",
    )

    const special = restaurantSchema.specialOpeningHoursSpecification
    assert.equal(special.length, HOLIDAY_HOURS.length)
    assert.deepEqual(special[0], {
      "@type": "OpeningHoursSpecification",
      validFrom: "2026-12-24",
      validThrough: "2026-12-24",
      opens: "11:00",
      closes: "21:00",
    })
    assert.deepEqual(special[1], {
      "@type": "OpeningHoursSpecification",
      validFrom: "2026-12-25",
      validThrough: "2026-12-25",
      opens: "00:00",
      closes: "00:00",
    })
    assert.deepEqual(special[2], {
      "@type": "OpeningHoursSpecification",
      validFrom: "2027-01-01",
      validThrough: "2027-01-01",
      opens: "16:00",
      closes: "22:00",
    })
  })
})
