import React, { createContext, useContext, useState, useCallback } from 'react';

const AuthContext = createContext(null);

const STORAGE_KEY = 'daa_user';
const ALLERGIES_KEY = 'daa_allergies';
const RECENT_KEY = 'daa_recent_restaurants';

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) || null;
    } catch {
      return null;
    }
  });

  const [allergies, setAllergies] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(ALLERGIES_KEY)) || [];
    } catch {
      return [];
    }
  });

  const [recentRestaurants, setRecentRestaurants] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(RECENT_KEY)) || [];
    } catch {
      return [];
    }
  });

  const login = useCallback(async (email, password) => {
    const res = await fetch('/api/users/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: email.trim(), password }),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Invalid email or password.');
    }
    const loggedIn = {
      firstName: data.user?.firstName ?? data.firstName,
      lastName: data.user?.lastName ?? data.lastName,
      email: email.trim(),
      token: data.token,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(loggedIn));
    setUser(loggedIn);
    if (data.user?.allergies?.length) {
      localStorage.setItem(ALLERGIES_KEY, JSON.stringify(data.user.allergies));
      setAllergies(data.user.allergies);
    }
    return loggedIn;
  }, []);

  const register = useCallback(async (formData) => {
    const allergyList = formData.allergies
      ? formData.allergies.split(',').map((s) => s.trim()).filter(Boolean)
      : [];

    const res = await fetch('/api/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        firstName: formData.firstName.trim(),
        lastName: formData.lastName.trim(),
        email: formData.email.trim(),
        password: formData.password,
        country: formData.country,
        allergies: allergyList,
      }),
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Registration failed. Please try again.');
    }

    localStorage.setItem(ALLERGIES_KEY, JSON.stringify(allergyList));
    setAllergies(allergyList);
    return data;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setUser(null);
  }, []);

  const updateAllergies = useCallback((list) => {
    localStorage.setItem(ALLERGIES_KEY, JSON.stringify(list));
    setAllergies(list);
  }, []);

  const addRecentRestaurant = useCallback((restaurant) => {
    setRecentRestaurants((prev) => {
      const filtered = prev.filter((r) => r.id !== restaurant.id);
      const updated = [restaurant, ...filtered].slice(0, 5);
      localStorage.setItem(RECENT_KEY, JSON.stringify(updated));
      return updated;
    });
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        allergies,
        recentRestaurants,
        isAuthenticated: !!user,
        login,
        register,
        logout,
        updateAllergies,
        addRecentRestaurant,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
