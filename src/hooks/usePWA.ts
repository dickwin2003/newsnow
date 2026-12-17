import { useRegisterSW } from "virtual:pwa-register/react"
import { useEffect, useRef } from "react"
import { useMount } from "react-use"
import { useToast } from "./useToast"

export function usePWA() {
  const toaster = useToast()
  const { updateServiceWorker, needRefresh: [needRefresh] } = useRegisterSW()
  const updatingRef = useRef(false)

  useMount(async () => {
    await delay(1000)
    if (localStorage.getItem("updated")) {
      localStorage.removeItem("updated")
      toaster("更新成功，赶快体验吧", {
        action: {
          label: "查看更新",
          onClick: () => {
            window.open(`${Homepage}/releases/tag/v${Version}`)
          },
        },
      })
    }
  })

  useEffect(() => {
    if (!needRefresh || updatingRef.current) return
    if ("connection" in navigator && !navigator.onLine) return

    updatingRef.current = true
    const update = () => {
      updateServiceWorker(true).then(() => localStorage.setItem("updated", "1"))
    }
    const timer = setTimeout(update, 5000)
    toaster("发现新版本，5 秒后自动更新", {
      action: {
        label: "立刻更新",
        onClick: () => {
          clearTimeout(timer)
          update()
        },
      },
      onDismiss: () => {
        clearTimeout(timer)
        update()
      },
    })
    return () => clearTimeout(timer)
  }, [needRefresh, toaster, updateServiceWorker])
}
