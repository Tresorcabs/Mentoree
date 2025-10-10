'use client'

import { useState, useEffect } from 'react'
import { ChartAreaInteractive } from "./components/chart-area-interactive"
import { DataTable } from "./components/data-table"
import { SectionCards } from "./components/section-cards"
import { ResourcesTab } from "./components/resources-tab"
import { useAuth } from '@/context/AuthContext'
import api from '@/lib/axios'
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/registry/new-york-v4/ui/tabs"

interface DashboardData {
  cards: {
    goals_achieved?: string;
    total_hours?: string;
    avg_feedback?: number;
    global_progress?: number;
    active_mentees?: number;
    sessions_this_month?: number;
    global_impact?: number;
  };
  chart: Array<{
    week: string;
    progress?: number;
    sessions?: number;
    hours?: number;
  }>;
  table: Array<any>;
}

export default function Page() {
  const { user } = useAuth()
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchDashboardData = async () => {
      if (!user) return

      try {
        setLoading(true)
        const endpoint = user.role === 'mentor' ? 'dashboard/mentor/' : 'dashboard/mentee/'
        const response = await api.get(endpoint)
        setDashboardData(response.data)
      } catch (err) {
        console.error('Error fetching dashboard data:', err)
        setError('Failed to load dashboard data')
      } finally {
        setLoading(false)
      }
    }

    fetchDashboardData()
  }, [user])

  if (loading) {
    return (
      <div className="@container/main flex flex-1 flex-col gap-2">
        <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
          <div className="text-center">Loading dashboard...</div>
        </div>
      </div>
    )
  }

  if (error || !dashboardData) {
    return (
      <div className="@container/main flex flex-1 flex-col gap-2">
        <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
          <div className="text-center text-red-500">{error || 'No data available'}</div>
        </div>
      </div>
    )
  }

  // Transform data for components
  const cardsData = user?.role === 'mentor' ? {
    title1: "Mentorés actifs",
    value1: dashboardData.cards.active_mentees?.toString() || '0',
    trend1: "+12%",
    desc1: "Nouveaux mentorés",
    title2: "Sessions réalisées",
    value2: dashboardData.cards.sessions_this_month?.toString() || '0',
    trend2: "+8%",
    desc2: "Ce mois-ci",
    title3: "Feedbacks reçus",
    value3: dashboardData.cards.avg_feedback?.toFixed(1) + '/5' || '0/5',
    trend3: "+5%",
    desc3: "Moyenne globale",
    title4: "Impact global",
    value4: dashboardData.cards.global_impact?.toFixed(1) + '%' || '0%',
    trend4: "+15%",
    desc4: "Score d'impact"
  } : {
    title1: "Objectifs atteints",
    value1: dashboardData.cards.goals_achieved || '0/0',
    trend1: "+20%",
    desc1: "Objectifs complétés",
    title2: "Heures de mentorat",
    value2: dashboardData.cards.total_hours?.toString() + 'h' || '0h',
    trend2: "+10%",
    desc2: "Temps total",
    title3: "Feedback moyen",
    value3: dashboardData.cards.avg_feedback?.toFixed(1) + '/5' || '0/5',
    trend3: "+3%",
    desc3: "Évaluation reçue",
    title4: "Progression globale",
    value4: dashboardData.cards.global_progress?.toFixed(1) + '%' || '0%',
    trend4: "+25%",
    desc4: "Taux d'avancement"
  }

  return (
    <div className="@container/main flex flex-1 flex-col gap-2">
      <Tabs defaultValue="overview" className="flex flex-1 flex-col gap-4 py-4 md:gap-6 md:py-6">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="resources">Resources</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="flex flex-1 flex-col gap-4">
          <SectionCards cards={cardsData} />
          <div className="px-4 lg:px-6">
            <ChartAreaInteractive
              chartData={dashboardData.chart.map(item => ({
                date: item.week,
                value: user?.role === 'mentor' ? (item.sessions || 0) : (item.progress || 0)
              }))}
              title={user?.role === 'mentor' ? 'Sessions Activity' : 'Progress Evolution'}
              description={user?.role === 'mentor' ? 'Weekly sessions count' : 'Weekly progress tracking'}
            />
          </div>
          <div className="px-4 lg:px-6">
            <div className="rounded-lg border">
              <table className="w-full">
                <thead className="bg-muted">
                  <tr>
                    {user?.role === 'mentee' ? (
                      <>
                        <th className="p-4 text-left">Objectif</th>
                        <th className="p-4 text-left">Statut</th>
                        <th className="p-4 text-left">Progression</th>
                        <th className="p-4 text-left">Mentor</th>
                        <th className="p-4 text-left">Date limite</th>
                      </>
                    ) : (
                      <>
                        <th className="p-4 text-left">Mentoré</th>
                        <th className="p-4 text-left">Objectif principal</th>
                        <th className="p-4 text-left">Statut</th>
                        <th className="p-4 text-left">Dernière session</th>
                        <th className="p-4 text-left">Satisfaction</th>
                      </>
                    )}
                  </tr>
                </thead>
                <tbody>
                  {dashboardData.table.map((item: any, index: number) => (
                    <tr key={index} className="border-t">
                      {user?.role === 'mentee' ? (
                        <>
                          <td className="p-4">{item.title}</td>
                          <td className="p-4">
                            <span className={`px-2 py-1 rounded text-sm ${
                              item.is_completed ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                            }`}>
                              {item.is_completed ? 'Terminé' : 'En cours'}
                            </span>
                          </td>
                          <td className="p-4">{item.progress}%</td>
                          <td className="p-4">{item.mentor__first_name} {item.mentor__last_name}</td>
                          <td className="p-4">{item.due_date ? new Date(item.due_date).toLocaleDateString() : 'N/A'}</td>
                        </>
                      ) : (
                        <>
                          <td className="p-4">{item.mentee__first_name} {item.mentee__last_name}</td>
                          <td className="p-4">Objectif principal</td>
                          <td className="p-4">
                            <span className="px-2 py-1 rounded text-sm bg-blue-100 text-blue-800">
                              Actif
                            </span>
                          </td>
                          <td className="p-4">{item.last_session ? new Date(item.last_session).toLocaleDateString() : 'N/A'}</td>
                          <td className="p-4">{item.avg_satisfaction ? `${item.avg_satisfaction}/5` : 'N/A'}</td>
                        </>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="resources" className="flex flex-1 flex-col gap-4">
          <ResourcesTab />
        </TabsContent>
      </Tabs>
    </div>
  )
}
