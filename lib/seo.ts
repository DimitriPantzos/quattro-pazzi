import type { Metadata } from "next"
import { HOLIDAY_HOURS } from "./hours.ts"
import { BRAND, LOCATION, SOCIAL } from "./locations.ts"

const OG_IMAGE = {
  url: "/images/og/default.png",
  width: 1200,
  height: 630,
  alt: "Quattro Pazzi - Italian & Mediterranean Cuisine",
}

/**
 * Builds per-page metadata so canonical, Open Graph, and Twitter tags all
 * point at the page itself instead of inheriting the homepage values.
 */
export function pageMetadata({
  title,
  description,
  path,
}: {
  title: string
  description: string
  path: `/${string}`
}): Metadata {
  const url = `${BRAND.url}${path}`
  const fullTitle = `${title} | ${BRAND.name}`

  return {
    title,
    description,
    alternates: {
      canonical: url,
    },
    openGraph: {
      type: "website",
      locale: "en_US",
      siteName: BRAND.name,
      url,
      title: fullTitle,
      description,
      images: [OG_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [OG_IMAGE.url],
    },
  }
}

/** Converts "11:30 AM" / "9:00 PM" to the 24-hour "11:30" / "21:00" format schema.org expects. */
export function to24Hour(time: string): string {
  const [clock, period] = time.split(" ")
  const [rawHours, minutes] = clock.split(":")
  let hours = Number(rawHours)
  if (period === "PM" && hours !== 12) hours += 12
  if (period === "AM" && hours === 12) hours = 0
  return `${String(hours).padStart(2, "0")}:${minutes}`
}

/**
 * Site-wide Restaurant structured data. Every value comes from
 * lib/locations.ts, which is the same source the visible pages render.
 */
export const restaurantSchema = {
  "@context": "https://schema.org",
  "@type": "Restaurant",
  name: BRAND.name,
  description: BRAND.description,
  url: BRAND.url,
  image: `${BRAND.url}${OG_IMAGE.url}`,
  telephone: `+1${LOCATION.phone}`,
  email: BRAND.email,
  servesCuisine: [...BRAND.cuisines],
  priceRange: BRAND.priceRange,
  menu: `${BRAND.url}/menu`,
  acceptsReservations: true,
  foundingDate: String(BRAND.founded),
  sameAs: [SOCIAL.instagram, SOCIAL.facebook],
  hasMap: LOCATION.googleMapsUrl,
  address: {
    "@type": "PostalAddress",
    streetAddress: LOCATION.address,
    addressLocality: LOCATION.city,
    addressRegion: LOCATION.state,
    postalCode: LOCATION.zip,
    addressCountry: "US",
  },
  geo: {
    "@type": "GeoCoordinates",
    latitude: LOCATION.geo.lat,
    longitude: LOCATION.geo.lng,
  },
  openingHoursSpecification: LOCATION.hours
    .filter((h) => !h.closed)
    .map((h) => ({
      "@type": "OpeningHoursSpecification",
      dayOfWeek: h.day,
      opens: to24Hour(h.open),
      closes: to24Hour(h.close),
    })),
  specialOpeningHoursSpecification: HOLIDAY_HOURS.map((entry) => ({
    "@type": "OpeningHoursSpecification",
    validFrom: entry.date,
    validThrough: entry.date,
    opens: entry.closed || !entry.open ? "00:00" : to24Hour(entry.open),
    closes: entry.closed || !entry.close ? "00:00" : to24Hour(entry.close),
  })),
}
