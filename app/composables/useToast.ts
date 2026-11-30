/** Screen-facing toast helpers (success / error / info). */
export function useToast() {
  const ui = useUiStore()

  return {
    success: (title: string, description?: string) => ui.toast({ title, description, variant: 'success' }),
    error: (title: string, description?: string) => ui.toast({ title, description, variant: 'error' }),
    info: (title: string, description?: string) => ui.toast({ title, description, variant: 'info' }),
    dismiss: ui.dismissToast
  }
}
