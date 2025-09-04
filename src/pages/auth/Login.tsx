'use client'

import * as React from 'react'
import { 
  useState, } from 'react'
  
  // form icons and images
  import { Mail, LockKeyhole} from "lucide-react";
  import { Icon } from "@iconify/react"
  import FormImage from "@/assets/Mentorship-login.jpg"
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { login } from '@/api/dataService';

interface InputProps {
  label?: string;
  placeholder?: string;
  icon?: React.ReactNode;
  type?: string;
  value?: string;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  [key: string]: any;
}

const AppInput = (props: InputProps) => {
  const { label, placeholder, icon, type, value, onChange, ...rest } = props;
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
      { label && 
        <label className='block mb-2 text-sm'>
          {label}
        </label>
      }
      <div className="relative w-full">
        <input
          type={type}
          className="peer relative z-10 border border-primary focus:border-2 transition-all duration-200 ease-in-out focus:border-primary h-13 w-full rounded-md bg-[var(--color-surface)] px-4 font-medium outline-none drop-shadow-sm placeholder:font-medium"
          placeholder={placeholder}
          onMouseMove={handleMouseMove}
          onMouseEnter={() => setIsHovering(true)}
          onMouseLeave={() => setIsHovering(false)}
          value={value}
          onChange={onChange}
          {...rest}
        />
        {isHovering && (
          <>
            <div
              className="absolute pointer-events-none top-0 left-0 right-0 h-[2px] z-20 rounded-t-md overflow-hidden"
              style={{
                background: `radial-gradient(30px circle at ${mousePosition.x}px 0px, var(--color-text-primary) 0%, transparent 70%)`,
              }}
            />
            <div
              className="absolute pointer-events-none bottom-0 left-0 right-0 h-[2px] z-20 rounded-b-md overflow-hidden"
              style={{
                background: `radial-gradient(30px circle at ${mousePosition.x}px 2px, var(--color-text-primary) 0%, transparent 70%)`,
              }}
            />
          </>
        )}

        {/** Icon */}
        {icon && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2 z-20 text-muted-foreground pointer-events-none">
            {icon}
          </div>
        )}
      </div>
    </div>
  )
}

const Page = () => {
  const [mousePosition, setMousePosition] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isHovering, setIsHovering] = useState(false);

  const handleMouseMove = (e: React.MouseEvent) => {
    const leftSection = e.currentTarget.getBoundingClientRect();
    setMousePosition({
      x: e.clientX - leftSection.left,
      y: e.clientY - leftSection.top
    });
  };

  const handleMouseEnter = () => {
    setIsHovering(true);
  };

  const handleMouseLeave = () => {
    setIsHovering(false);
  };

   const socialIcons = [
    {
      // Google icon
      icon: <Icon icon="flat-color-icons:google" />,
      href: '#',
      gradient: 'bg-[var(--color-bg)]',
    },
    {
      // Github icon
      icon: <Icon icon="mdi:github" />,
      href: '#',
      bg: 'bg-[var(--color-bg)]',
    },
    {
      // Linkedin icon
      icon: <Icon icon="skill-icons:linkedin" />,
      href: '#',
      bg: 'bg-[var(--color-bg)]',
    }
  ];

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);
    const navigate = useNavigate();

    // Fonction pour le login
    const handleLogin = async (e: React.FormEvent) => {
      e.preventDefault();
      try {
        const response = await login(email, password);
        console.log('Login successful : ' + response);
        setSuccess("Login successful!");
        setError(null);
        // Rediriger ou faire d'autres actions après le login réussi
        navigate('/dashboard'); // Exemple de redirection vers le tableau de bord
        return false;
      } catch (error) {
        console.error("Error logging in:", error);
        setError("Failed to login. Please check your credentials.");
        throw error;
      }
    };
  return (
    <div className="min-h-screen w-full bg-background flex items-center justify-center p-4">
      <div className='bg-card border border-primary rounded-xl shadow-xl w-full max-w-6xl flex justify-between min-h-[700px] overflow-hidden'>
        <div
          className='w-full lg:w-1/2 px-6 lg:px-20 flex items-center justify-center relative overflow-hidden '
          onMouseMove={handleMouseMove}
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}>
            <div
            className={`absolute pointer-events-none w-[500px] h-[500px] bg-gradient-to-r from-purple-300/30 via-blue-300/30 to-pink-300/30 rounded-full blur-3xl transition-opacity duration-200 ${
                isHovering ? 'opacity-100' : 'opacity-0'
              }`}
              style={{
                transform: `translate(${mousePosition.x - 250}px, ${mousePosition.y - 250}px)`,
                transition: 'transform 0.1s ease-out'
              }}
            />
            <div className="form-container w-full max-w-md z-10">
              <form className='text-center grid gap-6' onSubmit={handleLogin}>
                <div className='grid gap-6 mb-4'>
                  {error && <div className="text-sm text-red-600 py-2 text-center font-semibold bg-red-50 rounded-md">{error}</div>}
                  {success && <div className="text-sm text-green-600 py-2 text-center font-semibold bg-green-50 rounded-md">{success}</div>}
                  <h1 className='text-4xl lg:text-5xl font-extrabold text-foreground' onClick={(e) => {e.preventDefault()}}>Connexion</h1>
                  <div className="social-container">
                    <div className="flex items-center justify-center">
                      <ul className="flex gap-4">
                        {socialIcons.map((social, index) => {
                          return (
                            <li key={index} className="list-none">
                              <a
                                href={social.href}
                                className={`w-12 h-12 bg-secondary rounded-full flex justify-center items-center relative z-[1] border-2 border-border overflow-hidden group hover:border-primary transition-colors duration-300`}
                              >
                                <div
                                  className={`absolute inset-0 w-full h-full bg-primary scale-y-0 origin-bottom transition-transform duration-500 ease-in-out group-hover:scale-y-100`}
                                />
                                <span className="text-xl text-foreground transition-all duration-500 ease-in-out z-[2] group-hover:text-primary-foreground group-hover:rotate-y-360">
                                  {social.icon}
                                </span>
                              </a>
                            </li>
                          );
                        })}
                    </ul>
                  </div>
                </div>
                <span className='text-sm text-muted-foreground'>ou utilisez votre compte</span>
              </div>
              <div className='grid gap-6 items-center mb-6'>
                  <AppInput placeholder="Email" type="email" icon={<Mail />} value={email} onChange={(e) => setEmail(e.target.value)}/>
                  <AppInput placeholder="Password" type="password" icon={<LockKeyhole />} value={password} onChange={(e) => setPassword(e.target.value)}/>
                </div>
                <a href="#" className='font-medium text-sm text-primary hover:font-semibold transition-colors duration-200 mb-6'>Mot de passe oublié ?</a>
                <div className='flex justify-center'>
                  <button 
                    className="group/button relative inline-flex justify-center items-center overflow-hidden rounded-lg bg-primary px-8 py-3 text-sm font-medium text-primary-foreground transition-all duration-300 ease-in-out hover:scale-105 hover:shadow-lg hover:shadow-primary/25 cursor-pointer min-w-[120px]"
                    onClick={handleLogin}
                  >
                  <span className="px-4 py-2">Se connecter</span>
                  <div className="absolute inset-0 flex h-full w-full justify-center [transform:skew(-13deg)_translateX(-100%)] group-hover/button:duration-1000 group-hover/button:[transform:skew(-13deg)_translateX(100%)]">
                    <div className="relative h-full w-8 bg-white/20" />
                  </div>
                </button>
                </div>

                <p className="text-sm text-muted-foreground">
                  Vous n'avez pas de compte ?{' '}
                  <Link to="/register" className="text-primary hover:underline font-medium">
                    S'inscrire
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
                alt="Carousel image"
                className="w-full h-full object-cover transition-transform duration-300 opacity-60"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-primary/10 to-transparent"></div>
         </div>
        </div>
      </div>
  )
}

export default Page
