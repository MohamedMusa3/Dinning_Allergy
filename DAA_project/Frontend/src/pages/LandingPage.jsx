import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  IoRestaurant,
  IoShieldCheckmark,
  IoSearch,
  IoMap,
  IoNutrition,
  IoStatsChart,
  IoGrid,
  IoLeaf,
} from 'react-icons/io5';
import Button from '../components/ui/Button';
import SearchBar from '../components/ui/SearchBar';
import AnimatedSection, { StaggerContainer, StaggerItem } from '../components/ui/AnimatedSection';
import { EXAMPLE_SCENARIOS, PLATFORM_FEATURES } from '../data/mockRestaurants';
import { useAuth } from '../context/AuthContext';

const featureIcons = {
  shield: IoShieldCheckmark,
  restaurants: IoRestaurant,
  allergens: IoNutrition,
  search: IoSearch,
};

const heroPreview = [
  { label: 'Allergy profile', description: 'Track your allergens', Icon: IoShieldCheckmark },
  { label: 'Sample menus', description: 'Preview dish risk labels', Icon: IoRestaurant },
  { label: 'Browse & filter', description: 'Explore demo restaurants', Icon: IoSearch },
  { label: 'Dashboard', description: 'Your personalized view', Icon: IoGrid },
];

const features = [
  {
    icon: IoNutrition,
    title: 'Allergy-Friendly Dishes',
    description:
      'Discover curated dishes designed for your dietary needs with transparent ingredient lists.',
  },
  {
    icon: IoMap,
    title: 'Nearby Safe Restaurants',
    description:
      'Browse sample listings with allergy scores and dietary tags for demonstration.',
  },
  {
    icon: IoSearch,
    title: 'Smart Search & Filters',
    description:
      'Instant search with allergen-aware filtering so you dine with confidence.',
  },
  {
    icon: IoShieldCheckmark,
    title: 'Safety Scores',
    description:
      'Every restaurant rated on allergy awareness, cross-contamination practices, and menu clarity.',
  },
];

const categories = [
  { name: 'Vegetarian', image: '/vegetarian_category.jpg' },
  { name: 'Gluten-Free', image: '/Gluten_free_dish.jpg' },
  { name: 'Vegan', image: '/Vegan_dish.jpg' },
  { name: 'Nut-Free', image: '/nut_free_dish.jpg' },
];

const LandingPage = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [searchQuery, setSearchQuery] = React.useState('');

  const handleSearch = (q) => navigate(`/restaurants?q=${encodeURIComponent(q)}`);

  return (
    <>
      {/* Hero */}
      <section className="relative min-h-[90vh] flex items-center overflow-hidden">
        <div className="absolute inset-0 bg-hero-gradient" aria-hidden />
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.15'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          }}
          aria-hidden
        />

        <div className="section-container relative z-10 py-20">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            >
              <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary-gold text-primary-green-dark text-sm font-semibold mb-6 shadow-gold">
                <IoShieldCheckmark className="w-4 h-4" aria-hidden />
                Prototype — allergy-aware dining
              </span>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white leading-tight mb-6">
                Discover Allergy-Friendly Dining
              </h1>
              <p className="text-lg sm:text-xl text-white/90 mb-8 max-w-xl leading-relaxed">
                Enjoy safe, worry-free meals tailored to your dietary needs. We help you find
                restaurants that take your allergies seriously.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 mb-8">
                <Button
                  size="lg"
                  variant="cream"
                  onClick={() => navigate('/restaurants')}
                >
                  Search Restaurants
                </Button>
                {isAuthenticated ? (
                  <Button
                    size="lg"
                    variant="secondary"
                    className="!border-primary-gold !bg-transparent !text-white hover:!bg-primary-gold hover:!text-primary-green-dark"
                    onClick={() => navigate('/dashboard')}
                  >
                    Go to Dashboard
                  </Button>
                ) : (
                  <Button
                    size="lg"
                    variant="secondary"
                    className="!border-primary-gold !bg-transparent !text-white hover:!bg-primary-gold hover:!text-primary-green-dark"
                    onClick={() => navigate('/register')}
                  >
                    Create Your Profile
                  </Button>
                )}
              </div>
              <div className="max-w-lg">
                <SearchBar
                  value={searchQuery}
                  onChange={setSearchQuery}
                  onSubmit={handleSearch}
                  placeholder="Search restaurants near you..."
                />
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.7, delay: 0.2 }}
              className="hidden lg:block"
            >
              <div className="relative">
                <div className="glass-panel rounded-4xl p-8 shadow-lift">
                  <div className="grid grid-cols-2 gap-4">
                    {heroPreview.map((item, idx) => (
                      <div key={item.label} className="neu-card p-4 text-center">
                        <item.Icon
                          className={`w-8 h-8 mx-auto ${
                            idx % 2 === 0 ? 'text-primary-orange' : 'text-primary-green'
                          }`}
                          aria-hidden
                        />
                        <p className="text-sm font-bold text-primary-green-dark mt-2">{item.label}</p>
                        <p className="text-xs text-accent-gray-dark mt-1">{item.description}</p>
                      </div>
                    ))}
                  </div>
                </div>
                <motion.div
                  animate={{ y: [0, -10, 0] }}
                  transition={{ repeat: Infinity, duration: 4, ease: 'easeInOut' }}
                  className="absolute -top-4 -right-4 w-20 h-20 rounded-full bg-primary-orange flex items-center justify-center shadow-lift"
                  aria-hidden
                >
                  <IoLeaf className="w-10 h-10 text-white" />
                </motion.div>
                <motion.div
                  animate={{ y: [0, 10, 0] }}
                  transition={{ repeat: Infinity, duration: 5, ease: 'easeInOut' }}
                  className="absolute -bottom-4 -left-4 w-16 h-16 rounded-full bg-primary-gold flex items-center justify-center shadow-gold"
                  aria-hidden
                >
                  <IoShieldCheckmark className="w-8 h-8 text-primary-green-dark" />
                </motion.div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Prototype capabilities */}
      <section className="py-16 bg-primary-bisque" aria-label="What you can try in this prototype">
        <div className="section-container">
          <AnimatedSection className="text-center mb-10">
            <h2 className="text-2xl font-bold text-primary-green-dark mb-2">What you can explore</h2>
            <div className="accent-bar mb-4" />
            <p className="text-accent-gray-dark text-sm max-w-xl mx-auto">
              This build uses sample restaurants and menus to preview the experience — not live listings.
            </p>
          </AnimatedSection>
          <StaggerContainer className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {PLATFORM_FEATURES.map((item) => {
              const Icon = featureIcons[item.icon];
              return (
                <StaggerItem key={item.label}>
                  <div className="text-center p-6 rounded-3xl bg-white border border-primary-gold/30 hover:shadow-gold transition-shadow h-full">
                    <Icon className="w-8 h-8 text-primary-orange mx-auto mb-3" aria-hidden />
                    <p className="text-base font-bold text-primary-green">{item.label}</p>
                    <p className="text-sm text-accent-gray-dark mt-2">{item.description}</p>
                  </div>
                </StaggerItem>
              );
            })}
          </StaggerContainer>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-24 bg-white">
        <div className="section-container">
          <AnimatedSection className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-primary-green-dark mb-4">
              Everything You Need to Dine Safely
            </h2>
            <div className="accent-bar mb-6" />
            <p className="text-lg text-accent-gray-dark max-w-2xl mx-auto">
              Powerful features designed for people managing food allergies and dietary restrictions.
            </p>
          </AnimatedSection>

          <StaggerContainer className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature) => (
              <StaggerItem key={feature.title}>
                <motion.div
                  className="glass-panel rounded-3xl p-6 h-full hover:shadow-lift transition-shadow"
                  whileHover={{ y: -4 }}
                >
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary-gold/40 to-primary-orange/20 flex items-center justify-center mb-4 border border-primary-gold/30">
                    <feature.icon className="w-7 h-7 text-primary-green" aria-hidden />
                  </div>
                  <h3 className="text-lg font-bold text-primary-green-dark mb-2">{feature.title}</h3>
                  <p className="text-sm text-accent-gray-dark leading-relaxed">{feature.description}</p>
                </motion.div>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </div>
      </section>

      {/* Categories */}
      <section className="py-24 bg-primary-bisque">
        <div className="section-container">
          <AnimatedSection className="text-center mb-12">
            <h2 className="text-3xl font-bold text-primary-green-dark mb-4">Explore Categories</h2>
            <div className="accent-bar mb-4" />
            <p className="text-accent-gray-dark">Sample filters for the restaurant demo</p>
          </AnimatedSection>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {categories.map((cat, i) => (
              <AnimatedSection key={cat.name} delay={i * 0.1}>
                <Link
                  to={`/restaurants?category=${cat.name.toLowerCase()}`}
                  className="block group"
                >
                  <motion.div
                    className="relative h-48 rounded-3xl shadow-card overflow-hidden ring-2 ring-transparent group-hover:ring-primary-gold transition-all"
                    whileHover={{ scale: 1.03 }}
                  >
                    <img
                      src={cat.image}
                      alt={cat.name}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                      loading="lazy"
                    />
                    <div
                      className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent"
                      aria-hidden
                    />
                    <span className="absolute bottom-0 left-0 right-0 p-4 font-bold text-lg text-white">
                      {cat.name}
                    </span>
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/15 transition-colors" />
                  </motion.div>
                </Link>
              </AnimatedSection>
            ))}
          </div>
        </div>
      </section>

      {/* Example scenarios */}
      <section className="py-24 bg-white">
        <div className="section-container">
          <AnimatedSection className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Example scenarios</h2>
            <p className="text-gray-600">
              Illustrative use cases for this prototype — not reviews from real users
            </p>
          </AnimatedSection>

          <div className="grid md:grid-cols-3 gap-6">
            {EXAMPLE_SCENARIOS.map((t, i) => (
              <AnimatedSection key={t.id} delay={i * 0.15}>
                <blockquote className="rounded-3xl p-6 h-full bg-primary-bisque border border-primary-gold/40 shadow-soft">
                  <p className="text-accent-gray-dark italic mb-6 leading-relaxed">&ldquo;{t.quote}&rdquo;</p>
                  <footer className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-primary-orange text-white flex items-center justify-center font-bold">
                      {t.avatar}
                    </div>
                    <div>
                      <cite className="not-italic font-semibold text-gray-900">{t.name}</cite>
                      <p className="text-sm text-gray-500">{t.role}</p>
                    </div>
                  </footer>
                </blockquote>
              </AnimatedSection>
            ))}
          </div>
        </div>
      </section>

      {/* About */}
      <section id="about" className="py-24 bg-primary-bisque">
        <div className="section-container">
          <AnimatedSection>
            <div className="max-w-3xl mx-auto text-center bg-white rounded-4xl p-10 sm:p-14 border-2 border-primary-gold/50 shadow-gold">
              <IoStatsChart className="w-12 h-12 text-primary-orange mx-auto mb-6" aria-hidden />
              <h2 className="text-3xl font-bold text-gray-900 mb-6">Our Mission</h2>
              <p className="text-lg text-gray-600 leading-relaxed">
                As someone who suffers from severe allergies to ingredients like soy oil, sesame,
                eggplants, tahini, and nuts, I&apos;ve experienced how challenging dining out can be.
                DAA exists to create safe, pleasant dining experiences for everyone managing food
                allergies — because everyone deserves to enjoy a meal without fear.
              </p>
            </div>
          </AnimatedSection>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 bg-cta-gradient relative overflow-hidden">
        <div className="absolute inset-0 opacity-20" aria-hidden>
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary-gold rounded-full blur-3xl" />
          <div className="absolute bottom-0 right-1/4 w-64 h-64 bg-white rounded-full blur-3xl" />
        </div>
        <AnimatedSection className="section-container relative text-center">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
            Take Control of Your Dining Experience
          </h2>
          <p className="text-white/90 text-lg mb-8 max-w-xl mx-auto">
            Try the prototype with a sample allergy profile and demo restaurant listings.
          </p>
          <Button
            size="lg"
            variant="cream"
            onClick={() => navigate(isAuthenticated ? '/dashboard' : '/register')}
          >
            {isAuthenticated ? 'View Dashboard' : 'Try the prototype'}
          </Button>
        </AnimatedSection>
      </section>
    </>
  );
};

export default LandingPage;
