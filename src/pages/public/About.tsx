import React from 'react';
import { Users, Target, Award, Heart, CheckCircle2, ArrowRight } from 'lucide-react';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import { Link } from 'react-router-dom';

const AnimatedButton = ({ children, variant = 'primary', className = '', ...props }: {
  children: React.ReactNode;
  variant?: 'primary' | 'secondary';
  className?: string;
  [key: string]: any;
}) => {
  return (
    <button 
      className={`group/button relative flex justify-center items-center overflow-hidden rounded-lg px-6 py-3 text-sm font-medium transition-all duration-300 ease-in-out hover:scale-105 hover:shadow-lg cursor-pointer ${
        variant === 'primary' 
          ? 'bg-primary text-primary-foreground hover:shadow-primary/25' 
          : 'bg-secondary border-2 border-border text-foreground hover:border-primary hover:bg-primary/5'
      } ${className}`}
      {...props}
    >
      <span className="px-2 py-1 relative z-10">{children}</span>
      <div className="absolute inset-0 flex h-full w-full justify-center [transform:skew(-13deg)_translateX(-100%)] group-hover/button:duration-1000 group-hover/button:[transform:skew(-13deg)_translateX(100%)]">
        <div className="relative h-full w-8 bg-white/20" />
      </div>
    </button>
  );
};

const About = () => {
  const values = [
    {
      icon: <Users className="text-primary" size={32} />,
      title: "Communauté",
      description: "Nous créons une communauté bienveillante où mentors et mentorés s'entraident pour grandir ensemble."
    },
    {
      icon: <Target className="text-primary" size={32} />,
      title: "Excellence",
      description: "Nous visons l'excellence dans chaque interaction, chaque conseil et chaque accompagnement."
    },
    {
      icon: <Award className="text-primary" size={32} />,
      title: "Expertise",
      description: "Nos mentors sont des professionnels reconnus dans leur domaine avec une expérience prouvée."
    },
    {
      icon: <Heart className="text-primary" size={32} />,
      title: "Bienveillance",
      description: "Nous privilégions un environnement bienveillant et respectueux pour tous nos utilisateurs."
    }
  ];

  const team = [
    {
      name: "Marie Kouam",
      role: "CEO & Fondatrice",
      image: "https://images.unsplash.com/photo-1494790108755-2616b612b786?w=200&h=200&fit=crop&crop=face",
      bio: "Ancienne consultante en stratégie, Marie a créé Mentoree pour démocratiser l'accès au mentoring au Cameroun."
    },
    {
      name: "Paul Mbarga",
      role: "CTO",
      image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop&crop=face",
      bio: "Ingénieur logiciel passionné, Paul développe la technologie qui connecte mentors et mentorés."
    },
    {
      name: "Sarah Nkomo",
      role: "Head of Community",
      image: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=200&h=200&fit=crop&crop=face",
      bio: "Experte en relations humaines, Sarah anime notre communauté et accompagne nos utilisateurs."
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      <Header />

      {/* Hero Section */}
      <section className="py-20 bg-gradient-to-br from-primary/5 via-accent/5 to-secondary/5">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl lg:text-5xl font-bold text-foreground mb-6">
            À propos de <span className="text-primary">Mentoree</span>
          </h1>
          <p className="text-xl text-muted-foreground mb-8 leading-relaxed">
            Nous connectons les talents aux opportunités à travers le mentoring personnalisé, 
            créant un écosystème où chacun peut développer son potentiel professionnel.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/mentors">
              <AnimatedButton>
                Découvrir nos mentors
                <ArrowRight size={16} className="ml-2" />
              </AnimatedButton>
            </Link>
            <Link to="/contact">
              <AnimatedButton variant="secondary">
                Nous contacter
              </AnimatedButton>
            </Link>
          </div>
        </div>
      </section>

      {/* Mission Section */}
      <section className="py-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl font-bold text-foreground mb-6">Notre Mission</h2>
              <p className="text-lg text-muted-foreground mb-6 leading-relaxed">
                Mentoree a été créée avec une vision simple mais puissante : démocratiser l'accès au mentoring 
                de qualité au Cameroun et en Afrique. Nous croyons que chaque professionnel mérite d'avoir accès 
                à un mentor expérimenté pour accélérer sa carrière.
              </p>
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="text-primary mt-1" size={20} />
                  <div>
                    <h3 className="font-semibold text-foreground">Accessibilité</h3>
                    <p className="text-muted-foreground">Rendre le mentoring accessible à tous, quel que soit le niveau ou le domaine.</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="text-primary mt-1" size={20} />
                  <div>
                    <h3 className="font-semibold text-foreground">Qualité</h3>
                    <p className="text-muted-foreground">Garantir des sessions de mentoring de haute qualité avec des experts reconnus.</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="text-primary mt-1" size={20} />
                  <div>
                    <h3 className="font-semibold text-foreground">Impact</h3>
                    <p className="text-muted-foreground">Créer un impact durable sur le développement professionnel en Afrique.</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="relative">
              <img
                src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=600&h=400&fit=crop"
                alt="Équipe en réunion"
                className="rounded-2xl shadow-2xl"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section className="py-20 bg-card/50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-foreground mb-4">Nos Valeurs</h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              Ces valeurs guident chacune de nos actions et définissent l'expérience que nous offrons à notre communauté.
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {values.map((value, index) => (
              <div key={index} className="text-center">
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  {value.icon}
                </div>
                <h3 className="text-xl font-semibold text-foreground mb-3">{value.title}</h3>
                <p className="text-muted-foreground">{value.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Team Section */}
      <section className="py-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-foreground mb-4">Notre Équipe</h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              Une équipe passionnée et expérimentée, dédiée à votre succès professionnel.
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            {team.map((member, index) => (
              <div key={index} className="text-center">
                <div className="w-32 h-32 mx-auto mb-4 overflow-hidden rounded-full">
                  <img
                    src={member.image}
                    alt={member.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <h3 className="text-xl font-semibold text-foreground mb-1">{member.name}</h3>
                <p className="text-primary font-medium mb-3">{member.role}</p>
                <p className="text-muted-foreground">{member.bio}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 bg-gradient-to-r from-primary/10 via-accent/10 to-secondary/10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-foreground mb-4">Mentoree en Chiffres</h2>
          </div>
          
          <div className="grid md:grid-cols-4 gap-8 text-center">
            <div>
              <div className="text-4xl font-bold text-primary mb-2">500+</div>
              <div className="text-muted-foreground">Mentors Actifs</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-primary mb-2">2000+</div>
              <div className="text-muted-foreground">Sessions Réalisées</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-primary mb-2">95%</div>
              <div className="text-muted-foreground">Taux de Satisfaction</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-primary mb-2">15+</div>
              <div className="text-muted-foreground">Domaines d'Expertise</div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold text-foreground mb-6">
            Prêt à rejoindre notre communauté ?
          </h2>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            Que vous souhaitiez devenir mentor ou trouver un accompagnement, 
            Mentoree est là pour vous aider à atteindre vos objectifs.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/register">
              <AnimatedButton>
                Commencer maintenant
                <ArrowRight size={16} className="ml-2" />
              </AnimatedButton>
            </Link>
            <Link to="/mentors">
              <AnimatedButton variant="secondary">
                Découvrir les mentors
              </AnimatedButton>
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default About;
