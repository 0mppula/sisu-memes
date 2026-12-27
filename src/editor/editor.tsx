import { Suspense, useRef, useState } from "react"
import { ArrowLeft, Download, RotateCcw } from "lucide-react"
import { Link } from "react-router"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Switch } from "@/components/ui/switch"
import { downloadPng } from "@/meme/export-png"
import { MemeSvg } from "@/meme/meme-svg"
import type { MemeTemplate } from "@/meme/types"

import { FieldControl } from "./field-control"
import { SafeZoneOverlay } from "./safe-zone-overlay"

export function Editor({ template }: { template: MemeTemplate }) {
  const [values, setValues] = useState(template.defaults)
  const [showSafeZones, setShowSafeZones] = useState(false)
  const [exporting, setExporting] = useState(false)
  const svgRef = useRef<SVGSVGElement>(null)
  const { width, height } = template.canvas

  async function handleDownload() {
    if (!svgRef.current) return
    setExporting(true)
    try {
      const saved = await downloadPng(svgRef.current, template)
      if (saved) toast.success("PNG saved")
    } catch (error) {
      console.error(error)
      toast.error("Couldn't create the PNG. Please try again.")
    } finally {
      setExporting(false)
    }
  }

  function handleReset() {
    const previous = values
    setValues(template.defaults)
    toast("Reset to default", {
      action: { label: "Undo", onClick: () => setValues(previous) },
    })
  }

  return (
    <>
      <div className="mb-6 flex items-center gap-2">
        <Button asChild variant="ghost" size="icon">
          <Link to="/" aria-label="Back to all templates">
            <ArrowLeft />
          </Link>
        </Button>
        <h1 className="text-xl font-semibold tracking-tight">
          {template.name}
        </h1>
      </div>

      <div className="grid items-start gap-6 md:grid-cols-2 lg:gap-10">
        <section
          aria-label="Preview"
          className="flex flex-col items-center gap-4 md:sticky md:top-6"
        >
          <div
            className="relative max-h-[70svh] max-w-full overflow-hidden rounded-xl bg-muted ring-1 ring-foreground/10 md:max-h-[max(24rem,calc(100svh-14rem))]"
            style={{ aspectRatio: `${width} / ${height}`, height }}
          >
            <Suspense>
              <MemeSvg ref={svgRef} template={template} values={values} />
            </Suspense>
            {showSafeZones && <SafeZoneOverlay template={template} />}
          </div>
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-3">
            <Field orientation="horizontal" className="w-auto">
              <Switch
                id="safe-zones"
                checked={showSafeZones}
                onCheckedChange={setShowSafeZones}
              />
              <FieldLabel htmlFor="safe-zones">Show safe zones</FieldLabel>
            </Field>
            <Button variant="outline" size="lg" onClick={handleReset}>
              <RotateCcw data-icon="inline-start" />
              Reset to default
            </Button>
            <Button size="lg" disabled={exporting} onClick={handleDownload}>
              <Download data-icon="inline-start" />
              Download PNG
            </Button>
          </div>
        </section>

        <Card>
          <CardContent>
            <FieldGroup>
              {template.fields.map((field) => (
                <FieldControl
                  key={field.id}
                  field={field}
                  values={values}
                  onChange={(id, value) =>
                    setValues((current) => ({ ...current, [id]: value }))
                  }
                />
              ))}
            </FieldGroup>
          </CardContent>
        </Card>
      </div>
    </>
  )
}
