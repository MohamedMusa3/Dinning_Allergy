import React from 'react';
import { Link } from 'react-router-dom';
import { FaFacebook, FaInstagram, FaTwitter } from 'react-icons/fa';
import { IoMail, IoShieldCheckmark } from 'react-icons/io5';
import AnimatedSection from '../ui/AnimatedSection';
import Logo from '../ui/Logo';

const Footer = () => (
  <footer className="bg-primary-green-dark text-white mt-auto">
    <div className="section-container py-16">
      <AnimatedSection>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          <div>
            <Logo to="/" size="lg" variant="contained" className="mb-4" />
            <p className="text-white/80 text-sm leading-relaxed">
              Your personalized dining assistant for allergy-friendly meals. Eat with confidence.
            </p>
            <div className="flex items-center gap-2 mt-4 text-accent-sage-light text-sm">
              <IoShieldCheckmark className="w-5 h-5" aria-hidden />
              <span>Prototype preview — sample data only</span>
            </div>
          </div>

          <div>
            <h4 className="font-semibold text-lg mb-4">Quick Links</h4>
            <ul className="space-y-2 text-white/80 text-sm">
              <li><Link to="/" className="hover:text-white transition-colors">Home</Link></li>
              <li><Link to="/restaurants" className="hover:text-white transition-colors">Restaurants</Link></li>
              <li><a href="/#features" className="hover:text-white transition-colors">Features</a></li>
              <li><a href="/#about" className="hover:text-white transition-colors">About</a></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-lg mb-4">For Users</h4>
            <ul className="space-y-2 text-white/80 text-sm">
              <li><Link to="/register" className="hover:text-white transition-colors">Create Profile</Link></li>
              <li><Link to="/login" className="hover:text-white transition-colors">Sign In</Link></li>
              <li><Link to="/dashboard" className="hover:text-white transition-colors">Dashboard</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-lg mb-4">Contact</h4>
            <a
              href="mailto:DAA@outlook.com"
              className="flex items-center gap-2 text-white/80 hover:text-white text-sm mb-4"
            >
              <IoMail className="w-5 h-5" aria-hidden />
              DAA@outlook.com
            </a>
            <div className="flex gap-3">
              {[
                { Icon: FaFacebook, label: 'Facebook' },
                { Icon: FaInstagram, label: 'Instagram' },
                { Icon: FaTwitter, label: 'Twitter' },
              ].map(({ Icon, label }) => (
                <button
                  key={label}
                  type="button"
                  className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center hover:bg-white/20 transition-colors"
                  aria-label={`${label} (coming soon)`}
                >
                  <Icon className="w-5 h-5" />
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-white/20 text-center text-sm text-white/60">
          <p>&copy; {new Date().getFullYear()} Dining Allergy Awareness. All rights reserved.</p>
        </div>
      </AnimatedSection>
    </div>
  </footer>
);

export default Footer;
