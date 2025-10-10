'use client'

import { ResourcesTab } from "./components/resources-tab"

export default function ResourcesPage() {
  return (
    <div className="@container/main flex flex-1 flex-col gap-2">
      <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
        <ResourcesTab />
      </div>
    </div>
  )
}