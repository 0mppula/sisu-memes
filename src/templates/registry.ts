import type { MemeTemplate } from "@/meme/types"

import whyDatingIsHardForGuys from "./why-dating-is-hard-for-guys"

/** Every template in the app, in gallery order. */
export const templates: MemeTemplate[] = [whyDatingIsHardForGuys]

export const getTemplate = (id: string | undefined) =>
  templates.find((template) => template.id === id)
