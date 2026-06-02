import React, { useEffect, useState } from "react";
import "./stylesheet.css";

const COUNTRIES = [
  'Afghanistan','Albania','Algeria','Argentina','Australia','Austria',
  'Bangladesh','Belgium','Bolivia','Brazil','Canada','Chile','China',
  'Colombia','Croatia','Czech Republic','Denmark','Ecuador','Egypt',
  'Ethiopia','Finland','France','Germany','Ghana','Greece','Hungary',
  'India','Indonesia','Iran','Iraq','Ireland','Italy','Japan',
  'Jordan','Kazakhstan','Kenya','Lebanon','Libya','Malaysia','Mexico',
  'Morocco','Netherlands','New Zealand','Nigeria','Norway','Pakistan',
  'Peru','Philippines','Poland','Portugal','Romania','Russia',
  'Saudi Arabia','Senegal','Singapore','South Africa','South Korea',
  'Spain','Sudan','Sri Lanka','Sweden','Switzerland','Taiwan','Tanzania',
  'Thailand','Tunisia','Turkey','Uganda','Ukraine','United Arab Emirates',
  'United Kingdom','United States','Venezuela','Vietnam','Yemen','Zimbabwe',
];

const ALLOWED_EMAIL_DOMAINS = [
  'gmail.com','outlook.com','hotmail.com','yahoo.com','icloud.com',
  'live.com','msn.com','protonmail.com','aol.com','mail.com',
  'zoho.com','yandex.com','me.com','googlemail.com',
];

const COMMON_ALLERGENS = [
  'Peanuts','Tree Nuts','Milk','Eggs','Wheat','Soy','Fish','Shellfish','Sesame',
];

const HomePage = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalStep, setModalStep] = useState(1);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [successMessage, setSuccessMessage] = useState('');

  // ── Auth state ─────────────────────────────────────────────────────────────
  const [loggedInUser, setLoggedInUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('daa_user')) || null; }
    catch { return null; }
  });
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [loginError, setLoginError] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: '',
    country: '',
    allergies: '',
  });

  // ── Scroll animation ──────────────────────────────────────────────────────
  useEffect(() => {
    fetch('/api/hello')
      .then(res => res.json())
      .then(data => console.log('Backend:', data.message))
      .catch(err => console.error('Fetch error:', err));

    const observer = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in-view');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );

    setTimeout(() => {
      document.querySelectorAll('[data-animate]').forEach(el => observer.observe(el));
    }, 100);

    return () => observer.disconnect();
  }, []);

  // ── Close modal on backdrop click / Escape ────────────────────────────────
  useEffect(() => {
    const onBackdrop = e => { if (isModalOpen && e.target.classList.contains('modal')) closeModal(); };
    const onEsc      = e => { if (isModalOpen && e.key === 'Escape') closeModal(); };
    document.addEventListener('click', onBackdrop);
    document.addEventListener('keydown', onEsc);
    return () => {
      document.removeEventListener('click', onBackdrop);
      document.removeEventListener('keydown', onEsc);
    };
  }, [isModalOpen]);

  // ── Modal helpers ─────────────────────────────────────────────────────────
  const openModal = () => {
    setIsModalOpen(true);
    setModalStep(1);
    setError('');
    setFieldErrors({});
    setSuccessMessage('');
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setModalStep(1);
    setFormData({ firstName: '', lastName: '', email: '', password: '', confirmPassword: '', country: '', allergies: '' });
    setFieldErrors({});
    setError('');
    setSuccessMessage('');
    setShowPassword(false);
  };

  // ── Login modal helpers ───────────────────────────────────────────────────
  const openLoginModal = () => {
    setIsLoginModalOpen(true);
    setLoginForm({ email: '', password: '' });
    setLoginError('');
  };

  const closeLoginModal = () => {
    setIsLoginModalOpen(false);
    setLoginError('');
  };

  const handleLoginInput = e => {
    const { name, value } = e.target;
    setLoginForm(prev => ({ ...prev, [name]: value }));
    if (loginError) setLoginError('');
  };

  const handleLogin = async e => {
    e.preventDefault();
    if (!loginForm.email || !loginForm.password) {
      setLoginError('Please enter your email and password.');
      return;
    }
    setLoginLoading(true);
    setLoginError('');
    try {
      const res = await fetch('/api/users/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: loginForm.email.trim(), password: loginForm.password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setLoginError(data.error || 'Invalid email or password.');
        return;
      }
      const user = { firstName: data.firstName, lastName: data.lastName, token: data.token };
      localStorage.setItem('daa_user', JSON.stringify(user));
      setLoggedInUser(user);
      closeLoginModal();
    } catch {
      setLoginError('Network error. Please try again.');
    } finally {
      setLoginLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('daa_user');
    setLoggedInUser(null);
  };

  const handleInputChange = e => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) setFieldErrors(prev => ({ ...prev, [name]: '' }));
  };

  // ── Allergen tag toggle ───────────────────────────────────────────────────
  const toggleAllergen = tag => {
    const items = formData.allergies.split(',').map(s => s.trim()).filter(Boolean);
    const idx   = items.findIndex(s => s.toLowerCase() === tag.toLowerCase());
    const updated = idx === -1
      ? [...items, tag]
      : items.filter((_, i) => i !== idx);
    setFormData(prev => ({ ...prev, allergies: updated.join(', ') }));
  };

  const isAllergenSelected = tag =>
    formData.allergies.split(',').map(s => s.trim().toLowerCase()).includes(tag.toLowerCase());

  // ── Validation ────────────────────────────────────────────────────────────
  const validateStep1 = () => {
    const errors = {};

    if (!formData.firstName.trim())
      errors.firstName = 'First name is required';
    else if (formData.firstName.trim().length < 2)
      errors.firstName = 'Must be at least 2 characters';
    else if (!/^[a-zA-Z\s'-]+$/.test(formData.firstName.trim()))
      errors.firstName = 'Letters only';

    if (!formData.lastName.trim())
      errors.lastName = 'Last name is required';
    else if (formData.lastName.trim().length < 2)
      errors.lastName = 'Must be at least 2 characters';
    else if (!/^[a-zA-Z\s'-]+$/.test(formData.lastName.trim()))
      errors.lastName = 'Letters only';

    if (!formData.email.trim()) {
      errors.email = 'Email is required';
    } else if (!/^[^\s@]+@[a-zA-Z0-9]([a-zA-Z0-9-]*[a-zA-Z0-9])?(\.[a-zA-Z0-9]([a-zA-Z0-9-]*[a-zA-Z0-9])?)*\.[a-zA-Z]{2,}$/.test(formData.email)) {
      errors.email = 'Invalid email format';
    } else {
      const domain = formData.email.trim().split('@')[1]?.toLowerCase();
      if (!ALLOWED_EMAIL_DOMAINS.includes(domain)) {
        errors.email = `Email domain not accepted. Please use a valid provider (e.g. gmail.com, outlook.com)`;
      }
    }

    if (!formData.password)
      errors.password = 'Password is required';
    else if (formData.password.length < 8)
      errors.password = 'Must be at least 8 characters';

    if (!formData.confirmPassword)
      errors.confirmPassword = 'Please confirm your password';
    else if (formData.password !== formData.confirmPassword)
      errors.confirmPassword = 'Passwords do not match';

    if (!formData.country)
      errors.country = 'Please select your country';

    return errors;
  };

  const handleNextStep = e => {
    e.preventDefault();
    const errors = validateStep1();
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }
    setFieldErrors({});
    setModalStep(2);
  };

  const handleSubmit = async e => {
    e.preventDefault();
    setError('');

    try {
      const response = await fetch('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          firstName: formData.firstName.trim(),
          lastName:  formData.lastName.trim(),
          email:     formData.email.trim(),
          password:  formData.password,
          country:   formData.country,
          allergies: formData.allergies
            ? formData.allergies.split(',').map(s => s.trim()).filter(Boolean)
            : [],
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || 'Registration failed. Please try again.');
        return;
      }

      setSuccessMessage('Registration successful! Welcome to our community.');
      setTimeout(() => closeModal(), 2500);
    } catch (err) {
      setError('Network error. Please check your connection and try again.');
    }
  };

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <>
      <header>
        <nav className="navbar">
          <a href="#home" className="nav-branding">DAA</a>
          <ul className={`nav-menu ${menuOpen ? 'active' : ''}`}>
            <li className="nav-item"><a href="#home"     className="nav-link">Home</a></li>
            <li className="nav-item"><a href="#about"    className="nav-link">About</a></li>
            <li className="nav-item"><a href="#features" className="nav-link">Features</a></li>
            <li className="nav-item"><a href="#contact"  className="nav-link">Contact</a></li>
            <li className="nav-item">
              {loggedInUser ? (
                <span className="nav-user-name">Hi, {loggedInUser.firstName}</span>
              ) : (
                <button className="nav-login-btn" onClick={openLoginModal}>Log In</button>
              )}
            </li>
          </ul>
          <div
            className={`hamburger ${menuOpen ? 'active' : ''}`}
            onClick={() => setMenuOpen(prev => !prev)}
            role="button"
            aria-label="Toggle navigation menu"
            aria-expanded={menuOpen}
          >
            <span className="bar"></span>
            <span className="bar"></span>
            <span className="bar"></span>
          </div>
        </nav>
      </header>

      <main>
        {/* ── Hero ── */}
        <section id="home" className="home-section" data-animate>
          <div className="hero-contents">
            <h1>Discover Allergy-Friendly Dining</h1>
            <p>Helping you enjoy safe, worry-free meals tailored to your dietary needs.</p>
            <div className="cta-buttons">
              <a href="#search" className="btn-primary">Search Restaurants</a>
              {loggedInUser ? (
                <button className="btn-secondary" onClick={handleLogout}>
                  Log Out
                </button>
              ) : (
                <button className="btn-secondary" onClick={openModal} aria-label="Create Your Profile">
                  Create Your Profile
                </button>
              )}
            </div>
          </div>
        </section>

        {/* ── Registration Modal ── */}
        <div className={`modal ${isModalOpen ? '' : 'hidden'}`} role="dialog" aria-modal="true" aria-label="Registration">
          <div className="modal-content">
            <button className="close-btn" onClick={closeModal} aria-label="Close">&times;</button>

            {successMessage ? (
              <div className="success-message">
                <div className="success-icon">✓</div>
                <h2>You're in!</h2>
                <p>{successMessage}</p>
              </div>
            ) : (
              <>
                {/* Step indicator */}
                <div className="step-indicator">
                  <div className={`step-bubble ${modalStep >= 1 ? 'active' : ''}`}>1</div>
                  <div className={`step-line ${modalStep >= 2 ? 'done' : ''}`}></div>
                  <div className={`step-bubble ${modalStep >= 2 ? 'active' : ''}`}>2</div>
                </div>

                <h2 className="modal-title">
                  {modalStep === 1 ? 'Create Your Account' : 'Your Allergies'}
                </h2>
                <p className="modal-subtitle">
                  {modalStep === 1
                    ? 'Step 1 of 2 — Personal details'
                    : 'Step 2 of 2 — Help us keep you safe'}
                </p>

                {error && <div className="error-message">{error}</div>}

                {/* ── Step 1 ── */}
                {modalStep === 1 && (
                  <form onSubmit={handleNextStep} noValidate>
                    <div className="form-row">
                      <div className="form-group">
                        <label htmlFor="firstName">First Name</label>
                        <input
                          type="text"
                          id="firstName"
                          name="firstName"
                          value={formData.firstName}
                          onChange={handleInputChange}
                          placeholder="John"
                          className={fieldErrors.firstName ? 'input-error' : ''}
                        />
                        {fieldErrors.firstName && <span className="field-error">{fieldErrors.firstName}</span>}
                      </div>
                      <div className="form-group">
                        <label htmlFor="lastName">Last Name</label>
                        <input
                          type="text"
                          id="lastName"
                          name="lastName"
                          value={formData.lastName}
                          onChange={handleInputChange}
                          placeholder="Doe"
                          className={fieldErrors.lastName ? 'input-error' : ''}
                        />
                        {fieldErrors.lastName && <span className="field-error">{fieldErrors.lastName}</span>}
                      </div>
                    </div>

                    <div className="form-group">
                      <label htmlFor="email">Email Address</label>
                      <input
                        type="email"
                        id="email"
                        name="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        placeholder="john.doe@example.com"
                        className={fieldErrors.email ? 'input-error' : ''}
                      />
                      {fieldErrors.email && <span className="field-error">{fieldErrors.email}</span>}
                    </div>

                    <div className="form-group">
                      <label htmlFor="password">Password</label>
                      <div className="password-wrapper">
                        <input
                          type={showPassword ? 'text' : 'password'}
                          id="password"
                          name="password"
                          value={formData.password}
                          onChange={handleInputChange}
                          placeholder="At least 8 characters"
                          className={fieldErrors.password ? 'input-error' : ''}
                        />
                        <button
                          type="button"
                          className="show-password-btn"
                          onClick={() => setShowPassword(prev => !prev)}
                          aria-label={showPassword ? 'Hide password' : 'Show password'}
                        >
                          {showPassword ? 'Hide' : 'Show'}
                        </button>
                      </div>
                      {fieldErrors.password && <span className="field-error">{fieldErrors.password}</span>}
                    </div>

                    <div className="form-group">
                      <label htmlFor="confirmPassword">Confirm Password</label>
                      <input
                        type="password"
                        id="confirmPassword"
                        name="confirmPassword"
                        value={formData.confirmPassword}
                        onChange={handleInputChange}
                        placeholder="Re-enter your password"
                        className={fieldErrors.confirmPassword ? 'input-error' : ''}
                      />
                      {fieldErrors.confirmPassword && <span className="field-error">{fieldErrors.confirmPassword}</span>}
                    </div>

                    <div className="form-group">
                      <label htmlFor="country">Country</label>
                      <select
                        id="country"
                        name="country"
                        value={formData.country}
                        onChange={handleInputChange}
                        className={fieldErrors.country ? 'input-error' : ''}
                      >
                        <option value="">Select your country</option>
                        {COUNTRIES.map(c => (
                          <option key={c} value={c}>{c}</option>
                        ))}
                      </select>
                      {fieldErrors.country && <span className="field-error">{fieldErrors.country}</span>}
                    </div>

                    <button type="submit" className="btn">Continue &rarr;</button>
                  </form>
                )}

                {/* ── Step 2 ── */}
                {modalStep === 2 && (
                  <form onSubmit={handleSubmit}>
                    <div className="form-group">
                      <label htmlFor="allergies">Allergic Ingredients</label>
                      <p className="field-hint">Click the common allergens below, or type your own separated by commas.</p>

                      <div className="allergen-tags">
                        {COMMON_ALLERGENS.map(tag => (
                          <button
                            key={tag}
                            type="button"
                            className={`allergen-tag ${isAllergenSelected(tag) ? 'selected' : ''}`}
                            onClick={() => toggleAllergen(tag)}
                          >
                            {tag}
                          </button>
                        ))}
                      </div>

                      <textarea
                        id="allergies"
                        name="allergies"
                        value={formData.allergies}
                        onChange={handleInputChange}
                        placeholder="e.g. peanuts, shellfish, dairy, sesame"
                        rows={3}
                      />
                    </div>

                    <div className="modal-actions">
                      <button type="button" className="btn btn-back" onClick={() => setModalStep(1)}>
                        &larr; Back
                      </button>
                      <button type="submit" className="btn">
                        Create Account
                      </button>
                    </div>
                  </form>
                )}
              </>
            )}
          </div>
        </div>

        {/* ── Login Modal ── */}
        {isLoginModalOpen && (
          <div className="modal" role="dialog" aria-modal="true" aria-label="Login" onClick={e => { if (e.target.classList.contains('modal')) closeLoginModal(); }}>
            <div className="modal-content">
              <button className="close-btn" onClick={closeLoginModal} aria-label="Close">&times;</button>
              <h2 className="modal-title">Welcome Back</h2>
              <p className="modal-subtitle">Sign in to your account</p>
              {loginError && <div className="error-message">{loginError}</div>}
              <form onSubmit={handleLogin} noValidate>
                <div className="form-group">
                  <label htmlFor="login-email">Email Address</label>
                  <input
                    type="email"
                    id="login-email"
                    name="email"
                    value={loginForm.email}
                    onChange={handleLoginInput}
                    placeholder="john.doe@example.com"
                    autoComplete="email"
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="login-password">Password</label>
                  <input
                    type="password"
                    id="login-password"
                    name="password"
                    value={loginForm.password}
                    onChange={handleLoginInput}
                    placeholder="Your password"
                    autoComplete="current-password"
                  />
                </div>
                <button type="submit" className="btn" disabled={loginLoading}>
                  {loginLoading ? 'Signing in…' : 'Sign In'}
                </button>
              </form>
            </div>
          </div>
        )}

        {/* ── Features ── */}
        <section id="features" className="features" data-animate>
          <h2 className="section-title">Features</h2>
          <div className="features-container">
            <div className="feature-box" data-animate>
              <i className="fas fa-utensils"></i>
              <h3>Allergy-friendly Dishes</h3>
              <p>Discover a curated selection of dishes specifically designed for your dietary needs.</p>
            </div>
            <div className="feature-box" data-animate>
              <i className="fas fa-map-marker-alt"></i>
              <h3>Nearby Restaurants</h3>
              <p>Find restaurants nearby offering safe dining options for your allergies.</p>
            </div>
          </div>
        </section>

        <section className="hero" data-animate>
          <div className="hero-content">
            <h1>Dining Allergy Awareness</h1>
            <p>Find restaurants nearby offering safe dining options for your allergies.</p>
            <a href="#features" className="btn hero-btn">Explore Features</a>
          </div>
        </section>

        <section id="about" className="about-section" data-animate>
          <div className="about-content">
            <h2>About Me</h2>
            <p>
              As a person who suffers from severe allergies to ingredients like soy oil, sesame, eggplants, tahini, and nuts,
              I've had unpleasant dining experiences. My mission is to create a safe and pleasant dining experience for others with allergies.
            </p>
          </div>
        </section>

        <section id="contact" data-animate>
          <h2>Contact Me</h2>
          <p>Reach out for inquiries and feedback.</p>
        </section>
      </main>

      <section className="cta-section" data-animate>
        <div className="cta-content">
          <h2>Take Control of Your Dining Experience</h2>
          <p>Create a personalized list of dishes tailored to your allergy needs.</p>
          <button className="cta-btn" onClick={openModal}>Get Started</button>
        </div>
      </section>

      <section id="search" className="search-explore-section" data-animate>
        <div className="search-container">
          <h2>Find Allergy-Friendly Options Near You</h2>
          <form id="search-form">
            <input type="text" placeholder="Search for restaurants, dishes, or cuisines..." id="search-bar" required />
            <button type="submit" className="search-btn">Search</button>
          </form>
        </div>
        <div className="explore-categories">
          <h3>Explore Categories</h3>
          <div className="categories-grid">
            <div className="category">
              <a href="#category1">
                <img src="/vegetarian_category.jpg" alt="Vegetarian" loading="lazy" />
                <p>Vegetarian</p>
              </a>
            </div>
            <div className="category">
              <a href="#category2">
                <img src="/Gluten_free_dish.jpg" alt="Gluten-Free" loading="lazy" />
                <p>Gluten-Free</p>
              </a>
            </div>
            <div className="category">
              <a href="#category3">
                <img src="/Vegan_dish.jpg" alt="Vegan dish" loading="lazy" />
                <p>Vegan</p>
              </a>
            </div>
            <div className="category">
              <a href="#category4">
                <img src="/nut_free_dish.jpg" alt="Nut-Free" loading="lazy" />
                <p>Nut-Free</p>
              </a>
            </div>
          </div>
        </div>
      </section>

      <footer className="footer">
        <div className="footer-container">
          <div className="footer-logo">
            <a href="#home">DAA</a>
            <p>Your personalized dining assistant for allergy-friendly meals.</p>
          </div>
          <div className="footer-links">
            <h4>Quick Links</h4>
            <ul>
              <li><a href="#home">Home</a></li>
              <li><a href="#about">About</a></li>
              <li><a href="#features">Features</a></li>
              <li><a href="#contact">Contact</a></li>
            </ul>
          </div>
          <div className="footer-contact">
            <h4>Contact Us</h4>
            <p>Email: <a href="mailto:DAA@outlook.com">DAA@outlook.com</a></p>
          </div>
          <div className="footer-social">
            <h4>Follow Us</h4>
            <a href="#"><i className="fab fa-facebook"></i></a>
            <a href="#"><i className="fab fa-instagram"></i></a>
            <a href="#"><i className="fab fa-twitter"></i></a>
          </div>
        </div>
      </footer>
    </>
  );
};

export default HomePage;