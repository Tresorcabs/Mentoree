//import { cookies } from "next/headers"
import { Outlet } from "react-router-dom"
import {
  SidebarInset,
  SidebarProvider,
} from "@/registry/new-york-v4/ui/sidebar"
import { AppSidebar } from "./components/app-sidebar"
import { SiteHeader } from "./components/site-header"
import { ActiveThemeProvider } from "./components/active-theme"

export default function DashboardLayout() {
  const defaultOpen = true

  return (
    <ActiveThemeProvider>
    <SidebarProvider
      defaultOpen={defaultOpen}
      style={
        {
          "--sidebar-width": "calc(var(--spacing) * 72)",
        } as React.CSSProperties
      }  // <-- Ici, on définit la largeur de la sidebar en fo
    >
      <AppSidebar variant="inset" />
      <SidebarInset>
        <SiteHeader />
        <div className="flex flex-1 flex-col">
          <Outlet /> {/* <-- c’est ici que Page ou autre sera rendu */}
        </div>
      </SidebarInset>
    </SidebarProvider>
    </ActiveThemeProvider>
  )
}
