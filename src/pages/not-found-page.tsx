import { Link } from "react-router"

import { Button } from "@/components/ui/button"

export function NotFoundPage() {
  return (
    <div className="flex flex-col items-center gap-4 py-24 text-center">
      <h1 className="text-2xl font-semibold">There's nothing here</h1>
      <p className="text-muted-foreground">
        This page or template doesn't exist.
      </p>
      <Button asChild>
        <Link to="/">See all templates</Link>
      </Button>
    </div>
  )
}
