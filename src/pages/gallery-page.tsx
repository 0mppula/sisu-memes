import { Suspense } from "react"
import { Link } from "react-router"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { MemeSvg } from "@/meme/meme-svg"
import { templates } from "@/templates/registry"

export function GalleryPage() {
  return (
    <>
      <h1 className="text-3xl font-semibold tracking-tight">
        Pick a template, make it yours
      </h1>
      <p className="mt-2 text-muted-foreground">
        Change the text and pictures, then download a PNG. Everything stays in
        your browser.
      </p>
      <ul className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {templates.map((template) => (
          <li key={template.id}>
            <Link
              to={`/t/${template.id}`}
              className="block rounded-xl outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <Card className="pt-0 transition-shadow hover:ring-foreground/30">
                <CardContent className="px-0">
                  <div
                    className="bg-muted"
                    style={{
                      aspectRatio: `${template.canvas.width} / ${template.canvas.height}`,
                    }}
                  >
                    <Suspense>
                      <MemeSvg template={template} values={template.defaults} />
                    </Suspense>
                  </div>
                </CardContent>
                <CardHeader>
                  <CardTitle>{template.name}</CardTitle>
                </CardHeader>
              </Card>
            </Link>
          </li>
        ))}
      </ul>
    </>
  )
}
