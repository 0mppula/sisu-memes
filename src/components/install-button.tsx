import { useSyncExternalStore } from "react"
import { Download } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"

/** Chromium only, so it is missing from TypeScript's DOM types. */
type InstallPromptEvent = Event & { prompt: () => Promise<unknown> }

let installPrompt: InstallPromptEvent | null = null
const listeners = new Set<() => void>()

function setInstallPrompt(event: InstallPromptEvent | null) {
  installPrompt = event
  listeners.forEach((listener) => listener())
}

// The event can fire before React has mounted, so listen from the start.
window.addEventListener("beforeinstallprompt", (event) => {
  event.preventDefault()
  setInstallPrompt(event as InstallPromptEvent)
})
window.addEventListener("appinstalled", () => setInstallPrompt(null))

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

// iPhones have no install prompt. People have to use the Share menu.
const needsManualInstall =
  /iPhone|iPod/.test(navigator.userAgent) &&
  !window.matchMedia("(display-mode: standalone)").matches

/** Shown on phones when the app can be installed and isn't yet. */
export function InstallButton() {
  const prompt = useSyncExternalStore(subscribe, () => installPrompt)
  if (!prompt && !needsManualInstall) return null

  function handleInstall() {
    if (prompt) {
      // The browser allows each prompt to be used only once.
      setInstallPrompt(null)
      void prompt.prompt()
    } else {
      toast("Install Sisu Memes", {
        description: "Open the Share menu and choose Add to Home Screen.",
        duration: 10_000,
      })
    }
  }

  return (
    <Button
      variant="outline"
      size="sm"
      className="md:hidden"
      onClick={handleInstall}
    >
      <Download data-icon="inline-start" />
      Install
    </Button>
  )
}
