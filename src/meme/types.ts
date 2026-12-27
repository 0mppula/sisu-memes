import type { ComponentType } from "react"

/** An uploaded image plus how it is cropped. `src` is always a data URL. */
export type ImageValue = {
  src: string
  width: number
  height: number
  /** 1 = image just covers the crop area. */
  zoom: number
  /** Pan position from -1 to 1, as a fraction of the available overflow. */
  x: number
  y: number
  crop: "circle" | "square"
}

export type FieldValue = string | boolean | ImageValue | null

type BaseField = {
  /** Key in the template's values object. */
  id: string
  label: string
  description?: string
}

export type TextFieldDef = BaseField & {
  type: "text"
  maxLength: number
  multiline?: boolean
  /** Shows another text field's value as the placeholder while this is empty. */
  inheritsFrom?: string
}

export type ImageFieldDef = BaseField & { type: "image" }

/** An on/off switch. */
export type ToggleFieldDef = BaseField & { type: "toggle" }

/** A collapsible set of optional fields. */
export type FieldGroupDef = BaseField & {
  type: "group"
  fields: (TextFieldDef | ImageFieldDef | ToggleFieldDef)[]
}

export type FieldDef =
  | TextFieldDef
  | ImageFieldDef
  | ToggleFieldDef
  | FieldGroupDef

export type Rect = { x: number; y: number; width: number; height: number }

export type SafeZone = Rect & { label: string }

export type MemeValues = Record<string, FieldValue>

export type MemeTemplate<V extends MemeValues = MemeValues> = {
  /** Used in the URL (/t/:id) and as the PNG file name. */
  id: string
  name: string
  canvas: { width: number; height: number }
  safeZones: SafeZone[]
  fields: FieldDef[]
  defaults: V
  /** Draws the contents of the meme's <svg>, in canvas coordinates. */
  Component: ComponentType<{ values: V }>
}

/**
 * Type-checks a template against its own values type, then widens it so
 * templates with different values can share one registry.
 */
export function defineTemplate<V extends MemeValues>(
  template: MemeTemplate<V>
): MemeTemplate {
  return template as unknown as MemeTemplate
}
