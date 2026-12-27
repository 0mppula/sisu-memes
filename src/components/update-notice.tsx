import { useEffect } from "react"
import { toast } from "sonner"
import { useRegisterSW } from "virtual:pwa-register/react"

/**
 * Registers the service worker and offers new versions. It never reloads by
 * itself, because that would throw away the meme being edited.
 */
export function UpdateNotice() {
  const {
    needRefresh: [needRefresh],
    updateServiceWorker,
  } = useRegisterSW()

  useEffect(() => {
    if (!needRefresh) return
    toast("A new version is ready", {
      id: "update",
      description: "Reloading clears your changes.",
      duration: Infinity,
      closeButton: true,
      action: { label: "Reload", onClick: () => void updateServiceWorker(true) },
    })
  }, [needRefresh, updateServiceWorker])

  return null
}
