'use client'

import * as React from 'react'
import { useState } from 'react'
import { Link } from 'react-router-dom'

// Icons and images
import { Mail, RefreshCw, CheckCircle2 } from "lucide-react";
import { Icon } from "@iconify/react"
import FormImage from "@/assets/Mentorship-login.jpg"

const EmailVerification = () => {
  const [mousePosition, setMousePosition] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isHovering, setIsHovering] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [resendSuccess, setResendSuccess] = useState(false);

  const handleMouseMove = (e: React.MouseEvent) => {
    const leftSection = e.currentTarget.getBoundingClientRect();
    setMousePosition({
      x: e.clientX - leftSection.left,
      y: e.clientY - leftSection.top
    });
  };

  const handleResendEmail = async () => {
    setIsResending(true);
    // Simulate API call
    setTimeout(() => {
      setIsResending(false);
      setResendSuccess(true);
      setTimeout(() => setResendSuccess(false), 3000);
    }, 2000);
  };

  const openGmail = () => {
    window.open('https://mail.google.com', '_blank');
  };

  return (
    <div className="min-h-screen w-full bg-background flex items-center justify-center p-4">
      <div className='bg-card border border-primary rounded-xl shadow-xl w-full max-w-6xl flex justify-between min-h-[700px] overflow-hidden'>
        <div
          className='w-full lg:w-1/2 px-6 lg:px-20 flex items-center justify-center relative overflow-hidden'
          onMouseMove={handleMouseMove}
          onMouseEnter={() => setIsHovering(true)}
          onMouseLeave={() => setIsHovering(false)}>
            <div
              className={`absolute pointer-events-none w-[500px] h-[500px] bg-gradient-to-r from-purple-300/30 via-blue-300/30 to-pink-300/30 rounded-full blur-3xl transition-opacity duration-200 ${
                isHovering ? 'opacity-100' : 'opacity-0'
              }`}
              style={{
                transform: `translate(${mousePosition.x - 250}px, ${mousePosition.y - 250}px)`,
                transition: 'transform 0.1s ease-out'
              }}
            />
            <div className="form-container w-full max-w-md z-10 text-center">
              <div className='grid gap-8'>
                {/* Icon */}
                <div className="flex justify-center">
                  <div className="w-24 h-24 bg-primary/10 rounded-full flex items-center justify-center">
                    <Mail size={48} className="text-primary" />
                  </div>
                </div>

                {/* Title and Description */}
                <div className='grid gap-4'>
                  <h1 className='text-3xl lg:text-4xl font-extrabold text-foreground'>
                    Vérifiez votre email
                  </h1>
                  <div className="grid gap-3">
                    <p className='text-muted-foreground text-base'>
                      Nous avons envoyé un lien de vérification à votre adresse email.
                    </p>
                    <p className='text-muted-foreground text-sm'>
                      Cliquez sur le lien dans l'email pour activer votre compte et continuer.
                    </p>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className='grid gap-4'>
                  <button 
                    onClick={openGmail}
                    className="group/button relative inline-flex justify-center items-center overflow-hidden rounded-lg bg-primary px-8 py-3 text-sm font-medium text-primary-foreground transition-all duration-300 ease-in-out hover:scale-105 hover:shadow-lg hover:shadow-primary/25 cursor-pointer"
                  >
                    <Icon icon="logos:google-gmail" className="mr-2 size-5"/>
                    <span className="px-2 py-1">Ouvrir Gmail</span>
                    <div className="absolute inset-0 flex h-full w-full justify-center [transform:skew(-13deg)_translateX(-100%)] group-hover/button:duration-1000 group-hover/button:[transform:skew(-13deg)_translateX(100%)]">
                      <div className="relative h-full w-8 bg-white/20" />
                    </div>
                  </button>

                  <button 
                    onClick={handleResendEmail}
                    disabled={isResending}
                    className="group/button relative inline-flex justify-center items-center overflow-hidden rounded-lg bg-secondary border-2 border-border px-8 py-3 text-sm font-medium text-foreground transition-all duration-300 ease-in-out hover:scale-105 hover:border-primary hover:bg-primary/5 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                  >
                    {isResending ? (
                      <RefreshCw size={16} className="mr-2 animate-spin" />
                    ) : resendSuccess ? (
                      <CheckCircle2 size={16} className="mr-2 text-green-500" />
                    ) : (
                      <RefreshCw size={16} className="mr-2" />
                    )}
                    <span className="px-2 py-1">
                      {isResending ? 'Envoi en cours...' : resendSuccess ? 'Email envoyé !' : 'Renvoyer l\'email'}
                    </span>
                  </button>
                </div>

                {/* Help Text */}
                <div className="grid gap-3 text-sm text-muted-foreground">
                  <p>
                    Vous ne trouvez pas l'email ? Vérifiez votre dossier spam ou courrier indésirable.
                  </p>
                  <div className="flex items-center justify-center gap-2">
                    <span>Mauvaise adresse email ?</span>
                    <Link to="/register" className="text-primary hover:underline font-medium">
                      Recommencer l'inscription
                    </Link>
                  </div>
                </div>

                {/* Back to Login */}
                <div className="pt-4 border-t border-border">
                  <Link 
                    to="/login" 
                    className="text-sm text-muted-foreground hover:text-foreground transition-colors duration-200"
                  >
                    ← Retour à la connexion
                  </Link>
                </div>
              </div>
            </div>
          </div>
          <div className='hidden lg:block w-1/2 relative overflow-hidden'>
              <img
                src={FormImage}
                width={1000}
                height={1000}
                alt="Email verification"
                className="w-full h-full object-cover transition-transform duration-300 opacity-60"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-primary/10 to-transparent"></div>
              
              {/* Overlay Content */}
              <div className="absolute inset-0 flex items-center justify-center bg-black/70">
                <div className="text-center text-white p-8">
                  <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4 backdrop-blur-sm">
                    <CheckCircle2 size={32} />
                  </div>
                  <h3 className="text-2xl font-bold mb-2">Presque terminé !</h3>
                  <p className="text-white/80">
                    Une dernière étape pour rejoindre notre communauté de mentoring.
                  </p>
                </div>
              </div>
         </div>
        </div>
      </div>
  )
}

export default EmailVerification
