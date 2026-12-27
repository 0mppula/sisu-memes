import { BrowserRouter, Link, Route, Routes } from "react-router"

import { ModeToggle } from "@/components/mode-toggle"
import { ThemeProvider } from "@/components/theme-provider"
import { Toaster } from "@/components/ui/sonner"
import { EditorPage } from "@/pages/editor-page"
import { GalleryPage } from "@/pages/gallery-page"
import { NotFoundPage } from "@/pages/not-found-page"

export default function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <header className="border-b">
          <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
            <Link
              to="/"
              className="flex items-center gap-2 font-semibold tracking-tight"
            >
              <img src="/favicon.svg" alt="" className="size-6" />
              Sisu Memes
            </Link>
            <ModeToggle />
          </div>
        </header>
        <main className="mx-auto max-w-6xl px-4 py-6">
          <Routes>
            <Route path="/" element={<GalleryPage />} />
            <Route path="/t/:id" element={<EditorPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </main>
      </BrowserRouter>
      <Toaster />
    </ThemeProvider>
  )
}
