import { useState } from "react"
import { useAuth } from "@/context/AuthContext"
import { SidebarProvider, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar"
import AppSidebar from "@/components/AppSidebar"
import DashboardContent from "@/components/dashboard/DashboardContent"

const HomeDashboard = () => {
    const { user } = useAuth()
    const [activeTab, setActiveTab] = useState("dashboard")

    if (!user) {
        return (
            <div className="flex items-center justify-center h-screen">
                <p className="text-muted-foreground">Chargement du tableau de bord...</p>
            </div>
        )
    }

    return (
        <SidebarProvider>
            <AppSidebar activeTab={activeTab} setActiveTab={setActiveTab} />
            <SidebarInset>
                <header className="flex h-16 shrink-0 items-center gap-2 transition-[width,height] ease-linear group-has-[[data-collapsible=icon]]/sidebar-wrapper:h-12">
                    <div className="flex items-center gap-2 px-4">
                        <SidebarTrigger className="-ml-1" />
                        <div className="h-4 w-px bg-sidebar-border" />
                        <div className="flex items-center gap-2">
                            <h1 className="text-lg font-semibold">
                                {activeTab === "dashboard" && "Tableau de bord"}
                                {activeTab === "profile" && "Mon Profil"}
                                {activeTab === "mentees" && "Mes mentorés"}
                                {activeTab === "mentor" && "Mon mentor"}
                                {activeTab === "meetings" && (user?.role === "mentor" ? "Rendez-vous" : "Mes rendez-vous")}
                                {activeTab === "messages" && "Messages"}
                                {activeTab === "resources" && "Ressources"}
                                {activeTab === "analytics" && "Statistiques"}
                                {activeTab === "progress" && "Mes progrès"}
                                {activeTab === "notifications" && "Notifications"}
                                {activeTab === "settings" && "Paramètres"}
                            </h1>
                        </div>
                    </div>
                </header>
                <div className="flex flex-1 flex-col gap-4 p-4 pt-0">
                    <DashboardContent activeTab={activeTab} />
                </div>
            </SidebarInset>
        </SidebarProvider>
    )
}

export default HomeDashboard