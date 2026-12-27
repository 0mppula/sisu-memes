import { ChevronDown } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import type {
  FieldDef,
  FieldValue,
  ImageValue,
  MemeValues,
  TextFieldDef,
} from "@/meme/types"

import { ImageControl } from "./image-control"

type FieldControlProps = {
  field: FieldDef
  values: MemeValues
  onChange: (id: string, value: FieldValue) => void
}

/** Renders the right control for a template's field definition. */
export function FieldControl({ field, values, onChange }: FieldControlProps) {
  switch (field.type) {
    case "text":
      return (
        <TextControl
          field={field}
          value={values[field.id] as string}
          placeholder={
            field.inheritsFrom && (values[field.inheritsFrom] as string)
          }
          onChange={(value) => onChange(field.id, value)}
        />
      )
    case "image":
      return (
        <ImageControl
          field={field}
          value={values[field.id] as ImageValue | null}
          onChange={(value) => onChange(field.id, value)}
        />
      )
    case "toggle":
      return (
        <Field orientation="horizontal">
          <FieldContent>
            <FieldLabel htmlFor={field.id}>{field.label}</FieldLabel>
            {field.description && (
              <FieldDescription>{field.description}</FieldDescription>
            )}
          </FieldContent>
          <Switch
            id={field.id}
            checked={values[field.id] as boolean}
            onCheckedChange={(checked) => onChange(field.id, checked)}
          />
        </Field>
      )
    case "group":
      return (
        <Collapsible>
          <CollapsibleTrigger asChild>
            <Button
              variant="outline"
              className="group/trigger w-full justify-between"
            >
              {field.label}
              <ChevronDown
                data-icon="inline-end"
                className="transition-transform group-data-[state=open]/trigger:rotate-180"
              />
            </Button>
          </CollapsibleTrigger>
          <CollapsibleContent className="pt-4">
            <FieldGroup>
              {field.description && (
                <FieldDescription>{field.description}</FieldDescription>
              )}
              {field.fields.map((child) => (
                <FieldControl
                  key={child.id}
                  field={child}
                  values={values}
                  onChange={onChange}
                />
              ))}
            </FieldGroup>
          </CollapsibleContent>
        </Collapsible>
      )
  }
}

type TextControlProps = {
  field: TextFieldDef
  value: string
  placeholder?: string
  onChange: (value: string) => void
}

function TextControl({ field, value, placeholder, onChange }: TextControlProps) {
  const Control = field.multiline ? Textarea : Input
  const nearLimit = value.length >= field.maxLength * 0.8

  return (
    <Field>
      <FieldLabel htmlFor={field.id}>{field.label}</FieldLabel>
      <Control
        id={field.id}
        value={value}
        placeholder={placeholder}
        maxLength={field.maxLength}
        onChange={(
          event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
        ) => onChange(event.target.value)}
      />
      {(field.description || nearLimit) && (
        <FieldDescription>
          {field.description}{" "}
          {nearLimit && `${value.length} of ${field.maxLength} characters used.`}
        </FieldDescription>
      )}
    </Field>
  )
}
