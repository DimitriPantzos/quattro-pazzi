import type { MetadataRoute } from "next"
import { BRAND } from "../lib/locations.ts"

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = BRAND.url

  // No lastModified: build time is not a real content-modification date,
  // and a fake lastmod is worse for crawlers than none at all.
  return [
    { url: baseUrl, changeFrequency: "weekly", priority: 1 },
    { url: `${baseUrl}/menu`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${baseUrl}/reservations`, changeFrequency: "monthly", priority: 0.9 },
    { url: `${baseUrl}/order`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${baseUrl}/catering`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${baseUrl}/events`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${baseUrl}/about`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${baseUrl}/contact`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${baseUrl}/gallery`, changeFrequency: "monthly", priority: 0.5 },
  ]
}
