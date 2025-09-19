'use client'

import * as React from 'react'
import { useState } from 'react'
import { Link } from 'react-router-dom'

// Form icons and images
import { Mail, User, MapPin, Users, Eye, EyeOff } from "lucide-react";
import { Icon } from "@iconify/react"
import FormImage from "@/assets/Mentorship-login.jpg"
import { register } from '@/api/dataService';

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
  const [showPassword, setShowPassword] = useState(false);

  const handleMouseMove = (e: React.MouseEvent) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setMousePosition({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    });
  };

  const isPasswordField = type === 'password';

  return (
    <div className="w-full min-w-[200px] relative">
      {label && (
        <label className='block mb-2 text-sm text-foreground'>
          {label}
          {required && <span className="text-destructive ml-1">*</span>}
        </label>
      )}
      <div className="relative w-full">
        <input
          type={isPasswordField && showPassword ? 'text' : type}
          className={`peer relative z-10 border-2 h-14 w-full rounded-lg bg-background px-4 py-3 text-foreground font-normal outline-none transition-all duration-200 ease-in-out focus:border-primary focus:bg-card placeholder:text-muted-foreground placeholder:font-normal ${
            error ? 'border-destructive' : 'border-border'
          } ${icon || isPasswordField ? 'pr-12' : ''}`}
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

        {/* Icon or Password Toggle */}
        <div className="absolute right-3 top-1/2 -translate-y-1/2 z-20 text-muted-foreground">
          {isPasswordField ? (
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="hover:text-foreground transition-colors"
            >
              {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          ) : (
            icon
          )}
        </div>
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

const Page = () => {
  const [mousePosition, setMousePosition] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isHovering, setIsHovering] = useState(false);
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: '',
    city: '',
    acceptTerms: false
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleMouseMove = (e: React.MouseEvent) => {
    const leftSection = e.currentTarget.getBoundingClientRect();
    setMousePosition({
      x: e.clientX - leftSection.left,
      y: e.clientY - leftSection.top
    });
  };

  const handleInputChange = (field: string, value: string | boolean) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.first_name.trim()) newErrors.first_name = 'Le prénom est requis';
    if (!formData.last_name.trim()) newErrors.last_name = 'Le nom est requis';
    if (!formData.username.trim()) newErrors.username = "Le nom d'utilisateur est requis";
    if (!formData.email.trim()) newErrors.email = "L'email est requis";
    if (!formData.password) newErrors.password = 'Le mot de passe est requis';
    if (!formData.confirmPassword) newErrors.confirmPassword = 'Confirmez le mot de passe';
    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Les mots de passe ne correspondent pas';
    }
    if (!formData.role) newErrors.role = 'Sélectionnez un rôle';
    if (!formData.city) newErrors.city = 'Sélectionnez une ville';
    if (!formData.acceptTerms) newErrors.acceptTerms = 'Acceptez les conditions';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const formDataToSend = {
    first_name: formData.first_name,
    last_name: formData.last_name,
    username: formData.username.toLowerCase(), // S'assurer qu'on envoie une minuscule
    email: formData.email,
    password: formData.password,
    role: formData.role,
    city: formData.city
  };
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try{
      if (validateForm()) {
      // Handle form submission here
      const response = await register(formDataToSend);
      if (response) {
        localStorage.setItem('token', response.access);
        localStorage.setItem('refresh', response.refresh);
        setSuccess("Inscription réussie")
        console.log("Response : " +response)
      }
      else{
        setIsLoading(false);
      }
      // Redirect to email verification page
      window.location.href = '/email-verification';
      console.log('Form submitted:', formData);
      // Reset form
      setFormData({
        first_name: '',
        last_name: '',
        username: '',
        email: '',
        password: '',
        confirmPassword: '',
        role: '',
        city: '',
        acceptTerms: false
      });
    } else {
      setFormError('Please fill in all the required fields.');
      setIsLoading(false);
    }
    }
    catch(error){
      console.log("Error : " + error);
      setFormError("Echec : Une erreur s'est produite" + error);
      setIsLoading(false);
    }
  };

  const socialIcons = [
    {
      icon: <Icon icon="flat-color-icons:google" />,
      href: '#',
    },
    {
      icon: <Icon icon="mdi:github" />,
      href: '#',
    },
    {
      icon: <Icon icon="skill-icons:linkedin" />,
      href: '#',
    }
  ];

  const roleOptions = [
    { value: 'mentee', label: 'Mentoré(e) - Je cherche un mentor' },
    { value: 'mentor', label: 'Mentor - Je veux aider les autres' }
  ];

  const cameroonCities = [
    { value: 'yaounde', label: 'Yaoundé' },
    { value: 'douala', label: 'Douala' },
    { value: 'bamenda', label: 'Bamenda' },
    { value: 'bafoussam', label: 'Bafoussam' },
    { value: 'garoua', label: 'Garoua' },
    { value: 'maroua', label: 'Maroua' },
    { value: 'ngaoundere', label: 'Ngaoundéré' },
    { value: 'bertoua', label: 'Bertoua' },
    { value: 'ebolowa', label: 'Ebolowa' },
    { value: 'kribi', label: 'Kribi' },
    { value: 'limbe', label: 'Limbé' },
    { value: 'buea', label: 'Buéa' }
  ];

  return (
    <div className="min-h-screen w-full bg-background flex items-center justify-center p-4">
      <div className='bg-card border border-primary rounded-xl shadow-xl w-full max-w-7xl flex justify-between min-h-[800px] overflow-hidden'>
        <div
          className='w-full lg:w-1/2 px-6 lg:px-20 flex items-center justify-center relative overflow-hidden'
          onMouseMove={handleMouseMove}
          onMouseEnter={() => setIsHovering(true)}
          onMouseLeave={() => setIsHovering(false)}>
            <div
              className={`absolute pointer-events-none w-[500px] h-[500px] bg-gradient-to-r from-purple-300/30 via-blue-300/30 to-pink-300/30 rounded-full blur-3xl transition-opacity duration-200 opacity-0`}
              style={{
                transform: `translate(${mousePosition.x - 250}px, ${mousePosition.y - 250}px)`,
                transition: 'transform 0.1s ease-out'
              }}
            />
            <div className="form-container w-full max-w-lg z-10 py-8">
              <form className='text-center grid gap-4' onSubmit={handleSubmit}>
                <div className='grid gap-4 mb-4'>
              {formError && <div className="text-sm text-red-600 py-2 text-center font-semibold bg-red-50 rounded-md">{formError}</div>}
              {success && <div className="text-sm text-green-600 py-2 text-center font-semibold bg-green-50 rounded-md">{success}</div>}

                  <h1 className='text-3xl lg:text-4xl font-extrabold text-foreground'>Inscription</h1>
                  <div className="social-container">
                    <div className="flex items-center justify-center">
                      <ul className="flex gap-4">
                        {socialIcons.map((social, index) => (
                          <li key={index} className="list-none">
                            <a
                              href={social.href}
                              className="w-10 h-10 bg-secondary rounded-full flex justify-center items-center relative z-[1] border-2 border-border overflow-hidden group hover:border-primary transition-colors duration-300"
                            >
                              <div className="absolute inset-0 w-full h-full bg-primary scale-y-0 origin-bottom transition-transform duration-500 ease-in-out group-hover:scale-y-100" />
                              <span className="text-lg text-foreground transition-all duration-500 ease-in-out z-[2] group-hover:text-primary-foreground">
                                {social.icon}
                              </span>
                            </a>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                  <span className='text-sm text-muted-foreground'>ou créez votre compte</span>
                </div>

                <div className='grid gap-4 items-center mb-4'>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 ">
                    <AppInput 
                      placeholder="Prénom *" 
                      type="text" 
                      icon={<User size={20} />}
                      required
                      value={formData.first_name}
                      onChange={(e: { target: { value: string | boolean; }; }) => handleInputChange('first_name', e.target.value)}
                      error={errors.first_name}
                    />
                    <AppInput 
                      placeholder="Nom *" 
                      type="text" 
                      icon={<User size={20} />}
                      required
                      value={formData.last_name}
                      onChange={(e: { target: { value: string | boolean; }; }) => handleInputChange('last_name', e.target.value)}
                      error={errors.last_name}
                    />
                  </div>
                  
                  <AppInput 
                    placeholder="Nom d'utilisateur (minuscule ex: john) *" 
                    type="text" 
                    icon={<Icon icon="mdi:account" />}
                    required
                    value={formData.username.toLowerCase()} // S'assurer qu'on envoie une minuscule
                    onChange={(e: { target: { value: string | boolean; }; }) => handleInputChange('username', e.target.value)}
                    error={errors.username}
                  />
                  
                  <AppInput 
                    placeholder="Adresse email *" 
                    type="email" 
                    icon={<Mail size={20} />}
                    required
                    value={formData.email}
                    onChange={(e: { target: { value: string | boolean; }; }) => handleInputChange('email', e.target.value)}
                    error={errors.email}
                  />
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <AppInput 
                      placeholder="Mot de passe *" 
                      type="password" 
                      required
                      value={formData.password}
                      onChange={(e: { target: { value: string | boolean; }; }) => handleInputChange('password', e.target.value)}
                      error={errors.password}
                    />
                    <AppInput 
                      placeholder="Confirmer le mot de passe *" 
                      type="password" 
                      required
                      value={formData.confirmPassword}
                      onChange={(e: { target: { value: string | boolean; }; }) => handleInputChange('confirmPassword', e.target.value)}
                      error={errors.confirmPassword}
                    />
                  </div>

                  <AppSelect
                    placeholder="Sélectionnez votre rôle *"
                    icon={<Users size={20} className='mr-2'/>}
                    options={roleOptions}
                    required
                    value={formData.role}
                    onChange={(e: { target: { value: string | boolean; }; }) => handleInputChange('role', e.target.value)}
                    error={errors.role}
                  />

                  <AppSelect
                    placeholder="Sélectionnez votre ville *"
                    icon={<MapPin size={20} className='mr-2' />}
                    options={cameroonCities}
                    required
                    value={formData.city}
                    onChange={(e: { target: { value: string | boolean; }; }) => handleInputChange('city', e.target.value)}
                    error={errors.city}
                  />
                </div>

                <div className="flex items-start gap-3 mb-4">
                  <input
                    type="checkbox"
                    id="acceptTerms"
                    checked={formData.acceptTerms}
                    onChange={(e: { target: { checked: boolean; }; }) => handleInputChange('acceptTerms', e.target.checked)}
                    className="mt-1 h-4 w-4 text-primary focus:ring-primary border-border rounded"
                  />
                  <label htmlFor="acceptTerms" className="text-sm text-foreground text-left">
                    J'accepte les{' '}
                    <a href="#" className="text-primary hover:underline">conditions d'utilisation</a>
                    {' '}et la{' '}
                    <a href="#" className="text-primary hover:underline">politique de confidentialité</a>
                    <span className="text-destructive ml-1">*</span>
                  </label>
                </div>
                {errors.acceptTerms && (
                  <p className="text-destructive text-xs text-left">{errors.acceptTerms}</p>
                )}

                <div className='flex justify-center mb-4'>
                  <button 
                    type="submit"
                    onClick={handleSubmit}
                    disabled={isLoading}
                    className="group/button relative inline-flex justify-center items-center overflow-hidden rounded-lg bg-primary px-8 py-3 text-sm font-medium text-primary-foreground transition-all duration-300 ease-in-out hover:scale-105 hover:shadow-lg hover:shadow-primary/25 cursor-pointer min-w-[140px]"
                  >
                    <span className="px-4 py-2">
                    {isLoading ? (
                      <div className="flex items-center gap-2">
                        <div className="w-4 h-4 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin"></div>
                        inscription...
                      </div>
                    ) : (
                      "S'inscrire"
                    )}
                    </span>
                    <div className="absolute inset-0 flex h-full w-full justify-center [transform:skew(-13deg)_translateX(-100%)] group-hover/button:duration-1000 group-hover/button:[transform:skew(-13deg)_translateX(100%)]">
                      <div className="relative h-full w-8 bg-white/20" />
                    </div>
                  </button>
                </div>

                <p className="text-sm text-muted-foreground">
                  Vous avez déjà un compte ?{' '}
                  <Link to="/login" className="text-primary hover:underline font-medium">
                    Se connecter
                  </Link>
                </p>
              </form>
            </div>
          </div>
          <div className='hidden lg:block w-1/2 relative overflow-hidden'>
              <img
                src={FormImage}
                width={1000}
                height={1000}
                alt="Registration image"
                className="w-full h-full object-cover transition-transform duration-300 opacity-60"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-primary/10 to-transparent"></div>
         </div>
        </div>
      </div>
  )
}

export default Page
