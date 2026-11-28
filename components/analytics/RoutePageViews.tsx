"use client"

import { useEffect, useRef } from "react"
import { usePathname, useSearchParams } from "next/navigation"
import { trackEvent } from "@/lib/track-event"

export function RoutePageViews() {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const search = searchParams.toString()
  const skipInitial = useRef(true)

  useEffect(() => {
    // gtag config already sends the landing page_view. Later App Router
    // navigations do not reload the tag, so send those page_views here.
    if (skipInitial.current) {
      skipInitial.current = false
      return
    }

    const pagePath = search ? `${pathname}?${search}` : pathname
    const timeout = window.setTimeout(() => {
      trackEvent("page_view", {
        page_path: pagePath,
        page_location: window.location.href,
        page_title: document.title,
      })
    }, 0)

    return () => window.clearTimeout(timeout)
  }, [pathname, search])

  return null
}
