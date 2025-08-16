import React, { useState } from 'react';
import { Mail, Phone, MapPin, Clock, Send, MessageCircle } from 'lucide-react';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import { Icon } from '@iconify/react';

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

const Contact = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Handle form submission here
    console.log('Form submitted:', formData);
    // Reset form
    setFormData({
      name: '',
      email: '',
      subject: '',
      message: ''
    });
  };

  const contactInfo = [
    {
      icon: <Mail className="text-primary" size={24} />,
      title: "Email",
      details: "contact@mentoree.cm",
      description: "Écrivez-nous, nous répondons sous 24h"
    },
    {
      icon: <Phone className="text-primary" size={24} />,
      title: "Téléphone",
      details: "+237 6XX XXX XXX",
      description: "Lun-Ven, 9h-18h (GMT+1)"
    },
    {
      icon: <MapPin className="text-primary" size={24} />,
      title: "Adresse",
      details: "Yaoundé, Cameroun",
      description: "Bassin du Congo, Afrique Centrale"
    },
    {
      icon: <Clock className="text-primary" size={24} />,
      title: "Horaires",
      details: "Lun-Ven: 9h-18h",
      description: "Sam: 9h-13h (support uniquement)"
    }
  ];

  const socialLinks = [
    {
      name: "Facebook",
      icon: "mdi:facebook",
      url: "https://facebook.com/mentoree",
      color: "hover:text-blue-600"
    },
    {
      name: "Twitter",
      icon: "mdi:twitter",
      url: "https://twitter.com/mentoree",
      color: "hover:text-blue-400"
    },
    {
      name: "LinkedIn",
      icon: "mdi:linkedin",
      url: "https://linkedin.com/company/mentoree",
      color: "hover:text-blue-700"
    },
    {
      name: "Instagram",
      icon: "mdi:instagram",
      url: "https://instagram.com/mentoree",
      color: "hover:text-pink-600"
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      <Header />

      {/* Hero Section */}
      <section className="py-20 bg-gradient-to-br from-primary/5 via-accent/5 to-secondary/5">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl lg:text-5xl font-bold text-foreground mb-6">
            Contactez-<span className="text-primary">nous</span>
          </h1>
          <p className="text-xl text-muted-foreground mb-8 leading-relaxed">
            Une question ? Un projet ? Notre équipe est là pour vous accompagner. 
            N'hésitez pas à nous contacter, nous serons ravis d'échanger avec vous.
          </p>
        </div>
      </section>

      {/* Contact Section */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12">
            {/* Contact Form */}
            <div>
              <div className="bg-card border border-border rounded-2xl p-8">
                <div className="flex items-center gap-3 mb-6">
                  <MessageCircle className="text-primary" size={24} />
                  <h2 className="text-2xl font-bold text-foreground">Envoyez-nous un message</h2>
                </div>
                
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="name" className="block text-sm font-medium text-foreground mb-2">
                        Nom complet *
                      </label>
                      <input
                        type="text"
                        id="name"
                        name="name"
                        value={formData.name}
                        onChange={handleInputChange}
                        required
                        className="w-full px-4 py-3 border border-border rounded-lg bg-background text-foreground placeholder:text-muted-foreground focus:border-primary outline-none transition-colors"
                        placeholder="Votre nom"
                      />
                    </div>
                    <div>
                      <label htmlFor="email" className="block text-sm font-medium text-foreground mb-2">
                        Email *
                      </label>
                      <input
                        type="email"
                        id="email"
                        name="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        required
                        className="w-full px-4 py-3 border border-border rounded-lg bg-background text-foreground placeholder:text-muted-foreground focus:border-primary outline-none transition-colors"
                        placeholder="votre@email.com"
                      />
                    </div>
                  </div>
                  
                  <div>
                    <label htmlFor="subject" className="block text-sm font-medium text-foreground mb-2">
                      Sujet *
                    </label>
                    <select
                      id="subject"
                      name="subject"
                      value={formData.subject}
                      onChange={handleInputChange}
                      required
                      className="w-full px-4 py-3 border border-border rounded-lg bg-background text-foreground focus:border-primary outline-none transition-colors"
                    >
                      <option value="">Sélectionnez un sujet</option>
                      <option value="general">Question générale</option>
                      <option value="mentor">Devenir mentor</option>
                      <option value="mentee">Trouver un mentor</option>
                      <option value="partnership">Partenariat</option>
                      <option value="technical">Support technique</option>
                      <option value="other">Autre</option>
                    </select>
                  </div>
                  
                  <div>
                    <label htmlFor="message" className="block text-sm font-medium text-foreground mb-2">
                      Message *
                    </label>
                    <textarea
                      id="message"
                      name="message"
                      value={formData.message}
                      onChange={handleInputChange}
                      required
                      rows={6}
                      className="w-full px-4 py-3 border border-border rounded-lg bg-background text-foreground placeholder:text-muted-foreground focus:border-primary outline-none transition-colors resize-none"
                      placeholder="Décrivez votre demande en détail..."
                    />
                  </div>
                  
                  <AnimatedButton type="submit" className="w-full">
                    <Send size={16} className="mr-2" />
                    Envoyer le message
                  </AnimatedButton>
                </form>
              </div>
            </div>

            {/* Contact Info */}
            <div className="space-y-8">
              <div>
                <h2 className="text-2xl font-bold text-foreground mb-6">Nos coordonnées</h2>
                <div className="grid gap-6">
                  {contactInfo.map((info, index) => (
                    <div key={index} className="flex items-start gap-4 p-4 bg-card border border-border rounded-xl">
                      <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0">
                        {info.icon}
                      </div>
                      <div>
                        <h3 className="font-semibold text-foreground mb-1">{info.title}</h3>
                        <p className="text-primary font-medium mb-1">{info.details}</p>
                        <p className="text-sm text-muted-foreground">{info.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Social Media */}
              <div>
                <h3 className="text-xl font-semibold text-foreground mb-4">Suivez-nous</h3>
                <div className="flex gap-4">
                  {socialLinks.map((social, index) => (
                    <a
                      key={index}
                      href={social.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`p-3 bg-secondary rounded-lg hover:bg-primary/10 transition-colors ${social.color}`}
                      aria-label={social.name}
                    >
                      <Icon icon={social.icon} className="w-6 h-6" />
                    </a>
                  ))}
                </div>
              </div>

              {/* FAQ Link */}
              <div className="bg-gradient-to-r from-primary/10 to-accent/10 rounded-xl p-6">
                <h3 className="text-lg font-semibold text-foreground mb-2">Questions fréquentes</h3>
                <p className="text-muted-foreground mb-4">
                  Consultez notre FAQ pour trouver rapidement des réponses aux questions les plus courantes.
                </p>
                <AnimatedButton variant="secondary" className="w-full">
                  Voir la FAQ
                </AnimatedButton>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Map Section (Placeholder) */}
      <section className="py-20 bg-card/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-foreground mb-4">Notre localisation</h2>
            <p className="text-xl text-muted-foreground">
              Basés au cœur de Yaoundé, nous servons tout le Cameroun et l'Afrique francophone.
            </p>
          </div>
          
          {/* Map Placeholder */}
          <div className="bg-muted/20 border-2 border-dashed border-border rounded-2xl h-96 flex items-center justify-center">
            <div className="text-center">
              <MapPin className="text-primary mx-auto mb-4" size={48} />
              <h3 className="text-lg font-semibold text-foreground mb-2">Carte interactive</h3>
              <p className="text-muted-foreground">
                Intégration Google Maps à venir
              </p>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Contact;
