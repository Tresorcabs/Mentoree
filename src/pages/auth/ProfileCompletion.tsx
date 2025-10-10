'use client'

import * as React from 'react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

// Components
import Stepper from '@/components/ui/Stepper'
import TagInput from '@/components/ui/TagInput'


// Icons and images
import { User, BookOpen, Briefcase, Upload, Camera, FileText, GraduationCap, Target, Heart } from "lucide-react";
//import { Icon } from "@iconify/react"
import FormImage from "@/assets/Mentorship-login.jpg"
import { useAuth } from '@/context/AuthContext'
import {completeProfile, updateMentorProfile, updateMenteeProfile} from "@/api/dataService"

interface InputProps {
  label?: string;
  placeholder?: string;
  icon?: React.ReactNode;
  type?: string;
  required?: boolean;
  error?: string;
  [key: string]: any;
}

interface SelectProps {
  label?: string;
  placeholder?: string;
  icon?: React.ReactNode;
  options: { value: string; label: string }[];
  required?: boolean;
  error?: string;
  [key: string]: any;
}

const AppInput = (props: InputProps) => {
  const { label, placeholder, icon, type, required, error, ...rest } = props;
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [isHovering, setIsHovering] = useState(false);

  const handleMouseMove = (e: React.MouseEvent) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setMousePosition({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    });
  };

  return (
    <div className="w-full min-w-[200px] relative">
      {label && (
        <label className='block mb-2 text-sm text-foreground'>
          {label}
          {required && <span className="text-destructive ml-1">*</span>}
        </label>
      )}
      <div className="relative w-full">
        <textarea
          className={`peer relative z-10 border-2 min-h-[100px] w-full rounded-lg bg-background px-4 py-3 text-foreground font-normal outline-none transition-all duration-200 ease-in-out focus:border-primary focus:bg-card placeholder:text-muted-foreground placeholder:font-normal resize-none ${
            error ? 'border-destructive' : 'border-border'
          } ${icon ? 'pr-12' : ''}`}
          placeholder={placeholder}
          onMouseMove={handleMouseMove}
          onMouseEnter={() => setIsHovering(true)}
          onMouseLeave={() => setIsHovering(false)}
          {...rest}
        />
        {isHovering && !error && (
          <>
            <div
              className="absolute pointer-events-none top-0 left-0 right-0 h-[2px] z-20 rounded-t-lg overflow-hidden"
              style={{
                background: `radial-gradient(30px circle at ${mousePosition.x}px 0px, hsl(var(--primary)) 0%, transparent 70%)`,
              }}
            />
            <div
              className="absolute pointer-events-none bottom-0 left-0 right-0 h-[2px] z-20 rounded-b-lg overflow-hidden"
              style={{
                background: `radial-gradient(30px circle at ${mousePosition.x}px 2px, hsl(var(--primary)) 0%, transparent 70%)`,
              }}
            />
          </>
        )}

        {icon && (
          <div className="absolute right-3 top-4 z-20 text-muted-foreground pointer-events-none">
            {icon}
          </div>
        )}
      </div>
      {error && (
        <p className="text-destructive text-xs mt-1">{error}</p>
      )}
    </div>
  )
}

const AppSelect = (props: SelectProps) => {
  const { label, placeholder, icon, options, required, error, ...rest } = props;
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [isHovering, setIsHovering] = useState(false);

  const handleMouseMove = (e: React.MouseEvent) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setMousePosition({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    });
  };

  return (
    <div className="w-full min-w-[200px] relative">
      {label && (
        <label className='block mb-2 text-sm text-foreground'>
          {label}
          {required && <span className="text-destructive ml-1">*</span>}
        </label>
      )}
      <div className="relative w-full">
        <select
          className={`peer relative z-10 border-2 h-14 w-full rounded-lg bg-background px-4 py-3 text-foreground font-normal outline-none transition-all duration-200 ease-in-out focus:border-primary focus:bg-card ${
            error ? 'border-destructive' : 'border-border'
          } ${icon ? 'pr-12' : ''}`}
          onMouseMove={handleMouseMove}
          onMouseEnter={() => setIsHovering(true)}
          onMouseLeave={() => setIsHovering(false)}
          {...rest}
        >
          <option value="" disabled>{placeholder}</option>
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        {isHovering && !error && (
          <>
            <div
              className="absolute pointer-events-none top-0 left-0 right-0 h-[2px] z-20 rounded-t-lg overflow-hidden"
              style={{
                background: `radial-gradient(30px circle at ${mousePosition.x}px 0px, hsl(var(--primary)) 0%, transparent 70%)`,
              }}
            />
            <div
              className="absolute pointer-events-none bottom-0 left-0 right-0 h-[2px] z-20 rounded-b-lg overflow-hidden"
              style={{
                background: `radial-gradient(30px circle at ${mousePosition.x}px 2px, hsl(var(--primary)) 0%, transparent 70%)`,
              }}
            />
          </>
        )}

        {icon && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2 z-20 text-muted-foreground pointer-events-none">
            {icon}
          </div>
        )}
      </div>
      {error && (
        <p className="text-destructive text-xs mt-1">{error}</p>
      )}
    </div>
  )
}

const FileUpload = ({ label, accept, icon, onFileSelect, required, error }: {
  label: string;
  accept: string;
  icon: React.ReactNode;
  onFileSelect: (file: File | null) => void;
  required?: boolean;
  error?: string;
}) => {
  const [dragOver, setDragOver] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const handleFileSelect = (file: File) => {
    setSelectedFile(file);
    onFileSelect(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      handleFileSelect(files[0]);
    }
  };

  return (
    <div className="w-full">
      <label className='block mb-2 text-sm text-foreground'>
        {label}
        {required && <span className="text-destructive ml-1">*</span>}
      </label>
      <div
        className={`border-2 border-dashed rounded-lg p-6 text-center transition-all duration-200 ${
          dragOver ? 'border-primary bg-primary/5' : error ? 'border-destructive' : 'border-border'
        } hover:border-primary hover:bg-primary/5`}
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
      >
        <div className="flex flex-col items-center gap-3">
          <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
            {icon}
          </div>
          {selectedFile ? (
            <div className="text-center">
              <p className="text-sm font-medium text-foreground">{selectedFile.name}</p>
              <p className="text-xs text-muted-foreground">
                {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
              </p>
            </div>
          ) : (
            <div className="text-center relative">
              <p className="text-sm font-medium text-foreground">
                Glissez-déposez votre fichier ici
              </p>
              <p className="text-xs text-muted-foreground">ou cliquez ici pour parcourir</p>

              <input
                type="file"
                accept={accept}
                onChange={(e) => e.target.files?.[0] && handleFileSelect(e.target.files[0])}
                className="absolute inset-0 w-full  opacity-0 cursor-pointer"
              />
            </div>
          )}
        </div>
        
      </div>
      {error && (
        <p className="text-destructive text-xs mt-1">{error}</p>
      )}
    </div>
  );
};

const DatePickerInput = ({ label, value, onChange, error }: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
}) => {
  return (
    <div className="w-full">
      <label className='block mb-2 text-sm text-foreground'>{label}</label>
      <input
        type="date"
        value={value}
        max={new Date().toISOString().split("T")[0]} // Prevent future dates
        onChange={(e) => onChange(e.target.value)}
        className={`w-full p-2 border-2 border-border rounded-lg focus:outline-none focus:border-primary ${
          error ? 'border-destructive' : ''
        }`}
      />
      {error && (
        <p className="text-destructive text-xs mt-1">{error}</p>
      )}
    </div>
  );  
}


const Page = () => {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);
  //const [userRole] = useState('mentor'); // This would come from registration data
  
  const [formData, setFormData] = useState({
    profile_picture: null as File | null,
    date_of_birth: '',
    bio: '',
    education_level: '',
    expertise: [] as string[],
    interests: [] as string[],
    cv: null as File | null,
    // Step 2 fields
    professional_experience: '',
    years_of_experience: '',
    motivation: '',
    weekly_availability: '',
    career_goals: '',
    mentoring_areas: '',
    mentor_expectations: '',
    session_availability: '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false)

  const steps = [
    { id: 1, title: 'Profil', description: 'Informations personnelles' },
    { id: 2, title: 'Questions', description: 'Questionnaire personnalisé' }
  ];

  const educationLevels = [
    { value: 'high_school', label: 'Lycée' },
    { value: 'bachelor', label: 'Licence/Bachelor' },
    { value: 'master', label: 'Master' },
    { value: 'phd', label: 'Doctorat/PhD' },
    { value: 'other', label: 'Autre' }
  ];

  const expertiseSuggestions = [
    'Développement Web', 'Data Science', 'Intelligence Artificielle', 'Marketing Digital',
    'Gestion de Projet', 'Design UX/UI', 'Cybersécurité', 'Finance', 'Entrepreneuriat',
    'Leadership', 'Communication', 'Ressources Humaines', 'Vente', 'Comptabilité'
  ];

  const interestsSuggestions = [
    'Technologie', 'Business', 'Design', 'Marketing', 'Finance', 'Santé',
    'Éducation', 'Art', 'Sport', 'Voyage', 'Cuisine', 'Musique', 'Lecture'
  ];

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const handleNext = async () => {
    if (currentStep === 1) {
      // Complete profile after step 1
      setIsLoading(true)
      try {
        const dataToSend = {
          ...formData,
        };
        const response = await completeProfile(dataToSend);
        console.log('Profile completed successfully :', response);
        if(response.status === 200){
          setCurrentStep(2); // Move to step 2 after successful completion
          setIsLoading(false)
        }
      } catch (error) {
        console.error('Error completing profile :', error);
        // Stay on step 1 if there's an error
        return;
      }
    } else if (currentStep === 2) {
      // Save step 2 data
      setIsLoading(true)
      try {
        if (user?.role === 'mentor') {
          const mentorData = {
            years_of_experience: parseInt(formData.years_of_experience) || 0,
            certifications: formData.professional_experience,
            availability: formData.weekly_availability,
          };
          await updateMentorProfile(mentorData);
        } else {
          // For mentees, update mentee profile with additional info
          const menteeData = {
            goals: formData.career_goals,
            skills: formData.mentoring_areas,
          };
          await updateMenteeProfile(menteeData);
        }
        console.log('Step 2 data saved successfully');
        navigate('/dashboard');
      } catch (error) {
        console.error('Error saving step 2 data :', error);
        // Stay on step 2 if there's an error
        setIsLoading(false)
        return;
      }
      setIsLoading(false)
    }
  };

  const handleSkip = () => {
    navigate('/dashboard');
  };

  const { user } = useAuth();

  const renderStep1 = () => (
    <div className="grid gap-6">
      <h2 className="text-2xl font-bold text-foreground mb-4">{user?.last_name || 'Utilisateur'}, complétez votre profil</h2>
      
      {/* Profile Picture */}
      <div className="flex flex-col items-center gap-4">
        <div className="relative">
          <div className="w-24 h-24 bg-primary/10 rounded-full flex items-center justify-center overflow-hidden">
            {formData.profile_picture ? (
              <img 
                src={URL.createObjectURL(formData.profile_picture)} 
                alt="Profile" 
                className="w-full h-full object-cover"
              />
            ) : (
              <User size={32} className="text-primary" />
            )}
          </div>
          <label className="absolute -bottom-0 -right-1 w-8 h-8 bg-primary rounded-full flex items-center justify-center cursor-pointer hover:bg-primary/80 transition-colors">
            <Camera size={16} className="text-primary-foreground" />
            <input
              type="file"
              accept="image/*"
              onChange={(e) => e.target.files?.[0] && handleInputChange('profile_picture', e.target.files[0])}
              className="hidden"
            />
          </label>
        </div>
        <p className="text-sm text-muted-foreground">Photo de profil (optionnel)</p>
      </div>


      {/* Date de naissance */}
      <div className="grid gap-2">
        <DatePickerInput
          label="Date de naissance"
          value={formData.date_of_birth}
          onChange={(value) => handleInputChange('date_of_birth', value)}
          error={errors.date_of_birth}
        />
      </div>

      {/* Bio */}
      <AppInput
        label="Bio"
        placeholder="Parlez-nous de vous en quelques mots..."
        icon={<FileText size={20} />}
        value={formData.bio}
        onChange={(e: { target: { value: any } }) => handleInputChange('bio', e.target.value)}
        error={errors.bio}
      />

      {/* Education Level */}
      <AppSelect
        label="Niveau d'études"
        placeholder="Sélectionnez votre niveau d'études"
        icon={<GraduationCap size={20} className='mr-2'/>}
        options={educationLevels}
        value={formData.education_level}
        onChange={(e: { target: { value: any } }) => handleInputChange('educationLevel', e.target.value)}
        error={errors.educationLevel}
      />

      {/* Expertise or Interests based on role */}
      {user?.role === 'mentor' ? (
        <TagInput
          label="Domaines d'expertise"
          placeholder="Ajoutez vos domaines d'expertise..."
          icon={<Briefcase size={20} />}
          tags={formData.expertise}
          onTagsChange={(tags) => handleInputChange('expertise', tags)}
          suggestions={expertiseSuggestions}
          maxTags={8}
        />
      ) : (
        <TagInput
          label="Centres d'intérêts"
          placeholder="Ajoutez vos centres d'intérêts..."
          icon={<Heart size={20} />}
          tags={formData.interests}
          onTagsChange={(tags) => handleInputChange('interests', tags)}
          suggestions={interestsSuggestions}
          maxTags={8}
        />
      )}

      {/* CV Upload for mentees */}
      {user?.role === 'mentee' && (
        <FileUpload
          label="CV (optionnel)"
          accept=".pdf,.doc,.docx"
          icon={<Upload size={24} className="text-primary" />}
          onFileSelect={(file) => handleInputChange('cv', file)}
          error={errors.cv}
        />
      )}
    </div>
  );

  const renderStep2 = () => (
    <div className="grid gap-6">
      <h2 className="text-2xl font-bold text-foreground mb-4">
        {user?.role === 'mentor' ? 'Questions pour mentors' : 'Questions pour mentorés'}
      </h2>
      
      {user?.role === 'mentor' ? (
        <div className="grid gap-6">
          <AppInput
            label="Quelle est votre expérience professionnelle principale ?"
            placeholder="Décrivez votre parcours professionnel..."
            icon={<Briefcase size={20} />}
            value={formData.professional_experience}
            onChange={(e: { target: { value: any } }) => handleInputChange('professional_experience', e.target.value)}
          />
          <AppInput
            label="Combien d'années d'expérience avez-vous dans votre domaine ?"
            placeholder="Ex: 5 ans en développement web..."
            icon={<Target size={20} />}
            value={formData.years_of_experience}
            onChange={(e: { target: { value: any } }) => handleInputChange('years_of_experience', e.target.value)}
          />
          <AppInput
            label="Qu'est-ce qui vous motive à devenir mentor ?"
            placeholder="Partagez votre motivation..."
            icon={<Heart size={20} />}
            value={formData.motivation}
            onChange={(e: { target: { value: any } }) => handleInputChange('motivation', e.target.value)}
          />
          <AppInput
            label="Combien de temps pouvez-vous consacrer au mentoring par semaine ?"
            placeholder="Ex: 2-3 heures par semaine..."
            icon={<BookOpen size={20} />}
            value={formData.weekly_availability}
            onChange={(e: { target: { value: any } }) => handleInputChange('weekly_availability', e.target.value)}
          />
        </div>
      ) : (
        <div className="grid gap-6">
          <AppInput
            label="Quels sont vos objectifs de carrière ?"
            placeholder="Décrivez vos aspirations professionnelles..."
            icon={<Target size={20} />}
            value={formData.career_goals}
            onChange={(e: { target: { value: any } }) => handleInputChange('career_goals', e.target.value)}
          />
          <AppInput
            label="Dans quels domaines souhaitez-vous être mentoré ?"
            placeholder="Ex: développement de carrière, compétences techniques..."
            icon={<BookOpen size={20} />}
            value={formData.mentoring_areas}
            onChange={(e: { target: { value: any } }) => handleInputChange('mentoring_areas', e.target.value)}
          />
          <AppInput
            label="Qu'attendez-vous de votre mentor ?"
            placeholder="Décrivez vos attentes..."
            icon={<Heart size={20} />}
            value={formData.mentor_expectations}
            onChange={(e: { target: { value: any } }) => handleInputChange('mentor_expectations', e.target.value)}
          />
          <AppInput
            label="Quelle est votre disponibilité pour les sessions de mentoring ?"
            placeholder="Ex: weekends, soirées..."
            icon={<Briefcase size={20} />}
            value={formData.session_availability}
            onChange={(e: { target: { value: any } }) => handleInputChange('session_availability', e.target.value)}
          />
        </div>
      )}
    </div>
  );

  return (
    <div className="min-h-screen w-full bg-background flex flex-col gap-16">
      {/* Header with Stepper */}
      <div className="bg-card border-b border-border px-6 py-8">
        <div className="max-w-4xl mx-auto">
          <Stepper steps={steps} currentStep={currentStep} />
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex items-center justify-center px-4 mb-16">
        <div className='bg-card border border-border rounded-xl shadow-lg w-full max-w-6xl flex justify-between min-h-[600px] overflow-hidden'>
          <div className='w-full lg:w-1/2 px-6 lg:px-12 flex items-center justify-center relative overflow-hidden'>
            <div className="form-container w-full max-w-lg z-10 py-8 ">
              {currentStep === 1 ? renderStep1() : renderStep2()}

              {/* Action Buttons */}
              <div className='flex justify-between items-center mt-8 pt-6 border-t border-border'>
                <button 
                  onClick={handleSkip}
                  className="text-sm text-muted-foreground hover:text-foreground transition-colors duration-200"
                >
                  Passer cette étape
                </button>

                <div className="flex gap-3">
                  {currentStep > 1 && (
                    <button 
                      onClick={() => setCurrentStep(currentStep - 1)}
                      className="px-6 py-2 text-sm font-medium text-foreground bg-secondary border border-border rounded-lg hover:bg-secondary/80 transition-colors duration-200"
                    >
                      Précédent
                    </button>
                  )}
                  <button 
                    onClick={handleNext}
                    className="group/button relative inline-flex justify-center items-center overflow-hidden rounded-lg bg-primary px-8 py-3 text-sm font-medium text-primary-foreground transition-all duration-300 ease-in-out hover:scale-105 hover:shadow-lg hover:shadow-primary/25 cursor-pointer"
                  >
                    <span className="px-2 py-1">
                      
                      {isLoading ? (
                      <div className="flex items-center gap-2">
                        <div className="w-4 h-4 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin"></div>
                        {currentStep === 1 ? 'Continuer...' : 'Terminer'}
                      </div>
                    ) : (
                      currentStep === 1 ? 'Continuer' : 'Terminer'
                    )}
                    </span>
                    <div className="absolute inset-0 flex h-full w-full justify-center [transform:skew(-13deg)_translateX(-100%)] group-hover/button:duration-1000 group-hover/button:[transform:skew(-13deg)_translateX(100%)]">
                      <div className="relative h-full w-8 bg-white/20" />
                    </div>
                  </button>
                </div>
              </div>
            </div>
          </div>
          
          <div className='hidden lg:block w-1/2 relative overflow-hidden'>
            <img
              src={FormImage}
              width={1000}
              height={1000}
              alt="Profile completion"
              className="w-full h-full object-cover transition-transform duration-300 opacity-60"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-primary/10 to-transparent"></div>
            
            {/* Overlay Content */}
            <div className="absolute inset-0 flex items-center justify-center bg-black/70">
              <div className="text-center text-white p-8">
                <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4 backdrop-blur-sm">
                  {currentStep === 1 ? <User size={32} /> : <Target size={32} />}
                </div>
                <h3 className="text-2xl font-bold mb-2">
                  {currentStep === 1 ? 'Personnalisez votre profil' : 'Partagez vos objectifs'}
                </h3>
                <p className="text-white/80">
                  {currentStep === 1 
                    ? 'Aidez-nous à mieux vous connaître pour des recommandations personnalisées.'
                    : 'Ces informations nous aideront à vous connecter avec les bonnes personnes.'
                  }
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Page
