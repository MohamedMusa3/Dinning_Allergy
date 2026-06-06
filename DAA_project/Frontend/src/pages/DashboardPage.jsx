import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  IoRestaurant,
  IoShieldCheckmark,
  IoEye,
  IoTrendingUp,
  IoAdd,
  IoMap,
} from 'react-icons/io5';
import { useAuth } from '../context/AuthContext';
import { MOCK_MENU_ITEMS } from '../data/mockRestaurants';
import { fetchRestaurants, sortRestaurants } from '../services/restaurantService';
import { useGeolocation } from '../hooks/useGeolocation';
import AllergenIcon from '../components/icons/AllergenIcon';
import Button from '../components/ui/Button';
import RestaurantCard from '../components/restaurants/RestaurantCard';
import AnimatedSection, { StaggerContainer, StaggerItem } from '../components/ui/AnimatedSection';
import Badge from '../components/ui/Badge';

const DashboardPage = () => {
  const { user, allergies, recentRestaurants, isAuthenticated, addRecentRestaurant } = useAuth();
  const navigate = useNavigate();
  const { location } = useGeolocation();
  const [recommended, setRecommended] = useState([]);

  useEffect(() => {
    if (!isAuthenticated) return;
    fetchRestaurants({
      token: user?.token,
      userLocation: location,
      userAllergies: allergies,
    }).then(({ restaurants }) => {
      const sorted = sortRestaurants(restaurants, allergies.length ? 'score' : 'rating');
      setRecommended(sorted.slice(0, 3));
    });
  }, [isAuthenticated, user?.token, location, allergies]);

  if (!isAuthenticated) {
    return (
      <div className="section-container py-24 text-center">
        <IoShieldCheckmark className="w-16 h-16 text-primary-green mx-auto mb-6" />
        <h1 className="text-2xl font-bold text-gray-900 mb-4">Sign in to view your dashboard</h1>
        <p className="text-gray-600 mb-8">
          Create an account to manage your allergy profile and recommendations.
        </p>
        <div className="flex gap-4 justify-center">
          <Button onClick={() => navigate('/login')}>Sign In</Button>
          <Button variant="secondary" onClick={() => navigate('/register')}>
            Create Account
          </Button>
        </div>
      </div>
    );
  }

  const recent = recentRestaurants.length > 0 ? recentRestaurants : recommended.slice(0, 2);

  const stats = [
    { label: 'Allergies in profile', value: allergies.length || '—', icon: IoShieldCheckmark },
    { label: 'Tracked allergens', value: allergies.length, icon: IoRestaurant },
    { label: 'Recently viewed', value: recentRestaurants.length, icon: IoEye },
    { label: 'Sample menu items', value: MOCK_MENU_ITEMS.length, icon: IoTrendingUp },
  ];

  return (
    <div className="bg-primary-beige min-h-screen">
      <section className="bg-hero-gradient text-white py-12 sm:py-16">
        <div className="section-container">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <p className="text-white/80 text-sm font-medium mb-1">Welcome back,</p>
            <h1 className="text-3xl sm:text-4xl font-bold mb-2">
              {user?.firstName} {user?.lastName}
            </h1>
            <p className="text-white/90 max-w-xl">
              Your allergy-aware dashboard for Rochester, NY — map, menus, and personalized safety scores.
            </p>
            <Link
              to="/restaurants"
              className="inline-flex items-center gap-2 mt-6 px-5 py-2.5 rounded-xl bg-white/20 hover:bg-white/30 font-semibold text-sm transition-colors"
            >
              <IoMap aria-hidden />
              Explore map & restaurants
            </Link>
          </motion.div>
        </div>
      </section>

      <div className="section-container py-10 space-y-12">
        <StaggerContainer className="grid grid-cols-2 lg:grid-cols-4 gap-4 -mt-16 relative z-10">
          {stats.map((stat) => (
            <StaggerItem key={stat.label}>
              <div className="glass-panel rounded-3xl p-5 hover:shadow-lift transition-shadow">
                <stat.icon className="w-6 h-6 text-primary-green mb-3" aria-hidden />
                <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                <p className="text-sm text-gray-600">{stat.label}</p>
              </div>
            </StaggerItem>
          ))}
        </StaggerContainer>

        <AnimatedSection>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Your Allergy Profile</h2>
            <Link to="/register">
              <Button variant="ghost" size="sm">
                <IoAdd className="w-4 h-4" aria-hidden />
                Update
              </Button>
            </Link>
          </div>

          {allergies.length === 0 ? (
            <div className="glass-panel rounded-3xl p-8 text-center">
              <p className="text-gray-600 mb-4">
                No allergies added yet. Complete your profile to get personalized menu analysis.
              </p>
              <Button size="sm" onClick={() => navigate('/register')}>
                Add Allergies
              </Button>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {allergies.map((allergy, i) => (
                <motion.div
                  key={allergy}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.05 }}
                  className="neu-card p-5 flex items-center gap-4"
                >
                  <AllergenIcon name={allergy} className="w-8 h-8 text-primary-green shrink-0" />
                  <div>
                    <p className="font-bold text-gray-900">{allergy}</p>
                    <Badge variant="outline" className="mt-1">
                      Tracked
                    </Badge>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </AnimatedSection>

        <AnimatedSection>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900">
              {allergies.length ? 'Recommended for you' : 'Top picks in Rochester'}
            </h2>
            <Link to="/restaurants" className="text-primary-green font-semibold text-sm hover:underline">
              View map →
            </Link>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {recommended.map((r) => (
              <RestaurantCard key={r.id} restaurant={r} onView={addRecentRestaurant} />
            ))}
          </div>
        </AnimatedSection>

        <AnimatedSection>
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Recently Viewed</h2>
          <div className="grid sm:grid-cols-2 gap-6">
            {recent.map((r) => (
              <RestaurantCard key={r.id} restaurant={r} onView={addRecentRestaurant} />
            ))}
          </div>
        </AnimatedSection>
      </div>
    </div>
  );
};

export default DashboardPage;
