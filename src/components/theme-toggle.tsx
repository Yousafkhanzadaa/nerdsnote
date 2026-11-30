"use client"

import { useEffect, useState } from "react"
import { Moon } from "lucide-react"
import { Button } from "@/components/ui/button"

const storageKey = "nerds-note-theme"

export function ThemeToggle() {
  const [dark, setDark] = useState(false)

  function applyTheme(enabled: boolean) {
    const root = document.documentElement
    root.classList.toggle("dark", enabled)
    setDark(enabled)
    const background = getComputedStyle(root).getPropertyValue("--background").trim()
    if (background) {
      document.querySelectorAll('meta[name="theme-color"]').forEach(meta => meta.setAttribute("content", background))
    }
  }

  useEffect(() => {
    function restoreTheme() {
      let enabled = document.documentElement.classList.contains("dark")
      try {
        const saved = localStorage.getItem(storageKey)
        if (saved !== null) enabled = saved === "dark"
      } catch { /* The current page still supports switching themes. */ }
      applyTheme(enabled)
    }
    restoreTheme()
    function syncTheme(event: StorageEvent) {
      if (event.key === storageKey || event.key === null) applyTheme(event.newValue === "dark")
    }
    window.addEventListener("storage", syncTheme)
    return () => window.removeEventListener("storage", syncTheme)
  }, [])

  function toggleTheme() {
    const enabled = !document.documentElement.classList.contains("dark")
    applyTheme(enabled)
    try {
      localStorage.setItem(storageKey, enabled ? "dark" : "light")
    } catch { /* The selected theme still applies to this page. */ }
  }

  return (
    <Button type="button" variant="ghost" size="icon" onClick={toggleTheme}
      aria-label="Dark mode" aria-pressed={dark} title={dark ? "Switch to light mode" : "Switch to dark mode"}
      className="size-10 text-foreground dark:bg-accent">
      <Moon aria-hidden="true" className="size-[18px] dark:fill-current" />
    </Button>
  )
}
