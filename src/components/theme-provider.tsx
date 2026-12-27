import { createContext, useContext, useEffect, useState } from "react"

type Theme = "dark" | "light" | "system"

type ThemeProviderState = {
  theme: Theme
  setTheme: (theme: Theme) => void
}

const STORAGE_KEY = "sisu-memes-theme"

const ThemeProviderContext = createContext<ThemeProviderState | undefined>(
  undefined
)

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<Theme>(
    () => (localStorage.getItem(STORAGE_KEY) as Theme | null) ?? "system"
  )

  useEffect(() => {
    const systemDark = window.matchMedia("(prefers-color-scheme: dark)")
    const apply = () => {
      const dark = theme === "dark" || (theme === "system" && systemDark.matches)
      document.documentElement.classList.toggle("dark", dark)
    }
    apply()
    systemDark.addEventListener("change", apply)
    return () => systemDark.removeEventListener("change", apply)
  }, [theme])

  return (
    <ThemeProviderContext
      value={{
        theme,
        setTheme: (next) => {
          localStorage.setItem(STORAGE_KEY, next)
          setTheme(next)
        },
      }}
    >
      {children}
    </ThemeProviderContext>
  )
}

export function useTheme() {
  const context = useContext(ThemeProviderContext)
  if (!context) throw new Error("useTheme must be used within a ThemeProvider")
  return context
}
