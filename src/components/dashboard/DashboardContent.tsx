import { useAuth } from "@/context/AuthContext"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import UserProfile from "@/pages/public/userProfile"
import MessagingPage from "@/pages/dashboard/MessagingPage"
import MeetingsPage from "@/pages/dashboard/MeetingsPage"
import {
  Calendar,
  Users,
  BookOpen,
  TrendingUp,
  Clock,
  CheckCircle,
  AlertCircle,
  MessageSquare,
} from "lucide-react"

interface DashboardContentProps {
  activeTab: string
}

export default function DashboardContent({ activeTab }: DashboardContentProps) {
  const { user } = useAuth()
  const isMentor = user?.role === "mentor"

  const renderDashboardOverview = () => (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">
          Bonjour, {user?.first_name} 👋
        </h1>
        <p className="text-muted-foreground">
          {isMentor 
            ? "Voici un aperçu de vos activités de mentorat"
            : "Voici un aperçu de votre parcours de mentorat"
          }
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {isMentor ? (
          <>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Mentorés actifs</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">12</div>
                <p className="text-xs text-muted-foreground">+2 ce mois-ci</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Sessions ce mois</CardTitle>
                <Calendar className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">24</div>
                <p className="text-xs text-muted-foreground">+12% vs mois dernier</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Ressources créées</CardTitle>
                <BookOpen className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">8</div>
                <p className="text-xs text-muted-foreground">+3 cette semaine</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Note moyenne</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">4.8</div>
                <p className="text-xs text-muted-foreground">⭐ Excellent</p>
              </CardContent>
            </Card>
          </>
        ) : (
          <>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Sessions complétées</CardTitle>
                <CheckCircle className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">18</div>
                <p className="text-xs text-muted-foreground">+3 cette semaine</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Heures de mentorat</CardTitle>
                <Clock className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">42h</div>
                <p className="text-xs text-muted-foreground">+8h ce mois-ci</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Objectifs atteints</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">7/10</div>
                <p className="text-xs text-muted-foreground">70% de réussite</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Prochaine session</CardTitle>
                <Calendar className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">2j</div>
                <p className="text-xs text-muted-foreground">Vendredi 14h00</p>
              </CardContent>
            </Card>
          </>
        )}
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-4">
          <CardHeader>
            <CardTitle>Activités récentes</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[
                {
                  title: isMentor ? "Session avec Marie Dubois" : "Session avec Jean Martin",
                  time: "Il y a 2 heures",
                  status: "completed",
                  description: isMentor ? "Révision des concepts React" : "Apprentissage des hooks React"
                },
                {
                  title: isMentor ? "Nouvelle ressource ajoutée" : "Ressource consultée",
                  time: "Il y a 1 jour",
                  status: "new",
                  description: "Guide complet sur TypeScript"
                },
                {
                  title: isMentor ? "Session avec Paul Martin" : "Objectif atteint",
                  time: "Il y a 2 jours",
                  status: "completed",
                  description: isMentor ? "Préparation entretien technique" : "Maîtrise des bases JavaScript"
                }
              ].map((activity, index) => (
                <div key={index} className="flex items-center space-x-4">
                  <div className={`h-2 w-2 rounded-full ${
                    activity.status === 'completed' ? 'bg-green-500' : 'bg-blue-500'
                  }`} />
                  <div className="flex-1 space-y-1">
                    <p className="text-sm font-medium leading-none">{activity.title}</p>
                    <p className="text-sm text-muted-foreground">{activity.description}</p>
                  </div>
                  <div className="text-xs text-muted-foreground">{activity.time}</div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
        
        <Card className="col-span-3">
          <CardHeader>
            <CardTitle>Actions rapides</CardTitle>
            <CardDescription>Raccourcis vers vos actions fréquentes</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            {isMentor ? (
              <>
                <Button className="w-full justify-start" variant="outline">
                  <Calendar className="mr-2 h-4 w-4" />
                  Planifier une session
                </Button>
                <Button className="w-full justify-start" variant="outline">
                  <BookOpen className="mr-2 h-4 w-4" />
                  Créer une ressource
                </Button>
                <Button className="w-full justify-start" variant="outline">
                  <MessageSquare className="mr-2 h-4 w-4" />
                  Contacter un mentoré
                </Button>
              </>
            ) : (
              <>
                <Button className="w-full justify-start" variant="outline">
                  <Calendar className="mr-2 h-4 w-4" />
                  Réserver une session
                </Button>
                <Button className="w-full justify-start" variant="outline">
                  <MessageSquare className="mr-2 h-4 w-4" />
                  Contacter mon mentor
                </Button>
                <Button className="w-full justify-start" variant="outline">
                  <BookOpen className="mr-2 h-4 w-4" />
                  Consulter les ressources
                </Button>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )

  const renderPlaceholderContent = (title: string, description: string) => (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
        <p className="text-muted-foreground">{description}</p>
      </div>
      <Card>
        <CardContent className="flex items-center justify-center h-64">
          <div className="text-center">
            <AlertCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-lg font-medium">Contenu en développement</p>
            <p className="text-sm text-muted-foreground">Cette section sera bientôt disponible</p>
          </div>
        </CardContent>
      </Card>
    </div>
  )

  switch (activeTab) {
    case "dashboard":
      return renderDashboardOverview()
    case "profile":
      return <UserProfile inDashboard={true} />
    case "mentees":
      return renderPlaceholderContent("Mes mentorés", "Gérez vos relations de mentorat")
    case "mentor":
      return renderPlaceholderContent("Mon mentor", "Votre relation de mentorat")
    case "meetings":
      return <MeetingsPage />
    case "messages":
      return <MessagingPage />
    case "resources":
      return renderPlaceholderContent("Ressources", "Accédez aux ressources d'apprentissage")
    case "analytics":
      return renderPlaceholderContent("Statistiques", "Analysez vos performances de mentorat")
    case "progress":
      return renderPlaceholderContent("Mes progrès", "Suivez votre évolution")
    case "notifications":
      return renderPlaceholderContent("Notifications", "Restez informé des dernières actualités")
    case "settings":
      return renderPlaceholderContent("Paramètres", "Configurez votre compte et vos préférences")
    default:
      return renderDashboardOverview()
  }
}
