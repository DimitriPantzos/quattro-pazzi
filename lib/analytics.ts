const FALLBACK_GA_MEASUREMENT_ID = "G-M3EWMR0TTJ"
const GA_MEASUREMENT_ID_PATTERN = /^G-[A-Z0-9]+$/

function resolveMeasurementId(): string {
  const configured = process.env.NEXT_PUBLIC_GA_ID?.trim()
  if (configured && GA_MEASUREMENT_ID_PATTERN.test(configured)) return configured
  return FALLBACK_GA_MEASUREMENT_ID
}

export const GA_MEASUREMENT_ID = resolveMeasurementId()

export type TrackedClickEvent = "click_order" | "click_reserve"

export type TrackedClick = {
  name: TrackedClickEvent
  linkUrl: string
}

function hostname(url: URL): string {
  return url.hostname.toLowerCase().replace(/^www\./, "")
}

function pathOf(url: URL): string {
  const path = url.pathname.replace(/\/+$/, "")
  return path || "/"
}

function isToastHost(host: string): boolean {
  return host === "toasttab.com" || host.endsWith(".toasttab.com")
}

/**
 * Reservation, order, and Toast links that should be measured.
 * Internal /reservations and Toast Tables reserve links are click_reserve.
 * Internal /order, Toast order links, and ezCater order links are click_order.
 */
export function classifyTrackedLink(
  href: string,
  base: string,
): TrackedClick | null {
  let url: URL
  let baseUrl: URL
  try {
    baseUrl = new URL(base)
    url = new URL(href, baseUrl)
  } catch {
    return null
  }

  if (url.protocol !== "http:" && url.protocol !== "https:") return null

  const host = hostname(url)
  const path = pathOf(url)
  const internal = host === hostname(baseUrl)
  const toast = isToastHost(host)

  const reserve =
    (internal && (path === "/reservations" || path.startsWith("/reservations/"))) ||
    (toast && (host.startsWith("tables.") || path.includes("/reserve")))

  if (reserve) {
    return { name: "click_reserve", linkUrl: url.href }
  }

  const order =
    (internal && (path === "/order" || path.startsWith("/order/"))) ||
    (toast && path.includes("/order")) ||
    host === "ezcater.com" ||
    host.endsWith(".ezcater.com")

  if (order) {
    return { name: "click_order", linkUrl: url.href }
  }

  return null
}
