import { createContext, useContext, useEffect, useState } from 'react';
import {
  PROVIDERS,
  INITIAL_BOOKINGS,
  INITIAL_REVIEWS,
  INITIAL_COMPLAINTS,
  SERVICE_CATEGORIES,
} from '../data/mockData';
import api from '../services/api';

const AppContext = createContext(null);

function loadState(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function AppProvider({ children }) {
  const [selectedCity, setSelectedCity] = useState(() =>
    loadState('servify_city', 'Vijayawada')
  );
  const [user, setUser] = useState(() => loadState('servify_user', null));
  const [authLoading, setAuthLoading] = useState(() => Boolean(localStorage.getItem('servify_token')));
  const [providers, setProviders] = useState(() => loadState('servify_providers', PROVIDERS));
  const [categories, setCategories] = useState(() =>
    loadState('servify_categories', SERVICE_CATEGORIES)
  );
  const [bookings, setBookings] = useState(() => loadState('servify_bookings', INITIAL_BOOKINGS));
  const [reviews, setReviews] = useState(() => loadState('servify_reviews', INITIAL_REVIEWS));
  const [complaints, setComplaints] = useState(() =>
    loadState('servify_complaints', INITIAL_COMPLAINTS)
  );
  const [backendConnected, setBackendConnected] = useState(false);
  const [notifications, setNotifications] = useState(() =>
    loadState('servify_notifications', [
      {
        id: 'n1',
        title: 'Welcome to SERVIFY',
        message: 'Explore verified plumbers, electricians, and technicians in your city.',
        read: false,
        time: 'Just now',
      },
    ])
  );

  // Validate stored JWT token on load
  useEffect(() => {
    const token = localStorage.getItem('servify_token');
    if (!token) {
      setAuthLoading(false);
      return;
    }
    api
      .get('/auth/me')
      .then(({ data }) => {
        if (data?.user) setUser(data.user);
      })
      .catch(() => {
        localStorage.removeItem('servify_token');
        setUser(null);
      })
      .finally(() => setAuthLoading(false));
  }, []);

  // Load public data + role-scoped protected data when logged in
  useEffect(() => {
    let active = true;
    const reqs = [
      api.get('/categories'),
      api.get('/providers'),
      api.get('/reviews'),
    ];
    if (user) {
      reqs.push(api.get('/bookings'));
      reqs.push(api.get('/notifications'));
      if (user.role === 'ROLE_ADMIN') {
        reqs.push(api.get('/complaints'));
      }
    }

    Promise.all(reqs)
      .then((responses) => {
        if (!active) return;
        const [catRes, provRes, revRes, bookRes, notifRes, cmpRes] = responses;
        if (Array.isArray(catRes?.data) && catRes.data.length > 0) setCategories(catRes.data);
        if (Array.isArray(provRes?.data) && provRes.data.length > 0) setProviders(provRes.data);
        if (Array.isArray(revRes?.data)) setReviews(revRes.data);
        if (bookRes && Array.isArray(bookRes.data)) setBookings(bookRes.data);
        if (notifRes && Array.isArray(notifRes.data) && notifRes.data.length > 0) {
          setNotifications(notifRes.data);
        }
        if (cmpRes && Array.isArray(cmpRes.data)) setComplaints(cmpRes.data);
        setBackendConnected(true);
      })
      .catch(() => {
        if (active) setBackendConnected(false);
      });
    return () => {
      active = false;
    };
  }, [user]);

  useEffect(() => {
    localStorage.setItem('servify_city', JSON.stringify(selectedCity));
  }, [selectedCity]);
  useEffect(() => {
    localStorage.setItem('servify_user', JSON.stringify(user));
  }, [user]);
  useEffect(() => {
    localStorage.setItem('servify_providers', JSON.stringify(providers));
  }, [providers]);
  useEffect(() => {
    localStorage.setItem('servify_categories', JSON.stringify(categories));
  }, [categories]);
  useEffect(() => {
    localStorage.setItem('servify_bookings', JSON.stringify(bookings));
  }, [bookings]);
  useEffect(() => {
    localStorage.setItem('servify_reviews', JSON.stringify(reviews));
  }, [reviews]);
  useEffect(() => {
    localStorage.setItem('servify_complaints', JSON.stringify(complaints));
  }, [complaints]);
  useEffect(() => {
    localStorage.setItem('servify_notifications', JSON.stringify(notifications));
  }, [notifications]);

  const pushNotification = (title, message) => {
    setNotifications((prev) => [
      {
        id: `n-${Date.now()}`,
        title,
        message,
        read: false,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
      ...prev.slice(0, 14),
    ]);
  };

  const markAllNotificationsRead = async () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    if (user) {
      try {
        await api.patch('/notifications/read-all');
      } catch {
        // Keep local read state if offline
      }
    }
  };

  const refreshNotifications = async () => {
    if (!user) return;
    try {
      const { data } = await api.get('/notifications');
      if (Array.isArray(data) && data.length > 0) {
        setNotifications(data);
      }
    } catch {
      // Ignore transient error
    }
  };

  const requestLoginOtp = async ({ email, password, captchaId, captchaAnswer }) => {
    const { data } = await api.post('/auth/login/request-otp', {
      email,
      password,
      captchaId,
      captchaAnswer,
    });
    return data;
  };

  const verifyLoginOtp = async ({ email, otp }) => {
    const { data } = await api.post('/auth/login/verify-otp', { email, otp });
    localStorage.setItem('servify_token', data.token);
    setUser(data.user);
    if (data.user?.city) setSelectedCity(data.user.city);
    pushNotification('Signed In', `Email verified & welcome back, ${data.user.name}!`);
    return data.user;
  };

  const loginUser = async ({ email, password, captchaId, captchaAnswer, otp }) => {
    const { data } = await api.post('/auth/login', {
      email,
      password,
      captchaId,
      captchaAnswer,
      otp,
    });
    localStorage.setItem('servify_token', data.token);
    setUser(data.user);
    if (data.user?.city) setSelectedCity(data.user.city);
    pushNotification('Signed In', `Welcome back, ${data.user.name}!`);
    return data.user;
  };

  const registerAccount = async (formData, role) => {
    const { data } = await api.post('/auth/register', { ...formData, role });
    localStorage.setItem('servify_token', data.token);
    setUser(data.user);
    setSelectedCity(formData.city);

    if (role === 'PROVIDER') {
      const provListRes = await api.get('/providers');
      if (Array.isArray(provListRes.data)) {
        setProviders(provListRes.data);
      }
      pushNotification(
        'Provider Registered',
        `${data.user.name} is registered in ${formData.city} (pending admin verification).`
      );
    } else {
      pushNotification('Welcome to SERVIFY', `Account ready for ${formData.city}.`);
    }
    return data.user;
  };

  const updateUserProfile = async ({ name, city, phone }) => {
    const { data } = await api.put('/auth/profile', { name, city, phone });
    if (data?.user) {
      setUser(data.user);
      setSelectedCity(data.user.city || city);
    }
  };

  const uploadProviderPhoto = async (providerId, file) => {
    const formData = new FormData();
    formData.append('file', file);
    const { data: updated } = await api.post(`/providers/${providerId}/photo`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    setProviders((prev) => prev.map((p) => (p.id === providerId ? updated : p)));
    pushNotification('Photo Updated', 'Your provider profile photo was uploaded.');
    return updated;
  };

  const updateProviderProfile = async (providerId, fields) => {
    const { data: updated } = await api.put(`/providers/${providerId}/profile`, fields);
    setProviders((prev) => prev.map((p) => (p.id === providerId ? updated : p)));
    pushNotification('Profile Updated', 'Your provider details were saved to MySQL.');
    return updated;
  };

  const logoutUser = () => {
    localStorage.removeItem('servify_token');
    setUser(null);
  };

  const createBooking = async (bookingData) => {
    const payload = {
      customerName: user?.name || bookingData.customerName || 'Guest Customer',
      ...bookingData,
    };

    const { data: created } = await api.post('/bookings', payload);
    setBookings((prev) => [created, ...prev]);
    pushNotification(
      'Booking Saved',
      `${created.serviceTitle} booked with ${created.providerName} (${created.id}).`
    );
    refreshNotifications();
    return created;
  };

  const updateBookingStatus = async (bookingId, status) => {
    await api.patch(`/bookings/${bookingId}/status`, { status });
    setBookings((prev) =>
      prev.map((b) => (b.id === bookingId ? { ...b, status } : b))
    );
    pushNotification(`Booking ${status}`, `Booking ${bookingId} was marked ${status}.`);
    refreshNotifications();
  };

  const addProviderService = async (providerId, service) => {
    const { data: updated } = await api.post(`/providers/${providerId}/services`, service);
    setProviders((prev) => prev.map((p) => (p.id === providerId ? updated : p)));
  };

  const toggleProviderAvailability = async (providerId) => {
    const { data: updated } = await api.patch(`/providers/${providerId}/availability`);
    setProviders((prev) => prev.map((p) => (p.id === providerId ? updated : p)));
  };

  const addReview = async ({ providerId, rating, comment }) => {
    const customerName = user?.name || 'Verified Customer';
    const { data: created } = await api.post('/reviews', {
      providerId,
      rating,
      customerName,
      comment: comment.trim(),
    });
    setReviews((prev) => [created, ...prev]);

    setProviders((prev) =>
      prev.map((p) => {
        if (p.id !== Number(providerId)) return p;
        const total = p.reviewsCount + 1;
        const newAvg = Number(
          ((p.rating * p.reviewsCount + Number(rating)) / total).toFixed(1)
        );
        return { ...p, rating: newAvg, reviewsCount: total };
      })
    );
    pushNotification('Review Published', 'Thank you for rating your service professional!');
  };

  const submitComplaint = async ({ providerName, subject }) => {
    const customerName = user?.name || 'Customer';
    const { data: created } = await api.post('/complaints', {
      customerName,
      providerName,
      subject: subject.trim(),
    });
    setComplaints((prev) => [created, ...prev]);
    pushNotification('Complaint Logged', `${created.id} submitted to admin.`);
  };

  const toggleProviderVerify = async (providerId) => {
    const { data: updated } = await api.patch(`/providers/${providerId}/verify`);
    setProviders((prev) => prev.map((p) => (p.id === providerId ? updated : p)));
  };

  const resolveComplaint = async (complaintId) => {
    const { data: updated } = await api.patch(`/complaints/${complaintId}/resolve`);
    setComplaints((prev) => prev.map((c) => (c.id === complaintId ? updated : c)));
  };

  const addCategory = async (cat) => {
    const { data: created } = await api.post('/categories', cat);
    setCategories((prev) => [...prev, created]);
  };

  return (
    <AppContext.Provider
      value={{
        backendConnected,
        authLoading,
        selectedCity,
        setSelectedCity,
        user,
        loginUser,
        requestLoginOtp,
        verifyLoginOtp,
        registerAccount,
        updateUserProfile,
        uploadProviderPhoto,
        updateProviderProfile,
        logoutUser,
        providers,
        categories,
        addCategory,
        addProviderService,
        toggleProviderAvailability,
        bookings,
        createBooking,
        updateBookingStatus,
        reviews,
        addReview,
        complaints,
        submitComplaint,
        toggleProviderVerify,
        resolveComplaint,
        notifications,
        markAllNotificationsRead,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
