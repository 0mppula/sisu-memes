import { useParams } from "react-router"

import { Editor } from "@/editor/editor"
import { getTemplate } from "@/templates/registry"

import { NotFoundPage } from "./not-found-page"

export function EditorPage() {
  const template = getTemplate(useParams().id)
  if (!template) return <NotFoundPage />
  return <Editor key={template.id} template={template} />
}
