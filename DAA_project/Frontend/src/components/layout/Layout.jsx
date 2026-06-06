import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import Navbar from './Navbar';
import Footer from './Footer';

const pageVariants = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -12 },
};

const Layout = ({ showFooter = true }) => {
  const location = useLocation();
  const isAuthPage = ['/login', '/register'].includes(location.pathname);
  const isMapDiscovery = location.pathname === '/restaurants';

  return (
    <div className={`min-h-screen flex flex-col ${isMapDiscovery ? 'h-[100dvh] overflow-hidden' : ''}`}>
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      {!isAuthPage && <Navbar mapMode={isMapDiscovery} />}
      <AnimatePresence mode="wait">
        <motion.main
          id="main-content"
          key={location.pathname}
          variants={isMapDiscovery ? undefined : pageVariants}
          initial={isMapDiscovery ? false : 'initial'}
          animate={isMapDiscovery ? undefined : 'animate'}
          exit={isMapDiscovery ? undefined : 'exit'}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className={`flex-1 ${isMapDiscovery ? 'relative overflow-hidden' : ''}`}
        >
          <Outlet />
        </motion.main>
      </AnimatePresence>
      {showFooter && !isAuthPage && !isMapDiscovery && <Footer />}
    </div>
  );
};

export default Layout;
