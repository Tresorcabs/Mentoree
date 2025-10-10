//import { cookies } from "next/headers"
import { Outlet } from "react-router-dom"
import { useAuth } from "@/context/AuthContext"
import {
  SidebarInset,
  SidebarProvider,
} from "@/registry/new-york-v4/ui/sidebar"
import { AppSidebar } from "./components/app-sidebar"
import { SiteHeader } from "./components/site-header"
import { ActiveThemeProvider } from "./components/active-theme"
import { HashLoader } from "react-spinners"
import { FloatingChatButton } from "@/components/messaging/FloatingChatButton"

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
      }  // <-- Ici, on définit la largeur de la sidebar
    >
      <AppSidebar variant="inset" /> {/* Le user sera passé ici aussi si nécessaire */}
      <SidebarInset>
        <SiteHeader />
        <div className="flex flex-1 flex-col p-6 gap-6">
          <Outlet /> {/* <-- Les composants enfants auront accès au contexte */}
        </div>
      </SidebarInset>
      <FloatingChatButton />
    </SidebarProvider>
    </ActiveThemeProvider>
  )
}
