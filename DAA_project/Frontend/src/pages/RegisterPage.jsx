import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { IoEye, IoEyeOff, IoCheckmarkCircle } from 'react-icons/io5';
import Input, { Select, TextArea } from '../components/ui/Input';
import Button from '../components/ui/Button';
import AllergenTag from '../components/ui/AllergenTag';
import PasswordStrength from '../components/ui/PasswordStrength';
import { useAuth } from '../context/AuthContext';
import { COUNTRIES, COMMON_ALLERGENS } from '../data/constants';
import { validateRegistrationStep1 } from '../utils/validation';
import Logo from '../components/ui/Logo';

const RegisterPage = () => {
  const navigate = useNavigate();
  const { register } = useAuth();
  const [step, setStep] = useState(1);
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: '',
    country: '',
    allergies: '',
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) setFieldErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const toggleAllergen = (tag) => {
    const items = formData.allergies.split(',').map((s) => s.trim()).filter(Boolean);
    const idx = items.findIndex((s) => s.toLowerCase() === tag.toLowerCase());
    const updated = idx === -1 ? [...items, tag] : items.filter((_, i) => i !== idx);
    setFormData((prev) => ({ ...prev, allergies: updated.join(', ') }));
  };

  const isAllergenSelected = (tag) =>
    formData.allergies.split(',').map((s) => s.trim().toLowerCase()).includes(tag.toLowerCase());

  const handleNext = (e) => {
    e.preventDefault();
    const errors = validateRegistrationStep1(formData);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }
    setFieldErrors({});
    setStep(2);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await register(formData);
      setSuccess(true);
      setTimeout(() => navigate('/login'), 2500);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-primary-beige p-6">
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="text-center glass-panel rounded-4xl p-12 max-w-md"
        >
          <Logo asLink={false} size="lg" className="mx-auto mb-6 justify-center" />
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', delay: 0.2 }}
          >
            <IoCheckmarkCircle className="w-20 h-20 text-primary-green mx-auto mb-6" />
          </motion.div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">You&apos;re in!</h2>
          <p className="text-gray-600">Registration successful! Redirecting to sign in...</p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        className="hidden lg:flex flex-col justify-center p-12 bg-hero-gradient text-white relative overflow-hidden"
      >
        <div className="relative z-10 max-w-md">
          <Logo to="/" size="lg" variant="contained" className="mb-12" />
          <h1 className="text-4xl font-bold mb-6">Join our community</h1>
          <p className="text-white/90 text-lg leading-relaxed">
            Create your allergy profile and discover restaurants that prioritize your safety.
          </p>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        className="flex flex-col justify-center px-6 py-12 sm:px-12 bg-primary-beige overflow-y-auto"
      >
        <div className="max-w-lg w-full mx-auto">
          <Logo to="/" size="md" className="lg:hidden mb-6" />

          {/* Step indicator */}
          <div className="flex items-center justify-center gap-2 mb-8" aria-label={`Step ${step} of 2`}>
            {[1, 2].map((s) => (
              <React.Fragment key={s}>
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-colors ${
                    step >= s ? 'bg-primary-green text-white' : 'bg-accent-gray text-gray-500'
                  }`}
                >
                  {s}
                </div>
                {s < 2 && (
                  <div
                    className={`w-16 h-1 rounded-full transition-colors ${
                      step > 1 ? 'bg-primary-green' : 'bg-accent-gray'
                    }`}
                  />
                )}
              </React.Fragment>
            ))}
          </div>

          <h2 className="text-2xl font-bold text-gray-900 text-center mb-1">
            {step === 1 ? 'Create Your Account' : 'Your Allergies'}
          </h2>
          <p className="text-center text-gray-500 text-sm mb-6">
            {step === 1 ? 'Step 1 of 2 — Personal details' : 'Step 2 of 2 — Help us keep you safe'}
          </p>

          {error && (
            <div className="mb-4 p-4 rounded-2xl bg-red-50 border border-red-200 text-risk-high text-sm" role="alert">
              {error}
            </div>
          )}

          <AnimatePresence mode="wait">
            {step === 1 ? (
              <motion.form
                key="step1"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                onSubmit={handleNext}
                className="space-y-4"
                noValidate
              >
                <div className="grid sm:grid-cols-2 gap-4">
                  <Input
                    label="First Name"
                    id="firstName"
                    name="firstName"
                    value={formData.firstName}
                    onChange={handleChange}
                    placeholder="John"
                    error={fieldErrors.firstName}
                  />
                  <Input
                    label="Last Name"
                    id="lastName"
                    name="lastName"
                    value={formData.lastName}
                    onChange={handleChange}
                    placeholder="Doe"
                    error={fieldErrors.lastName}
                  />
                </div>

                <Input
                  label="Email Address"
                  id="email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="john.doe@gmail.com"
                  error={fieldErrors.email}
                />

                <div className="space-y-1.5">
                  <label htmlFor="password" className="block text-sm font-semibold text-gray-800">
                    Password
                  </label>
                  <div className="relative">
                    <input
                      id="password"
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      value={formData.password}
                      onChange={handleChange}
                      placeholder="At least 8 characters"
                      className={`w-full px-4 py-3 pr-12 rounded-xl border-2 bg-white/80 focus:border-primary-green focus:outline-none ${
                        fieldErrors.password ? 'border-risk-high' : 'border-primary-gold/50'
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <IoEyeOff className="w-5 h-5" /> : <IoEye className="w-5 h-5" />}
                    </button>
                  </div>
                  <PasswordStrength password={formData.password} />
                  {fieldErrors.password && (
                    <p className="text-sm text-risk-high">{fieldErrors.password}</p>
                  )}
                </div>

                <Input
                  label="Confirm Password"
                  id="confirmPassword"
                  name="confirmPassword"
                  type="password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  placeholder="Re-enter your password"
                  error={fieldErrors.confirmPassword}
                />

                <Select
                  label="Country"
                  id="country"
                  name="country"
                  value={formData.country}
                  onChange={handleChange}
                  error={fieldErrors.country}
                >
                  <option value="">Select your country</option>
                  {COUNTRIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </Select>

                <Button type="submit" className="w-full">
                  Continue →
                </Button>

                <p className="text-center text-sm text-gray-600">
                  Already have an account?{' '}
                  <Link to="/login" className="text-primary-green font-semibold hover:underline">
                    Sign in
                  </Link>
                </p>
              </motion.form>
            ) : (
              <motion.form
                key="step2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                onSubmit={handleSubmit}
                className="space-y-4"
              >
                <div>
                  <label className="block text-sm font-semibold text-gray-800 mb-2">
                    Allergic Ingredients
                  </label>
                  <p className="text-xs text-gray-500 mb-3">
                    Click common allergens below, or type your own separated by commas.
                  </p>
                  <div className="flex flex-wrap gap-2 mb-4">
                    {COMMON_ALLERGENS.map((tag) => (
                      <AllergenTag
                        key={tag}
                        label={tag}
                        selected={isAllergenSelected(tag)}
                        onClick={() => toggleAllergen(tag)}
                      />
                    ))}
                  </div>
                  <TextArea
                    id="allergies"
                    name="allergies"
                    value={formData.allergies}
                    onChange={handleChange}
                    placeholder="e.g. peanuts, shellfish, dairy, sesame"
                    rows={3}
                  />
                </div>

                <div className="flex gap-3">
                  <Button type="button" variant="ghost" className="flex-1" onClick={() => setStep(1)}>
                    ← Back
                  </Button>
                  <Button type="submit" className="flex-1" isLoading={loading}>
                    Create Account
                  </Button>
                </div>
              </motion.form>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
};

export default RegisterPage;
