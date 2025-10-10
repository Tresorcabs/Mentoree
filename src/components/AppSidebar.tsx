import { useAuth } from "@/context/AuthContext"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarSeparator,
} from "@/components/ui/sidebar"
import UserProfileHeader from "@/components/UserProfileHeader"
import {
  Home,
  Calendar,
  MessageSquare,
  Bell,
  BookOpen,
  Users,
  BarChart3,
  Settings,
  GraduationCap,
  UserCheck,
} from "lucide-react"

interface AppSidebarProps {
  activeTab: string
  setActiveTab: (tab: string) => void
}

export default function AppSidebar({ activeTab, setActiveTab }: AppSidebarProps) {
  const { user } = useAuth()
  const isMentor = user?.role === "mentor"

  // Mock data for badges - in real app, these would come from API
  const notificationCount = 3
  const messageCount = 7
  const resourceCount = 12

  const mentorNavItems = [
    { id: "dashboard", label: "Tableau de bord", icon: Home },
    { id: "mentees", label: "Mes mentorés", icon: Users },
    { id: "meetings", label: "Rendez-vous", icon: Calendar },
    { id: "messages", label: "Messages", icon: MessageSquare, badge: messageCount },
    { id: "resources", label: "Ressources", icon: BookOpen, badge: resourceCount },
    { id: "analytics", label: "Statistiques", icon: BarChart3 },
    { id: "notifications", label: "Notifications", icon: Bell, badge: notificationCount },
  ]

  const menteeNavItems = [
    { id: "dashboard", label: "Tableau de bord", icon: Home },
    { id: "mentor", label: "Mon mentor", icon: UserCheck },
    { id: "meetings", label: "Mes rendez-vous", icon: Calendar },
    { id: "messages", label: "Messages", icon: MessageSquare, badge: messageCount },
    { id: "resources", label: "Ressources", icon: BookOpen, badge: resourceCount },
    { id: "progress", label: "Mes progrès", icon: GraduationCap },
    { id: "notifications", label: "Notifications", icon: Bell, badge: notificationCount },
  ]

  const navItems = isMentor ? mentorNavItems : menteeNavItems

  return (
    <Sidebar variant="inset">
      <SidebarHeader>
        <div className="flex items-center gap-2 px-2 py-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <GraduationCap className="h-4 w-4" />
          </div>
          <div className="grid flex-1 text-left text-sm leading-tight">
            <span className="truncate font-semibold">Mentorée</span>
            <span className="truncate text-xs text-muted-foreground">
              Plateforme de mentorat
            </span>
          </div>
        </div>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Navigation</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => (
                <SidebarMenuItem key={item.id}>
                  <SidebarMenuButton
                    isActive={activeTab === item.id}
                    onClick={() => setActiveTab(item.id)}
                  >
                    <item.icon />
                    <span>{item.label}</span>
                  </SidebarMenuButton>
                  {item.badge && item.badge > 0 && (
                    <SidebarMenuBadge>{item.badge}</SidebarMenuBadge>
                  )}
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarSeparator />

        <SidebarGroup>
          <SidebarGroupLabel>Paramètres</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton
                  isActive={activeTab === "settings"}
                  onClick={() => setActiveTab("settings")}
                >
                  <Settings />
                  <span>Paramètres</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter>
        <UserProfileHeader 
          onProfileClick={() => setActiveTab("profile")}
          onSettingsClick={() => setActiveTab("settings")}
        />
      </SidebarFooter>
    </Sidebar>
  )
}
