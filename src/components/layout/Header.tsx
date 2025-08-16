import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Users, Moon, Sun, Menu, X } from 'lucide-react';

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

const ThemeToggle = () => {
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    const theme = localStorage.getItem('theme');
    if (theme === 'dark' || (!theme && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
      setIsDark(true);
      document.documentElement.classList.add('dark');
    }
  }, []);

  const toggleTheme = () => {
    setIsDark(!isDark);
    if (!isDark) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  };

  return (
    <button
      onClick={toggleTheme}
      className="p-2 rounded-lg bg-secondary border border-border hover:bg-primary/10 transition-colors duration-200"
      aria-label="Toggle theme"
    >
      {isDark ? (
        <Sun size={18} className="text-foreground" />
      ) : (
        <Moon size={18} className="text-foreground" />
      )}
    </button>
  );
};

const Header = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false);
  };

  return (
    <nav className="bg-card/80 backdrop-blur-md border-b border-border sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <Users className="text-primary-foreground" size={20} />
            </div>
            <span className="text-xl font-bold text-foreground">Mentoree</span>
          </Link>
          
          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-8">
            <Link to="/mentors" className="text-muted-foreground hover:text-foreground transition-colors">
              Mentors
            </Link>
            <a href="#services" className="text-muted-foreground hover:text-foreground transition-colors">
              Services
            </a>
            <Link to="/about" className="text-muted-foreground hover:text-foreground transition-colors">
              À propos
            </Link>
            <Link to="/contact" className="text-muted-foreground hover:text-foreground transition-colors">
              Contact
            </Link>
          </div>

          {/* Desktop Actions */}
          <div className="hidden md:flex items-center gap-3">
            <ThemeToggle />
            <Link to="/register">
              <AnimatedButton size="sm">
                Trouver un mentor
                <ArrowRight size={14} className="ml-2" />
              </AnimatedButton>
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden flex items-center gap-3">
            <ThemeToggle />
            <button
              onClick={toggleMobileMenu}
              className="p-2 rounded-lg hover:bg-secondary transition-colors"
              aria-label="Toggle mobile menu"
            >
              {isMobileMenuOpen ? (
                <X size={24} className="text-foreground" />
              ) : (
                <Menu size={24} className="text-foreground" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isMobileMenuOpen && (
          <div className="md:hidden border-t border-border bg-card/95 backdrop-blur-md">
            <div className="px-2 pt-2 pb-3 space-y-1">
              <Link
                to="/mentors"
                onClick={closeMobileMenu}
                className="block px-3 py-2 text-base font-medium text-muted-foreground hover:text-foreground hover:bg-secondary rounded-md transition-colors"
              >
                Mentors
              </Link>
              <a
                href="#services"
                onClick={closeMobileMenu}
                className="block px-3 py-2 text-base font-medium text-muted-foreground hover:text-foreground hover:bg-secondary rounded-md transition-colors"
              >
                Services
              </a>
              <Link
                to="/about"
                onClick={closeMobileMenu}
                className="block px-3 py-2 text-base font-medium text-muted-foreground hover:text-foreground hover:bg-secondary rounded-md transition-colors"
              >
                À propos
              </Link>
              <Link
                to="/contact"
                onClick={closeMobileMenu}
                className="block px-3 py-2 text-base font-medium text-muted-foreground hover:text-foreground hover:bg-secondary rounded-md transition-colors"
              >
                Contact
              </Link>
              <div className="px-3 py-2">
                <Link to="/register" onClick={closeMobileMenu}>
                  <AnimatedButton className="w-full">
                    Trouver un mentor
                    <ArrowRight size={16} className="ml-2" />
                  </AnimatedButton>
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Header;
