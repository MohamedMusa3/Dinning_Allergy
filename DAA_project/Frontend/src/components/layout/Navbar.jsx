import React, { useState, useEffect, useRef } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  IoMenu,
  IoClose,
  IoChevronDown,
  IoPersonCircle,
  IoLogOut,
  IoGrid,
  IoRestaurant,
} from 'react-icons/io5';
import { useAuth } from '../../context/AuthContext';
import SearchBar from '../ui/SearchBar';
import Button from '../ui/Button';
import Logo from '../ui/Logo';

const navLinks = [
  { to: '/', label: 'Home', end: true },
  { to: '/restaurants', label: 'Restaurants' },
  { to: '/#features', label: 'Features', hash: true },
  { to: '/#about', label: 'About', hash: true },
];

const Navbar = ({ mapMode = false }) => {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const profileRef = useRef(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearch = (query) => {
    navigate(`/restaurants?q=${encodeURIComponent(query)}`);
    setMenuOpen(false);
  };

  const handleLogout = () => {
    logout();
    setProfileOpen(false);
    navigate('/');
  };

  const navClass = ({ isActive }) =>
    `relative px-3 py-2 text-sm font-medium transition-colors rounded-lg ${
      isActive
        ? 'text-primary-orange font-semibold'
        : 'text-accent-gray-dark hover:text-primary-orange'
    }`;

  if (mapMode) {
    return (
      <header className="absolute top-0 left-0 right-0 z-[45] pointer-events-none">
        <nav
          className="section-container py-3 flex items-center justify-between gap-3 pointer-events-auto"
          aria-label="Map navigation"
        >
          <Logo size="sm" variant="contained" className="min-w-0" />
          <div className="flex items-center gap-2">
            {isAuthenticated ? (
              <Link
                to="/dashboard"
                className="px-3 py-2 rounded-xl bg-white/90 backdrop-blur-md shadow-soft text-sm font-semibold text-primary-green"
              >
                {user?.firstName}
              </Link>
            ) : (
              <Button size="sm" onClick={() => navigate('/login')}>
                Sign In
              </Button>
            )}
          </div>
        </nav>
      </header>
    );
  }

  return (
    <header
      className={`sticky top-0 z-40 transition-all duration-300 ${
        scrolled
          ? 'bg-white/95 backdrop-blur-md shadow-soft border-b border-primary-gold/40 py-2'
          : 'bg-primary-bisque/95 backdrop-blur-sm py-3'
      }`}
    >
      <nav className="section-container" aria-label="Main navigation">
        <div className="flex items-center justify-between gap-4">
          <Logo size="md" className="min-w-0" />

          <ul className="hidden lg:flex items-center gap-1">
            {navLinks.map((link) => (
              <li key={link.to}>
                {link.hash ? (
                  <a href={link.to} className="px-3 py-2 text-sm font-medium text-accent-gray-dark hover:text-primary-orange rounded-lg transition-colors">
                    {link.label}
                  </a>
                ) : (
                  <NavLink to={link.to} end={link.end} className={navClass}>
                    {link.label}
                  </NavLink>
                )}
              </li>
            ))}
          </ul>

          <div className="hidden md:flex flex-1 max-w-md mx-4">
            <SearchBar
              value={searchQuery}
              onChange={setSearchQuery}
              onSubmit={handleSearch}
              size="sm"
            />
          </div>

          <div className="hidden lg:flex items-center gap-3">
            {isAuthenticated ? (
              <div className="relative" ref={profileRef}>
                <button
                  type="button"
                  onClick={() => setProfileOpen(!profileOpen)}
                  className="flex items-center gap-2 px-3 py-2 rounded-2xl hover:bg-white/60 transition-colors"
                  aria-expanded={profileOpen}
                  aria-haspopup="true"
                >
                  <IoPersonCircle className="w-8 h-8 text-primary-green" />
                  <span className="text-sm font-semibold text-gray-800">
                    {user?.firstName}
                  </span>
                  <IoChevronDown
                    className={`w-4 h-4 text-gray-500 transition-transform ${
                      profileOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                <AnimatePresence>
                  {profileOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: -8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      className="absolute right-0 mt-2 w-52 py-2 bg-white rounded-2xl shadow-lift border border-accent-gray/50"
                      role="menu"
                    >
                      <Link
                        to="/dashboard"
                        className="flex items-center gap-2 px-4 py-2.5 text-sm text-accent-gray-dark hover:bg-primary-gold/25"
                        role="menuitem"
                        onClick={() => setProfileOpen(false)}
                      >
                        <IoGrid className="w-4 h-4 text-primary-green" />
                        Dashboard
                      </Link>
                      <Link
                        to="/restaurants"
                        className="flex items-center gap-2 px-4 py-2.5 text-sm text-accent-gray-dark hover:bg-primary-gold/25"
                        role="menuitem"
                        onClick={() => setProfileOpen(false)}
                      >
                        <IoRestaurant className="w-4 h-4 text-primary-green" />
                        Browse Restaurants
                      </Link>
                      <hr className="my-1 border-accent-gray" />
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="flex w-full items-center gap-2 px-4 py-2.5 text-sm text-risk-high hover:bg-red-50"
                        role="menuitem"
                      >
                        <IoLogOut className="w-4 h-4" />
                        Log Out
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => navigate('/login')}
                >
                  Log In
                </Button>
                <Button size="sm" onClick={() => navigate('/register')}>
                  Get Started
                </Button>
              </>
            )}
          </div>

          <button
            type="button"
            className="lg:hidden p-2 rounded-xl text-primary-green hover:bg-white/60"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <IoClose className="w-7 h-7" /> : <IoMenu className="w-7 h-7" />}
          </button>
        </div>

        <AnimatePresence>
          {menuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="lg:hidden overflow-hidden"
            >
              <div className="pt-4 pb-2 space-y-4">
                <SearchBar
                  value={searchQuery}
                  onChange={setSearchQuery}
                  onSubmit={handleSearch}
                  size="sm"
                />
                <ul className="space-y-1">
                  {navLinks.map((link) => (
                    <li key={link.to}>
                      {link.hash ? (
                        <a
                          href={link.to}
                          className="block px-4 py-3 rounded-xl text-gray-700 hover:bg-white/60"
                          onClick={() => setMenuOpen(false)}
                        >
                          {link.label}
                        </a>
                      ) : (
                        <NavLink
                          to={link.to}
                          end={link.end}
                          className={({ isActive }) =>
                            `block px-4 py-3 rounded-xl ${
                              isActive
                                ? 'bg-primary-green/10 text-primary-green font-semibold'
                                : 'text-gray-700 hover:bg-white/60'
                            }`
                          }
                          onClick={() => setMenuOpen(false)}
                        >
                          {link.label}
                        </NavLink>
                      )}
                    </li>
                  ))}
                </ul>
                <div className="flex flex-col gap-2 pt-2">
                  {isAuthenticated ? (
                    <>
                      <Button
                        variant="secondary"
                        className="w-full"
                        onClick={() => {
                          navigate('/dashboard');
                          setMenuOpen(false);
                        }}
                      >
                        Dashboard
                      </Button>
                      <Button variant="ghost" className="w-full" onClick={handleLogout}>
                        Log Out
                      </Button>
                    </>
                  ) : (
                    <>
                      <Button
                        variant="secondary"
                        className="w-full"
                        onClick={() => {
                          navigate('/login');
                          setMenuOpen(false);
                        }}
                      >
                        Log In
                      </Button>
                      <Button
                        className="w-full"
                        onClick={() => {
                          navigate('/register');
                          setMenuOpen(false);
                        }}
                      >
                        Get Started
                      </Button>
                    </>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>
    </header>
  );
};

export default Navbar;
