import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { apiRequest, getStoredToken, setStoredToken } from '../utils/api';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [catalog, setCatalog] = useState({
    brands: [],
    models: [],
    localities: [],
    promoCodes: [],
    validPincodes: ['431601', '431602', '431603', '431604', '431605', '431606'],
  });
  const [loadingCatalog, setLoadingCatalog] = useState(true);
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [selectedLocality, setSelectedLocality] = useState({
    id: 'vazirabad',
    name: 'Vazirabad',
    pincode: '431601',
    pickupEta: '90 mins Express',
  });

  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalReason, setAuthModalReason] = useState('');
  const [postLoginCallback, setPostLoginCallback] = useState(null);
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type, id: Date.now() });
    setTimeout(() => {
      setToast((curr) => (curr && Date.now() - curr.id >= 3800 ? null : curr));
    }, 4000);
  }, []);

  const refreshCatalog = useCallback(async () => {
    try {
      const data = await apiRequest('/api/catalog');
      setCatalog(data);
    } catch (err) {
      console.error('Failed to load catalog:', err);
    } finally {
      setLoadingCatalog(false);
    }
  }, []);

  const refreshUser = useCallback(async () => {
    const token = getStoredToken();
    if (!token) {
      setUser(null);
      setAuthLoading(false);
      return;
    }
    try {
      const data = await apiRequest('/api/auth/me', { token });
      setUser(data.user);
    } catch {
      setStoredToken('');
      setUser(null);
    } finally {
      setAuthLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshCatalog();
    refreshUser();
  }, [refreshCatalog, refreshUser]);

  const completeLogin = useCallback(
    (token, loggedInUser) => {
      setStoredToken(token);
      setUser(loggedInUser);
      setAuthModalOpen(false);
      setAuthModalReason('');
      showToast(`Welcome ${loggedInUser.name}! (${loggedInUser.id})`, 'success');
      if (typeof postLoginCallback === 'function') {
        const cb = postLoginCallback;
        setPostLoginCallback(null);
        setTimeout(() => cb(loggedInUser, token), 50);
      }
    },
    [postLoginCallback, showToast]
  );

  const openAuthModal = useCallback((reason = '', onSuccess = null) => {
    setAuthModalReason(reason);
    setPostLoginCallback(() => onSuccess);
    setAuthModalOpen(true);
  }, []);

  const logout = useCallback(async () => {
    try {
      await apiRequest('/api/auth/logout', { method: 'POST' });
    } catch {
      // ignore
    }
    setStoredToken('');
    setUser(null);
    showToast('Logged out successfully.', 'info');
  }, [showToast]);

  return (
    <AppContext.Provider
      value={{
        catalog,
        refreshCatalog,
        loadingCatalog,
        user,
        setUser,
        authLoading,
        refreshUser,
        selectedLocality,
        setSelectedLocality,
        authModalOpen,
        setAuthModalOpen,
        authModalReason,
        openAuthModal,
        completeLogin,
        logout,
        toast,
        showToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  return useContext(AppContext);
}
