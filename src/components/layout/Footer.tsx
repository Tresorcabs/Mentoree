import React from 'react';
import { Users } from 'lucide-react';
import { Icon } from '@iconify/react';

const Footer = () => {
  return (
    <footer className="bg-card border-t border-border py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid md:grid-cols-4 gap-8">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <Users className="text-primary-foreground" size={20} />
              </div>
              <span className="text-xl font-bold text-foreground">Mentoree</span>
            </div>
            <p className="text-muted-foreground mb-4">
              La plateforme de mentoring qui connecte les talents aux opportunités au Cameroun.
            </p>
            {/* Social Media Icons */}
            <div className="flex gap-4">
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 rounded-lg bg-secondary hover:bg-primary/10 transition-colors"
                aria-label="Facebook"
              >
                <Icon icon="mdi:facebook" className="w-5 h-5 text-foreground" />
              </a>
              <a
                href="https://twitter.com"
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 rounded-lg bg-secondary hover:bg-primary/10 transition-colors"
                aria-label="Twitter"
              >
                <Icon icon="mdi:twitter" className="w-5 h-5 text-foreground" />
              </a>
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 rounded-lg bg-secondary hover:bg-primary/10 transition-colors"
                aria-label="LinkedIn"
              >
                <Icon icon="mdi:linkedin" className="w-5 h-5 text-foreground" />
              </a>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 rounded-lg bg-secondary hover:bg-primary/10 transition-colors"
                aria-label="Instagram"
              >
                <Icon icon="mdi:instagram" className="w-5 h-5 text-foreground" />
              </a>
            </div>
          </div>
          
          <div>
            <h3 className="font-semibold text-foreground mb-4">Mentors</h3>
            <ul className="space-y-2 text-muted-foreground">
              <li><a href="#" className="hover:text-foreground transition-colors">Devenir mentor</a></li>
              <li><a href="#" className="hover:text-foreground transition-colors">Profils mentors</a></li>
              <li><a href="#" className="hover:text-foreground transition-colors">Ressources</a></li>
            </ul>
          </div>
          
          <div>
            <h3 className="font-semibold text-foreground mb-4">Mentorés</h3>
            <ul className="space-y-2 text-muted-foreground">
              <li><a href="#" className="hover:text-foreground transition-colors">Trouver un mentor</a></li>
              <li><a href="#" className="hover:text-foreground transition-colors">Success stories</a></li>
              <li><a href="#" className="hover:text-foreground transition-colors">Guide du mentoré</a></li>
            </ul>
          </div>
          
          <div>
            <h3 className="font-semibold text-foreground mb-4">Support</h3>
            <ul className="space-y-2 text-muted-foreground">
              <li><a href="#" className="hover:text-foreground transition-colors">Centre d'aide</a></li>
              <li><a href="#" className="hover:text-foreground transition-colors">Contact</a></li>
              <li><a href="#" className="hover:text-foreground transition-colors">Politique de confidentialité</a></li>
            </ul>
          </div>
        </div>
        
        <div className="border-t border-border mt-8 pt-8 text-center text-muted-foreground">
          <p>&copy; 2024 Mentoree. Tous droits réservés.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
