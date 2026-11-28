import assert from "node:assert/strict"
import { describe, it } from "node:test"
import { classifyTrackedLink } from "../lib/analytics.ts"

const base = "https://www.quattropazzi.com/menu"

describe("classifyTrackedLink", () => {
  it("marks reservation pages and Toast Tables as click_reserve", () => {
    assert.deepEqual(classifyTrackedLink("/reservations", base), {
      name: "click_reserve",
      linkUrl: "https://www.quattropazzi.com/reservations",
    })
    assert.equal(
      classifyTrackedLink("/reservations/", base)?.name,
      "click_reserve",
    )
    assert.deepEqual(
      classifyTrackedLink(
        "https://tables.toasttab.com/restaurants/8df2db2e-e599-4385-81a7-c9d07c23eb8b/reserve?partySize=2",
        base,
      ),
      {
        name: "click_reserve",
        linkUrl:
          "https://tables.toasttab.com/restaurants/8df2db2e-e599-4385-81a7-c9d07c23eb8b/reserve?partySize=2",
      },
    )
  })

  it("marks order pages, Toast pickup, and ezCater as click_order", () => {
    assert.deepEqual(classifyTrackedLink("/order", base), {
      name: "click_order",
      linkUrl: "https://www.quattropazzi.com/order",
    })
    assert.equal(
      classifyTrackedLink(
        "https://www.toasttab.com/local/order/quattro-pazzi-fairfield-1599-post-road/r-8df2db2e-e599-4385-81a7-c9d07c23eb8b",
        base,
      )?.name,
      "click_order",
    )
    assert.equal(
      classifyTrackedLink(
        "https://www.ezcater.com/catering/quattro-pazzi-3",
        base,
      )?.name,
      "click_order",
    )
  })

  it("ignores menu, phone, map, and social links", () => {
    assert.equal(classifyTrackedLink("/menu", base), null)
    assert.equal(classifyTrackedLink("/contact", base), null)
    assert.equal(classifyTrackedLink("tel:2032597417", base), null)
    assert.equal(
      classifyTrackedLink("https://instagram.com/quattropazzi", base),
      null,
    )
    assert.equal(
      classifyTrackedLink(
        "https://maps.google.com/?q=1599+Post+Road+Fairfield+CT+06824",
        base,
      ),
      null,
    )
    assert.equal(
      classifyTrackedLink("https://example.com/order", base),
      null,
    )
  })
})
