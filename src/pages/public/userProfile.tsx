import { useAuth } from "@/context/AuthContext"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

interface UserProfileProps {
  inDashboard?: boolean
}

export default function UserProfile({ inDashboard = false }: UserProfileProps) {
  const { user } = useAuth()

  if (!user) {
    return (
      <div className="flex items-center justify-center h-96">
        <p className="text-muted-foreground">Chargement du profil...</p>
      </div>
    )
  }

  const initials = `${user.first_name?.[0] || ''}${user.last_name?.[0] || ''}`.toUpperCase()

  const containerClass = inDashboard 
    ? "space-y-6" 
    : "container mx-auto py-6 space-y-6"

  return (
    <div className={containerClass}>
      {!inDashboard && (
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Mon Profil</h1>
          <p className="text-muted-foreground">Gérez vos informations personnelles</p>
        </div>
      )}
      
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Sidebar */}
          <Card className="md:col-span-1">
            <CardContent className="p-6 flex flex-col items-center">
              <Avatar className="w-28 h-28 mb-4">
                <AvatarImage src={user?.profile_picture || undefined} alt={user?.username} />
                <AvatarFallback className="text-2xl font-medium">
                  {initials || user.username[0]?.toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <h2 className="text-lg font-semibold">{user?.first_name} {user?.last_name}</h2>
              <p className="text-sm text-muted-foreground capitalize">{user?.role}</p>
              <p className="text-sm text-muted-foreground">{user?.city}</p>

              <div className="w-full mt-6 space-y-3 text-sm">
                <p><span className="font-medium">Email:</span> {user?.email}</p>
                <p><span className="font-medium">Téléphone:</span> {user?.phone || "-"}</p>
                <p><span className="font-medium">Localisation:</span> {user?.city || "-"}</p>
              </div>

              {user?.bio && (
                <div className="mt-6 w-full">
                  <h3 className="font-medium mb-2">À propos</h3>
                  <p className="text-sm text-muted-foreground">{user?.bio}</p>
                </div>
              )}

              <div className="mt-6 w-full">
                <h3 className="font-medium mb-2">Compétences</h3>
                <div className="flex flex-wrap gap-2">
                  {["JavaScript", "React", "UI Design"].map((skill, i) => (
                    <Badge key={i} variant="secondary">{skill}</Badge>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Main content */}
          <div className="md:col-span-2 space-y-6">
            {/* Informations personnelles */}
            <Card>
              <CardHeader>
                <CardTitle>Informations personnelles</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input placeholder="Prénom" defaultValue={user?.first_name} />
                  <Input placeholder="Nom" defaultValue={user?.last_name} />
                  <Input placeholder="Email" defaultValue={user?.email} />
                  <Input placeholder="Téléphone" defaultValue={user?.phone || ""} />
                  <Input placeholder="Localisation" defaultValue={user?.city || ""} />
                  <Input placeholder="Rôle" defaultValue={user?.role} disabled />
                </div>
                <div className="mt-4">
                  <Textarea placeholder="Bio" defaultValue={user?.bio || ""} />
                </div>
                <div className="flex justify-end gap-3 mt-4">
                  <Button variant="outline">Annuler</Button>
                  <Button>Enregistrer</Button>
                </div>
              </CardContent>
            </Card>

            {/* Parcours & Objectifs */}
            <Card>
              <CardHeader>
                <CardTitle>Parcours & Objectifs</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input placeholder="Formation actuelle" />
                  <Input placeholder="Objectif carrière" />
                </div>
                <div className="mt-6">
                  <h4 className="font-medium mb-2">Projets récents</h4>
                  <div className="flex flex-col gap-3">
                    <div className="flex items-center justify-between border rounded-lg p-3">
                      <p className="text-sm">Plateforme de tutorat</p>
                      <Button size="sm" variant="outline">Voir</Button>
                    </div>
                    <div className="flex items-center justify-between border rounded-lg p-3">
                      <p className="text-sm">App mobile de gestion</p>
                      <Button size="sm" variant="outline">Voir</Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    )
  }
