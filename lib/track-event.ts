"use client"

type EventParams = Record<string, string>

function gtagArguments(...command: unknown[]): IArguments {
  void command
  // gtag.js only handles dataLayer entries whose type is Arguments.
  // eslint-disable-next-line prefer-rest-params
  return arguments
}

export function trackEvent(name: string, params?: EventParams): void {
  if (typeof window === "undefined") return

  window.dataLayer = window.dataLayer || []
  window.dataLayer.push(gtagArguments("event", name, params ?? {}))
}
