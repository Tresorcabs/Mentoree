'use client'

import * as React from 'react'
import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'

// Icons and images
import { ArrowRight, Users, Target, BookOpen, Star, CheckCircle2, Play, TrendingUp, Award, MessageCircle, Calendar, Globe, Moon, Sun } from "lucide-react";
import { Icon } from "@iconify/react"
import FormImage from "@/assets/Mentorship-login.jpg"
import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'

const AnimatedButton = ({ children, variant = 'primary', className = '', size = 'default', ...props }: {
  children: React.ReactNode;
  variant?: 'primary' | 'secondary';
  className?: string;
  size?: 'default' | 'sm';
  [key: string]: any;
}) => {
  const sizeClasses = size === 'sm' ? 'px-4 py-2 text-xs' : 'px-8 py-3 text-sm';
  
  return (
    <button 
      className={`group/button relative flex justify-center items-center overflow-hidden rounded-lg font-medium transition-all duration-300 ease-in-out hover:scale-105 hover:shadow-lg cursor-pointer ${
        variant === 'primary' 
          ? 'bg-primary text-primary-foreground hover:shadow-primary/25' 
          : 'bg-secondary border-2 border-border text-foreground hover:border-primary hover:bg-primary/5'
      } ${sizeClasses} ${className}`}
      {...props}
    >
      <span className="px-4 flex py-1 relative z-10">{children}</span>
      <div className="absolute inset-0 flex h-full w-full justify-center [transform:skew(-13deg)_translateX(-100%)] group-hover/button:duration-1000 group-hover/button:[transform:skew(-13deg)_translateX(100%)]">
        <div className="relative h-full w-8 bg-white/20" />
      </div>
    </button>
  );
};

const StatCard = ({ icon, number, label, description }: {
  icon: React.ReactNode;
  number: string;
  label: string;
  description: string;
}) => {
  return (
    <div
      className="relative bg-card border-2 border-border rounded-xl p-6 text-center transition-all duration-300 hover:border-primary/50 hover:shadow-lg"
    >
      <div
        className="absolute pointer-events-none top-0 left-0 right-0 h-[2px] z-20 rounded-t-xl overflow-hidden"
        style={{
          background: `radial-gradient(30px circle at 50% 0px, hsl(var(--primary)) 0%, transparent 70%)`,
        }}
      />
      <div
        className="absolute pointer-events-none bottom-0 left-0 right-0 h-[2px] z-20 rounded-b-xl overflow-hidden"
        style={{
          background: `radial-gradient(30px circle at 50% 2px, hsl(var(--primary)) 0%, transparent 70%)`,
        }}
      />
      
      <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
        {icon}
      </div>
      <h3 className="text-3xl font-bold text-primary mb-2">{number}</h3>
      <h4 className="text-lg font-semibold text-foreground mb-2">{label}</h4>
      <p className="text-sm text-muted-foreground">{description}</p>
    </div>
  );
};

const MentorCard = ({ name, role, expertise, image, rating }: {
  name: string;
  role: string;
  expertise: string[];
  image: string;
  rating: number;
}) => {
  return (
    <div
      className="relative bg-card border-2 border-border rounded-xl p-6 transition-all duration-300 hover:border-primary/50 hover:shadow-lg"
    >
      <div
        className="absolute pointer-events-none top-0 left-0 right-0 h-[2px] z-20 rounded-t-xl overflow-hidden"
        style={{
          background: `radial-gradient(30px circle at 50% 0px, hsl(var(--primary)) 0%, transparent 70%)`,
        }}
      />
      <div
        className="absolute pointer-events-none bottom-0 left-0 right-0 h-[2px] z-20 rounded-b-xl overflow-hidden"
        style={{
          background: `radial-gradient(30px circle at 50% 2px, hsl(var(--primary)) 0%, transparent 70%)`,
        }}
      />
      
      <div className="flex items-center gap-4 mb-4">
        <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center overflow-hidden">
          <img src={image} alt={name} className="w-full h-full object-cover" />
        </div>
        <div>
          <h3 className="text-lg font-semibold text-foreground">{name}</h3>
          <p className="text-sm text-muted-foreground">{role}</p>
          <div className="flex items-center gap-1 mt-1">
            {[...Array(5)].map((_, i) => (
              <Star
                key={i}
                size={14}
                className={i < rating ? 'text-yellow-400 fill-current' : 'text-muted-foreground'}
              />
            ))}
            <span className="text-xs text-muted-foreground ml-1">({rating}.0)</span>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mb-4">
        {expertise.slice(0, 3).map((skill, index) => (
          <span
            key={index}
            className="px-3 py-1 bg-primary/10 text-primary rounded-full text-xs border border-primary/20"
          >
            {skill}
          </span>
        ))}
      </div>

      <AnimatedButton variant="secondary" className="w-full" size="sm">
        Voir le profil
      </AnimatedButton>
    </div>
  );
};

const ServiceCard = ({ icon, title, description }: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) => {
  return (
    <div
      className="relative bg-card border-2 border-border rounded-xl p-6 text-center transition-all duration-300 hover:border-primary/50 hover:shadow-lg"
    >
      <div
        className="absolute pointer-events-none top-0 left-0 right-0 h-[2px] z-20 rounded-t-xl overflow-hidden"
        style={{
          background: `radial-gradient(30px circle at 50% 0px, hsl(var(--primary)) 0%, transparent 70%)`,
        }}
      />
      <div
        className="absolute pointer-events-none bottom-0 left-0 right-0 h-[2px] z-20 rounded-b-xl overflow-hidden"
        style={{
          background: `radial-gradient(30px circle at 50% 2px, hsl(var(--primary)) 0%, transparent 70%)`,
        }}
      />
      
      <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
        {icon}
      </div>
      <h3 className="text-xl font-semibold text-foreground mb-3">{title}</h3>
      <p className="text-muted-foreground">{description}</p>
    </div>
  );
};

const Home = () => {
  const stats = [
    {
      icon: <Users className="text-primary" size={24} />,
      number: "500+",
      label: "Mentors Actifs",
      description: "Des experts dans tous les domaines prêts à vous accompagner"
    },
    {
      icon: <Target className="text-primary" size={24} />,
      number: "95%",
      label: "Taux de Réussite",
      description: "De nos mentorés atteignent leurs objectifs professionnels"
    },
    {
      icon: <BookOpen className="text-primary" size={24} />,
      number: "15+",
      label: "Domaines d'Expertise",
      description: "Couvrant tous les secteurs d'activité au Cameroun"
    },
    {
      icon: <Award className="text-primary" size={24} />,
      number: "2000+",
      label: "Sessions Réalisées",
      description: "Heures de mentoring de qualité dispensées"
    }
  ];

  const mentors = [
    {
      name: "Marie Dubois",
      role: "Senior Developer",
      expertise: ["React", "Node.js", "TypeScript"],
      image: "https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150&h=150&fit=crop&crop=face",
      rating: 5
    },
    {
      name: "Jean Kamga",
      role: "Product Manager",
      expertise: ["Strategy", "Leadership", "Agile"],
      image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face",
      rating: 5
    },
    {
      name: "Sarah Chen",
      role: "UX Designer",
      expertise: ["Design", "Figma", "Research"],
      image: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop&crop=face",
      rating: 4
    },
    {
      name: "Paul Nkomo",
      role: "Data Scientist",
      expertise: ["Python", "ML", "Analytics"],
      image: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face",
      rating: 5
    },
    {
      name: "Aminata Diallo",
      role: "Marketing Director",
      expertise: ["Digital Marketing", "Brand Strategy", "SEO"],
      image: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&h=150&fit=crop&crop=face",
      rating: 5
    },
    {
      name: "David Mbarga",
      role: "Software Architect",
      expertise: ["Cloud", "Microservices", "DevOps"],
      image: "https://images.unsplash.com/photo-1560250097-0b93528c311a?w=150&h=150&fit=crop&crop=face",
      rating: 4
    },
    {
      name: "Fatima Ouedraogo",
      role: "Finance Manager",
      expertise: ["Investment", "Budget", "Analysis"],
      image: "https://images.unsplash.com/photo-1551836022-deb4988cc6c0?w=150&h=150&fit=crop&crop=face",
      rating: 5
    },
    {
      name: "Alexandre Tagne",
      role: "Startup Founder",
      expertise: ["Entrepreneurship", "Fundraising", "Innovation"],
      image: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150&h=150&fit=crop&crop=face",
      rating: 4
    },
    {
      name: "Nadège Fotso",
      role: "HR Director",
      expertise: ["Recruitment", "Team Building", "Leadership"],
      image: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&h=150&fit=crop&crop=face",
      rating: 5
    }
  ];

  const services = [
    {
      icon: <MessageCircle className="text-primary" size={32} />,
      title: "Mentoring 1-on-1",
      description: "Sessions personnalisées avec des experts de votre domaine pour un accompagnement sur mesure."
    },
    {
      icon: <Calendar className="text-primary" size={32} />,
      title: "Planning Flexible",
      description: "Organisez vos sessions selon votre emploi du temps, en présentiel ou à distance."
    },
    {
      icon: <TrendingUp className="text-primary" size={32} />,
      title: "Suivi de Progression",
      description: "Tableaux de bord détaillés pour suivre votre évolution et atteindre vos objectifs."
    },
    {
      icon: <Globe className="text-primary" size={32} />,
      title: "Réseau Professionnel",
      description: "Accédez à un réseau de professionnels et d'opportunités au Cameroun et à l'international."
    }
  ];

  return (
    <div className="min-h-screen w-full bg-background">
      <Header />

      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        {/* Static Decorative Background */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-1/4 left-1/10 w-150 h-150 bg-gradient-to-br from-purple-400/20 via-blue-400/20 to-pink-400/20 rounded-full blur-3xl animate-pulse" />
          <div className="absolute bottom-1/4 right-1/10 w-150 h-150 bg-gradient-to-tl from-cyan-400/20 via-indigo-400/20 to-purple-400/20 rounded-full blur-3xl animate-pulse delay-1000" />
          <div className="absolute top-3/4 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-gradient-to-r from-emerald-400/20 via-teal-400/20 to-cyan-400/20 rounded-full blur-3xl animate-pulse delay-500" />
        </div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Left Content */}
            <div className="text-center lg:text-left">
              <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-2 rounded-full text-sm font-medium mb-6 mt-6">
                <CheckCircle2 size={16} />
                Plateforme de mentoring N°1 au Cameroun
              </div>
              
              <h1 className="text-4xl lg:text-6xl font-extrabold text-foreground mb-6 leading-tight">
                Trouve ton mentor,
                <br />
                <span className="text-primary">développe ton potentiel</span>
              </h1>
              
              <p className="text-xl text-muted-foreground mb-8 leading-relaxed">
                Connecte-toi avec des mentors expérimentés qui t'accompagneront dans ton développement professionnel et personnel. Accélère ta carrière grâce à un mentoring personnalisé.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start mb-8">
                <Link to="/register">
                  <AnimatedButton className="text-base px-8 py-4">
                    Commencer maintenant
                    <ArrowRight size={20} className="ml-2" />
                  </AnimatedButton>
                </Link>
                <AnimatedButton variant="secondary" className="text-base px-8 py-4">
                  <Play size={20} className="mr-2" />
                  Voir la démo
                </AnimatedButton>
              </div>

              {/* Quick Stats */}
              <div className="flex justify-center lg:justify-start gap-8 text-center">
                <div>
                  <div className="text-2xl font-bold text-primary">500+</div>
                  <div className="text-sm text-muted-foreground">Mentors</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-primary">95%</div>
                  <div className="text-sm text-muted-foreground">Satisfaction</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-primary">15+</div>
                  <div className="text-sm text-muted-foreground">Domaines</div>
                </div>
              </div>
            </div>

            {/* Right Content - Hero Image */}
            <div className="relative">
              <div className="relative rounded-2xl overflow-hidden shadow-2xl">
                <img
                  src={FormImage}
                  alt="Mentoring session"
                  className="w-full h-[500px] object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
                
                {/* Floating Cards */}
                <div className="absolute top-4 right-4 bg-card/90 backdrop-blur-sm border border-border rounded-lg p-3 shadow-lg">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                    <span className="text-sm font-medium text-foreground">Session en cours</span>
                  </div>
                </div>
                
                <div className="absolute bottom-4 left-4 bg-card/90 backdrop-blur-sm border border-border rounded-lg p-4 shadow-lg">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center">
                      <Star className="text-primary-foreground" size={16} />
                    </div>
                    <div>
                      <div className="text-sm font-medium text-foreground">Évaluation moyenne</div>
                      <div className="text-lg font-bold text-primary">4.9/5</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 bg-card/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold text-foreground mb-4">
              Pourquoi Mentoree ?
            </h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              Rejoignez une communauté dynamique de professionnels qui s'entraident pour atteindre l'excellence.
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <StatCard key={index} {...stat} />
            ))}
          </div>
        </div>
      </section>

      {/* Mentors Section */}
      <section id="mentors" className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold text-foreground mb-4">
              Découvrez nos Mentors
            </h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              Des professionnels expérimentés prêts à partager leur expertise et vous accompagner dans votre parcours.
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
            {mentors.map((mentor, index) => (
              <MentorCard key={index} {...mentor} />
            ))}
          </div>

          <div className="text-center">
            <Link to="/mentors">
              <AnimatedButton>
                Voir tous les mentors
                <ArrowRight size={16} className="ml-2" />
              </AnimatedButton>
            </Link>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section id="services" className="py-20 bg-card/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold text-foreground mb-4">
              Nos Services
            </h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              Une gamme complète de services pour vous accompagner à chaque étape de votre développement professionnel.
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {services.map((service, index) => (
              <ServiceCard key={index} {...service} />
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-primary/10 via-accent/10 to-secondary/10" />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <h2 className="text-3xl lg:text-4xl font-bold text-foreground mb-6">
            Prêt à transformer votre carrière ?
          </h2>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            Rejoignez des milliers de professionnels qui ont déjà accéléré leur développement grâce à notre plateforme de mentoring.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/register">
              <AnimatedButton className="text-base px-8 py-4">
                Commencer gratuitement
                <ArrowRight size={20} className="ml-2" />
              </AnimatedButton>
            </Link>
            <Link to="/login">
              <AnimatedButton variant="secondary" className="text-base px-8 py-4">
                J'ai déjà un compte
              </AnimatedButton>
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Home;