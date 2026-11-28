"use client"

import { useEffect } from "react"
import { classifyTrackedLink } from "@/lib/analytics"
import { trackEvent } from "@/lib/track-event"

export function TrackedClickListener() {
  useEffect(() => {
    function onClick(event: MouseEvent) {
      const target = event.target
      if (!(target instanceof Element)) return

      const anchor = target.closest("a")
      if (!(anchor instanceof HTMLAnchorElement) || !anchor.href) return

      const tracked = classifyTrackedLink(anchor.href, window.location.href)
      if (!tracked) return

      trackEvent(tracked.name, { link_url: tracked.linkUrl })
    }

    document.addEventListener("click", onClick, true)
    return () => document.removeEventListener("click", onClick, true)
  }, [])

  return null
}
