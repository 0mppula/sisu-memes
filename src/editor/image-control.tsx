import { useRef, useState } from "react"
import { Circle, ImagePlus, Square, Trash2, Upload } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import { Slider } from "@/components/ui/slider"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { cn } from "@/lib/utils"
import { readImage } from "@/meme/read-image"
import type { ImageFieldDef, ImageValue } from "@/meme/types"

import { ImagePositioner } from "./image-positioner"

const MAX_ZOOM = 4

type ImageControlProps = {
  field: ImageFieldDef
  value: ImageValue | null
  onChange: (value: ImageValue | null) => void
}

export function ImageControl({ field, value, onChange }: ImageControlProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [dragging, setDragging] = useState(false)

  async function handleFile(file: File | undefined) {
    if (!file) return
    try {
      const image = await readImage(file)
      onChange(value ? { ...image, crop: value.crop } : image)
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Couldn't open that image."
      )
    }
  }

  return (
    <Field>
      <FieldLabel htmlFor={field.id}>{field.label}</FieldLabel>
      {field.description && (
        <FieldDescription>{field.description}</FieldDescription>
      )}
      <div
        className={cn(
          "rounded-lg border border-dashed p-4 transition-colors",
          dragging && "border-ring bg-muted"
        )}
        onDragOver={(event) => {
          event.preventDefault()
          setDragging(true)
        }}
        onDragLeave={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node)) {
            setDragging(false)
          }
        }}
        onDrop={(event) => {
          event.preventDefault()
          setDragging(false)
          void handleFile(event.dataTransfer.files[0])
        }}
      >
        <input
          ref={inputRef}
          id={field.id}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(event) => {
            void handleFile(event.target.files?.[0])
            // Lets the same file be chosen again after removing it.
            event.target.value = ""
          }}
        />
        {value ? (
          <div className="flex flex-col gap-4 sm:flex-row">
            <ImagePositioner value={value} onChange={onChange} />
            <div className="flex min-w-0 flex-1 flex-col gap-4">
              <Field>
                <FieldLabel id={`${field.id}-zoom`}>Zoom</FieldLabel>
                <Slider
                  aria-labelledby={`${field.id}-zoom`}
                  min={1}
                  max={MAX_ZOOM}
                  step={0.05}
                  value={[value.zoom]}
                  onValueChange={([zoom]) => onChange({ ...value, zoom })}
                />
              </Field>
              <ToggleGroup
                type="single"
                variant="outline"
                spacing={0}
                aria-label="Crop shape"
                value={value.crop}
                onValueChange={(crop) => {
                  if (crop) {
                    onChange({ ...value, crop: crop as ImageValue["crop"] })
                  }
                }}
              >
                <ToggleGroupItem value="circle">
                  <Circle data-icon="inline-start" />
                  Circle
                </ToggleGroupItem>
                <ToggleGroupItem value="square">
                  <Square data-icon="inline-start" />
                  Square
                </ToggleGroupItem>
              </ToggleGroup>
              <div className="flex flex-wrap gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => inputRef.current?.click()}
                >
                  <Upload data-icon="inline-start" />
                  Replace
                </Button>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => onChange(null)}
                >
                  <Trash2 data-icon="inline-start" />
                  Remove
                </Button>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-2 py-2 text-center">
            <Button
              variant="outline"
              onClick={() => inputRef.current?.click()}
            >
              <ImagePlus data-icon="inline-start" />
              Upload image
            </Button>
            <p className="text-sm text-muted-foreground">or drop one here</p>
          </div>
        )}
      </div>
    </Field>
  )
}
