import { useAuth } from "@/context/AuthContext"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Alert, AlertDescription } from "@/registry/new-york-v4/ui/alert"
import { useState, useEffect } from "react"
import { IconEdit, IconCheck, IconX, IconUser, IconMail, IconPhone, IconMapPin, IconCalendar, IconFileText, IconBriefcase, IconHeart, IconCamera, IconCurrencyEuro, IconWorld, IconLink, IconCertificate, IconClock } from "@tabler/icons-react"
import { updateUserProfile, updateMentorProfile } from "@/api/dataService"
import TagInput from "@/components/ui/TagInput"
import api from "@/lib/axios"

export default function DashboardProfile() {
  const { user } = useAuth()
  const [isEditing, setIsEditing] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [formData, setFormData] = useState({
    first_name: "",
    last_name: "",
    //email: "",
    phone: "",
    city: "",
    bio: "",
    date_of_birth: "",
    education_level: "",
    expertise: [] as string[],
    interests: [] as string[],
    profile_picture: null as File | null,
  })
  
  const [mentorData, setMentorData] = useState({
    years_of_experience: 0,
    hourly_rate: 0,
    location: "",
    linked_in_profile: "",
    website: "",
    certifications: "",
    availability: "",
    languages: [] as string[],
  })
  
  const [mentorProfileLoaded, setMentorProfileLoaded] = useState(false)

  useEffect(() => {
    if (user) {
      setFormData({
        first_name: user.first_name || "",
        last_name: user.last_name || "",
        //email: user.email || "",
        phone: user.phone || "",
        city: user.city || "",
        bio: user.bio || "",
        date_of_birth: user.date_of_birth || "",
        education_level: (user as any).education_level || "",
        expertise: (user as any).expertise || [],
        interests: (user as any).interests || [],
        profile_picture: null,
      })
      
      // Fetch mentor profile data if user is a mentor
      if (user.role === 'mentor') {
        fetchMentorProfile()
      }
    }
  }, [user])
  
  const fetchMentorProfile = async () => {
    try {
      const response = await api.get(`/profiles/mentors/?user_id=${user?.id}`)
      if (response.data && response.data.results && response.data.results.length > 0) {
        const mentorProfile = response.data.results[0]
        setMentorData({
          years_of_experience: mentorProfile.years_of_experience || 0,
          hourly_rate: mentorProfile.hourly_rate || 0,
          location: mentorProfile.location || "",
          linked_in_profile: mentorProfile.linked_in_profile || "",
          website: mentorProfile.website || "",
          certifications: mentorProfile.certifications || "",
          availability: mentorProfile.availability || "",
          languages: mentorProfile.languages || [],
        })
      }
      setMentorProfileLoaded(true)
    } catch (error) {
      console.error("Error fetching mentor profile:", error)
      setMentorProfileLoaded(true)
    }
  }

  if (!user) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-muted-foreground">Chargement du profil...</p>
        </div>
      </div>
    )
  }

  const initials = `${user.first_name?.[0] || ''}${user.last_name?.[0] || ''}`.toUpperCase()

  const isProfileIncomplete = !user.is_profile_complete ||
    !user.first_name || !user.last_name || !user.city || !user.bio

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }
  
  const handleMentorInputChange = (field: string, value: any) => {
    setMentorData(prev => ({ ...prev, [field]: value }))
  }

  const handleSave = async () => {
    setIsLoading(true)
    try {
      // Update user profile
      await updateUserProfile(formData)
      
      // Update mentor profile if user is a mentor
      if (user?.role === 'mentor') {
        await updateMentorProfile(mentorData)
      }
      
      setIsEditing(false)
      // Refresh user data
      window.location.reload()
    } catch (error) {
      console.error("Erreur lors de la sauvegarde:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleCancel = () => {
    if (user) {
      setFormData({
        first_name: user.first_name || "",
        last_name: user.last_name || "",
        //email: user.email || "",
        phone: user.phone || "",
        city: user.city || "",
        bio: user.bio || "",
        date_of_birth: user.date_of_birth || "",
        education_level: (user as any).education_level || "",
        expertise: (user as any).expertise || [],
        interests: (user as any).interests || [],
        profile_picture: null,
      })
      
      // Reset mentor data
      if (user.role === 'mentor') {
        fetchMentorProfile()
      }
    }
    setIsEditing(false)
  }

  const educationLevels = [
    { value: 'high_school', label: 'Lycée' },
    { value: 'bachelor', label: 'Licence/Bachelor' },
    { value: 'master', label: 'Master' },
    { value: 'phd', label: 'Doctorat/PhD' },
    { value: 'other', label: 'Autre' }
  ]

  const expertiseSuggestions = [
    'Développement Web', 'Data Science', 'Intelligence Artificielle', 'Marketing Digital',
    'Gestion de Projet', 'Design UX/UI', 'Cybersécurité', 'Finance', 'Entrepreneuriat',
    'Leadership', 'Communication', 'Ressources Humaines', 'Vente', 'Comptabilité'
  ]

  const interestsSuggestions = [
    'Technologie', 'Business', 'Design', 'Marketing', 'Finance', 'Santé',
    'Éducation', 'Art', 'Sport', 'Voyage', 'Cuisine', 'Musique', 'Lecture'
  ]
  
  const languageSuggestions = [
    'Français', 'Anglais', 'Espagnol', 'Allemand', 'Italien', 'Portugais',
    'Arabe', 'Chinois', 'Japonais', 'Russe', 'Coréen'
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8 gap-4">
          <div>
            <h1 className="text-4xl font-bold tracking-tight bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
              Mon Profil
            </h1>
            <p className="text-muted-foreground mt-2">
              Gérez vos informations personnelles et professionnelles
            </p>
          </div>
          <Button
            onClick={() => setIsEditing(!isEditing)}
            variant={isEditing ? "outline" : "default"}
            size="lg"
            className="min-w-[140px]"
          >
            {isEditing ? <IconX className="w-4 h-4 mr-2" /> : <IconEdit className="w-4 h-4 mr-2" />}
            {isEditing ? "Annuler" : "Modifier"}
          </Button>
        </div>

        {/* Alert for incomplete profile */}
        {isProfileIncomplete && (
          <Alert className="mb-6 border-amber-200 bg-amber-50/50">
            <AlertDescription className="text-amber-800">
              <div className="flex items-center gap-2">
                <IconUser className="w-4 h-4" />
                <span className="font-medium">Profil incomplet</span>
              </div>
              <p className="mt-1">
                Votre profil n'est pas complet. Complétez-le pour une meilleure expérience sur la plateforme de mentorat.
              </p>
            </AlertDescription>
          </Alert>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Sidebar - Profile Summary */}
          <div className="lg:col-span-1 space-y-6">
            <Card className="overflow-hidden">
              <div className="bg-gradient-to-br from-primary/10 to-primary/5 p-6">
                <div className="flex flex-col items-center text-center">
                  <div className="relative mb-4">
                    <Avatar className="w-24 h-24 border-4 border-background shadow-lg">
                      <AvatarImage
                        src={formData.profile_picture ? URL.createObjectURL(formData.profile_picture) : (user.profile_picture || undefined)}
                        alt={user.username}
                      />
                      <AvatarFallback className="text-2xl font-semibold bg-primary/10">
                        {initials || user.username[0]?.toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    {isEditing && (
                      <label className="absolute -bottom-1 -right-1 w-8 h-8 bg-primary rounded-full flex items-center justify-center cursor-pointer hover:bg-primary/80 transition-colors shadow-lg">
                        <IconCamera className="w-4 h-4 text-primary-foreground" />
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => e.target.files?.[0] && handleInputChange('profile_picture', e.target.files[0])}
                        />
                      </label>
                    )}
                  </div>
                  <h2 className="text-xl font-bold">{user.first_name} {user.last_name}</h2>
                  <Badge variant="secondary" className="mt-2 capitalize">
                    {user.role}
                  </Badge>
                  <p className="text-sm text-muted-foreground mt-2">{user.city || "Localisation non spécifiée"}</p>
                </div>
              </div>

              <CardContent className="p-6 space-y-4">
                <div className="space-y-3">
                  <div className="flex items-center gap-3 text-sm">
                    <IconMail className="w-4 h-4 text-muted-foreground" />
                    <span className="truncate">{user.email}</span>
                  </div>
                  {user.phone && (
                    <div className="flex items-center gap-3 text-sm">
                      <IconPhone className="w-4 h-4 text-muted-foreground" />
                      <span>{user.phone}</span>
                    </div>
                  )}
                  {user.city && (
                    <div className="flex items-center gap-3 text-sm">
                      <IconMapPin className="w-4 h-4 text-muted-foreground" />
                      <span>{user.city}</span>
                    </div>
                  )}
                  {user.date_of_birth && (
                    <div className="flex items-center gap-3 text-sm">
                      <IconCalendar className="w-4 h-4 text-muted-foreground" />
                      <span>{new Date(user.date_of_birth).toLocaleDateString('fr-FR')}</span>
                    </div>
                  )}
                </div>

                {user.bio && (
                  <div className="pt-4 border-t">
                    <h3 className="font-semibold mb-2 flex items-center gap-2">
                      <IconFileText className="w-4 h-4" />
                      À propos
                    </h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">{user.bio}</p>
                  </div>
                )}

                {/* Skills/Interests Preview */}
                <div className="pt-4 border-t">
                  <h3 className="font-semibold mb-3 flex items-center gap-2">
                    {user.role === 'mentor' ? <IconBriefcase className="w-4 h-4" /> : <IconHeart className="w-4 h-4" />}
                    {user.role === 'mentor' ? 'Domaines d\'expertise' : 'Centres d\'intérêt'}
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {((user as any).expertise || (user as any).interests || []).slice(0, 4).map((item: string, index: number) => (
                      <Badge key={index} variant="outline" className="text-xs">
                        {item}
                      </Badge>
                    ))}
                    {((user as any).expertise || (user as any).interests || []).length > 4 && (
                      <Badge variant="outline" className="text-xs">
                        +{((user as any).expertise || (user as any).interests || []).length - 4}
                      </Badge>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Informations personnelles */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <IconUser className="w-5 h-5" />
                  Informations personnelles
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Prénom</label>
                    <Input
                      value={isEditing ? formData.first_name : user.first_name}
                      onChange={(e) => handleInputChange('first_name', e.target.value)}
                      disabled={!isEditing}
                      placeholder="Votre prénom"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Nom</label>
                    <Input
                      value={isEditing ? formData.last_name : user.last_name}
                      onChange={(e) => handleInputChange('last_name', e.target.value)}
                      disabled={!isEditing}
                      placeholder="Votre nom"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Email</label>
                    <Input
                      value={user.email}
                      //onChange={(e) => handleInputChange('email', e.target.value)}
                      disabled={true}
                      placeholder="votre.email@exemple.com"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Téléphone</label>
                    <Input
                      value={isEditing ? formData.phone : user.phone || ""}
                      onChange={(e) => handleInputChange('phone', e.target.value)}
                      disabled={!isEditing}
                      placeholder={!user.phone && !isEditing ? "Veuillez compléter votre profil pour modifier" : "+225 XX XX XX XX"}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Localisation</label>
                    <Input
                      value={isEditing ? formData.city : user.city || ""}
                      onChange={(e) => handleInputChange('city', e.target.value)}
                      disabled={!isEditing}
                      placeholder={!user.city && !isEditing ? "Veuillez compléter votre profil pour modifier" : "Votre ville"}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Date de naissance</label>
                    <Input
                      type="date"
                      value={isEditing ? formData.date_of_birth : user.date_of_birth || ""}
                      onChange={(e) => handleInputChange('date_of_birth', e.target.value)}
                      disabled={!isEditing}
                      max={new Date().toISOString().split("T")[0]}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Bio</label>
                  <Textarea
                    value={isEditing ? formData.bio : user.bio || ""}
                    onChange={(e) => handleInputChange('bio', e.target.value)}
                    disabled={!isEditing}
                    placeholder={!user.bio && !isEditing ? "Veuillez compléter votre profil pour modifier" : "Parlez-nous de vous..."}
                    rows={4}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Formation et Compétences */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <IconBriefcase className="w-5 h-5" />
                  Formation & Compétences
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Niveau d'études</label>
                  <select
                    className="w-full p-2 border border-border rounded-lg focus:outline-none focus:border-primary disabled:bg-muted disabled:cursor-not-allowed"
                    value={isEditing ? formData.education_level : (user as any).education_level || ""}
                    onChange={(e) => handleInputChange('education_level', e.target.value)}
                    disabled={!isEditing}
                  >
                    <option value="">Sélectionnez votre niveau d'études</option>
                    {educationLevels.map((level) => (
                      <option key={level.value} value={level.value}>
                        {level.label}
                      </option>
                    ))}
                  </select>
                </div>

                {user.role === 'mentor' ? (
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Domaines d'expertise</label>
                    {isEditing ? (
                      <TagInput
                        tags={formData.expertise}
                        onTagsChange={(tags) => handleInputChange('expertise', tags)}
                        suggestions={expertiseSuggestions}
                        placeholder="Ajoutez vos domaines d'expertise..."
                        maxTags={10}
                      />
                    ) : (
                      <div className="flex flex-wrap gap-2">
                        {(user as any).expertise?.map((skill: string, index: number) => (
                          <Badge key={index} variant="secondary">{skill}</Badge>
                        )) || (
                          <p className="text-sm text-muted-foreground italic">
                            {!isEditing ? "Veuillez compléter votre profil pour modifier" : "Aucune expertise ajoutée"}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Centres d'intérêt</label>
                    {isEditing ? (
                      <TagInput
                        tags={formData.interests}
                        onTagsChange={(tags) => handleInputChange('interests', tags)}
                        suggestions={interestsSuggestions}
                        placeholder="Ajoutez vos centres d'intérêt..."
                        maxTags={10}
                      />
                    ) : (
                      <div className="flex flex-wrap gap-2">
                        {(user as any).interests?.map((interest: string, index: number) => (
                          <Badge key={index} variant="secondary">{interest}</Badge>
                        )) || (
                          <p className="text-sm text-muted-foreground italic">
                            {!isEditing ? "Veuillez compléter votre profil pour modifier" : "Aucun centre d'intérêt ajouté"}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
            
            {/* Mentor-specific fields */}
            {user.role === 'mentor' && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <IconBriefcase className="w-5 h-5" />
                    Informations de Mentor
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-sm font-medium flex items-center gap-1">
                        <IconClock size={16} />
                        Années d'expérience
                      </label>
                      <Input
                        type="number"
                        min="0"
                        value={isEditing ? mentorData.years_of_experience : mentorData.years_of_experience || 0}
                        onChange={(e) => handleMentorInputChange('years_of_experience', parseInt(e.target.value))}
                        disabled={!isEditing}
                        placeholder="Années d'expérience"
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <label className="text-sm font-medium flex items-center gap-1">
                        <IconCurrencyEuro size={16} />
                        Tarif horaire
                      </label>
                      <Input
                        type="number"
                        min="0"
                        value={isEditing ? mentorData.hourly_rate : mentorData.hourly_rate || 0}
                        onChange={(e) => handleMentorInputChange('hourly_rate', parseInt(e.target.value))}
                        disabled={!isEditing}
                        placeholder="Tarif horaire (€)"
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <label className="text-sm font-medium flex items-center gap-1">
                        <IconMapPin size={16} />
                        Localisation
                      </label>
                      <Input
                        value={isEditing ? mentorData.location : mentorData.location || ""}
                        onChange={(e) => handleMentorInputChange('location', e.target.value)}
                        disabled={!isEditing}
                        placeholder="Votre localisation"
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <label className="text-sm font-medium flex items-center gap-1">
                        <IconLink size={16} />
                        Profil LinkedIn
                      </label>
                      <Input
                        type="url"
                        value={isEditing ? mentorData.linked_in_profile : mentorData.linked_in_profile || ""}
                        onChange={(e) => handleMentorInputChange('linked_in_profile', e.target.value)}
                        disabled={!isEditing}
                        placeholder="URL de votre profil LinkedIn"
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <label className="text-sm font-medium flex items-center gap-1">
                        <IconWorld size={16} />
                        Site web
                      </label>
                      <Input
                        type="url"
                        value={isEditing ? mentorData.website : mentorData.website || ""}
                        onChange={(e) => handleMentorInputChange('website', e.target.value)}
                        disabled={!isEditing}
                        placeholder="URL de votre site web"
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <label className="text-sm font-medium flex items-center gap-1">
                        <IconCertificate size={16} />
                        Certifications
                      </label>
                      <Textarea
                        value={isEditing ? mentorData.certifications : mentorData.certifications || ""}
                        onChange={(e) => handleMentorInputChange('certifications', e.target.value)}
                        disabled={!isEditing}
                        placeholder="Vos certifications (séparées par des sauts de ligne)"
                        rows={3}
                      />
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <label className="text-sm font-medium flex items-center gap-1">
                      <IconWorld size={16} />
                      Langues parlées
                    </label>
                    {isEditing ? (
                      <TagInput
                        tags={mentorData.languages}
                        onTagsChange={(tags) => handleMentorInputChange('languages', tags)}
                        suggestions={languageSuggestions}
                        placeholder="Ajoutez les langues que vous parlez..."
                        maxTags={5}
                      />
                    ) : (
                      <div className="flex flex-wrap gap-2">
                        {mentorData.languages?.map((language: string, index: number) => (
                          <Badge key={index} variant="secondary">{language}</Badge>
                        )) || (
                          <p className="text-sm text-muted-foreground italic">
                            Aucune langue spécifiée
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                  
                  <div className="space-y-2">
                    <label className="text-sm font-medium flex items-center gap-1">
                      <IconClock size={16} />
                      Disponibilité
                    </label>
                    <Textarea
                      value={isEditing ? mentorData.availability : mentorData.availability || ""}
                      onChange={(e) => handleMentorInputChange('availability', e.target.value)}
                      disabled={!isEditing}
                      placeholder="Décrivez votre disponibilité (jours, heures, etc.)"
                      rows={3}
                    />
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Actions */}
            {isEditing && (
              <Card>
                <CardContent className="pt-6">
                  <div className="flex justify-end gap-3">
                    <Button variant="outline" onClick={handleCancel} disabled={isLoading}>
                      Annuler
                    </Button>
                    <Button onClick={handleSave} disabled={isLoading}>
                      {isLoading ? (
                        <>
                          <div className="w-4 h-4 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin mr-2"></div>
                          Sauvegarde...
                        </>
                      ) : (
                        <>
                          <IconCheck className="w-4 h-4 mr-2" />
                          Enregistrer
                        </>
                      )}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}