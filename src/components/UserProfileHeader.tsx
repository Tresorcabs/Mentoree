import { useAuth } from "@/context/AuthContext"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { LogOut, Settings, User } from "lucide-react"

interface UserProfileHeaderProps {
  isOnline?: boolean
  onProfileClick?: () => void
  onSettingsClick?: () => void
}

export default function UserProfileHeader({ 
  isOnline = true, 
  onProfileClick, 
  onSettingsClick 
}: UserProfileHeaderProps) {
  const { user, logout } = useAuth()

  if (!user) return null

  const initials = `${user.first_name?.[0] || ''}${user.last_name?.[0] || ''}`.toUpperCase()

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="flex items-center gap-3 p-2 rounded-lg hover:bg-sidebar-accent transition-colors">
        <div className="relative">
          <Avatar className="h-8 w-8">
            <AvatarImage src={user.profile_picture || undefined} alt={user.username} />
            <AvatarFallback className="text-xs font-medium">
              {initials || user.username[0]?.toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div className={`absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-white ${
            isOnline ? 'bg-green-500' : 'bg-gray-400'
          }`} />
        </div>
        <div className="flex-1 text-left group-data-[collapsible=icon]:hidden">
          <p className="text-sm font-medium text-sidebar-foreground">
            {user.first_name} {user.last_name}
          </p>
          <p className="text-xs text-sidebar-foreground/70 capitalize">
            {user.role}
          </p>
        </div>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuItem onClick={onProfileClick}>
          <User className="mr-2 h-4 w-4" />
          <span>Profil</span>
        </DropdownMenuItem>
        <DropdownMenuItem onClick={onSettingsClick}>
          <Settings className="mr-2 h-4 w-4" />
          <span>Paramètres</span>
        </DropdownMenuItem>
        <DropdownMenuItem onClick={logout} className="text-red-600">
          <LogOut className="mr-2 h-4 w-4" />
          <span>Déconnexion</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
