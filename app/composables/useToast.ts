export interface ToastState { message: string; type: "success" | "error"; id: number }

let timer: ReturnType<typeof setTimeout> | undefined

/** Global toast (the original "Success" toast, plus an error variant). */
export function useToast() {
  const toast = useState<ToastState | null>("app-toast", () => null)
  const hide = () => { toast.value = null }
  const show = (message: string, type: ToastState["type"] = "success") => {
    clearTimeout(timer)
    toast.value = { message, type, id: Date.now() }
    timer = setTimeout(hide, 4500)
  }
  return { toast, show, hide, success: (m: string) => show(m, "success"), error: (m: string) => show(m, "error") }
}
