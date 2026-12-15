import assert from "node:assert/strict"
import { describe, it } from "node:test"
import { readdirSync, existsSync } from "node:fs"
import { join } from "node:path"
import sitemap from "../app/sitemap.ts"
import robots from "../app/robots.ts"
import { BRAND, LOCATION } from "../lib/locations.ts"
import { pageMetadata, restaurantSchema, to24Hour } from "../lib/seo.ts"

const APP_DIR = join(import.meta.dirname, "..", "app")

/** Every statically routable page in app/ (one level deep, which covers this site). */
function discoverRoutes(): string[] {
  const routes = existsSync(join(APP_DIR, "page.tsx")) ? [""] : []
  for (const entry of readdirSync(APP_DIR, { withFileTypes: true })) {
    if (entry.isDirectory() && existsSync(join(APP_DIR, entry.name, "page.tsx"))) {
      routes.push(`/${entry.name}`)
    }
  }
  return routes.sort()
}

describe("sitemap", () => {
  const entries = sitemap()
  const urls = entries.map((e) => e.url)

  it("lists every page exactly once, and nothing else", () => {
    const expected = discoverRoutes().map((route) => `${BRAND.url}${route}`)
    assert.deepEqual([...urls].sort(), expected)
  })

  it("only contains URLs on the canonical origin", () => {
    for (const url of urls) {
      assert.ok(
        url === BRAND.url || url.startsWith(`${BRAND.url}/`),
        `${url} is not on ${BRAND.url}`,
      )
    }
  })

  it("has no fabricated lastModified dates", () => {
    for (const entry of entries) {
      assert.equal(entry.lastModified, undefined, `${entry.url} has a lastModified`)
    }
  })
})

describe("robots", () => {
  it("allows crawling, blocks /api/, and points at the sitemap", () => {
    const config = robots()
    const rules = Array.isArray(config.rules) ? config.rules : [config.rules]
    assert.deepEqual(rules[0]?.disallow, ["/api/"])
    assert.equal(config.sitemap, `${BRAND.url}/sitemap.xml`)
  })
})

describe("pageMetadata", () => {
  const meta = pageMetadata({
    title: "Menu",
    description: "The menu.",
    path: "/menu",
  })

  it("keeps canonical and og:url pointing at the page itself", () => {
    assert.equal(meta.alternates?.canonical, `${BRAND.url}/menu`)
    assert.equal(meta.openGraph?.url, `${BRAND.url}/menu`)
  })

  it("mirrors title and description into Open Graph and Twitter tags", () => {
    assert.equal(meta.openGraph?.title, `Menu | ${BRAND.name}`)
    assert.equal(meta.openGraph?.description, "The menu.")
    assert.equal(meta.twitter?.title, `Menu | ${BRAND.name}`)
    assert.equal(meta.twitter?.description, "The menu.")
    assert.ok(Array.isArray(meta.openGraph?.images) && meta.openGraph.images.length > 0)
  })
})

describe("restaurant structured data", () => {
  it("matches the facts the visible site renders from lib/locations", () => {
    assert.equal(restaurantSchema.name, BRAND.name)
    assert.equal(restaurantSchema.url, BRAND.url)
    assert.equal(restaurantSchema.telephone, `+1${LOCATION.phone}`)
    assert.equal(restaurantSchema.menu, `${BRAND.url}/menu`)
    assert.equal(restaurantSchema.address.streetAddress, LOCATION.address)
    assert.equal(restaurantSchema.address.postalCode, LOCATION.zip)
    assert.equal(restaurantSchema.geo.latitude, LOCATION.geo.lat)
    assert.equal(restaurantSchema.geo.longitude, LOCATION.geo.lng)
    assert.ok(restaurantSchema.servesCuisine.length > 0)
  })

  it("derives opening hours for every open day in schema.org format", () => {
    const spec = restaurantSchema.openingHoursSpecification
    assert.equal(spec.length, LOCATION.hours.filter((h) => !h.closed).length)
    for (const entry of spec) {
      assert.match(entry.opens, /^\d{2}:\d{2}$/)
      assert.match(entry.closes, /^\d{2}:\d{2}$/)
    }
  })

  it("converts 12-hour times correctly", () => {
    assert.equal(to24Hour("11:30 AM"), "11:30")
    assert.equal(to24Hour("9:00 PM"), "21:00")
    assert.equal(to24Hour("12:00 PM"), "12:00")
    assert.equal(to24Hour("12:15 AM"), "00:15")
  })
})
