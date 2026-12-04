import { useSyncExternalStore } from "react"

const Q = "(max-width: 831.98px)"
const sub = (cb: () => void) => {
  const mq = window.matchMedia(Q)
  mq.addEventListener("change", cb)
  return () => mq.removeEventListener("change", cb)
}

/** True on phones and small tablets, where the shell becomes drawer + bottom tab bar + bottom sheet. */
export const useMobile = () => useSyncExternalStore(sub, () => window.matchMedia(Q).matches, () => false)
