/**
 * Physics Academy — Supabase Authentication & Student Profiles
 */
(function (global) {
  'use strict';

  const SUPABASE_URL = 'https://pikgzmzxcutuywetrect.supabase.co';
  const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBpa2d6bXp4Y3V0dXl3ZXRyZWN0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU5NDY4NTEsImV4cCI6MjExMTUyMjg1MX0.pYDY3N0Xx2_A726-BjoA0crpRPU_mng37EhBKkpscI4';

  function getClient() {
    if (!global.supabase || typeof global.supabase.createClient !== 'function') {
      return null;
    }
    if (!global._paSupabaseClient) {
      global._paSupabaseClient = global.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
    }
    return global._paSupabaseClient;
  }

  function saveLocalSession(user, fullName, accessToken) {
    const email = user?.email || '';
    const name = fullName || user?.user_metadata?.full_name || user?.user_metadata?.name || email.split('@')[0] || 'Physics Scholar';
    const payload = {
      id: user?.id || '',
      name: name,
      email: email,
      role: 'student',
      loggedIn: true,
      accessToken: accessToken || ''
    };
    localStorage.setItem('pa_user', JSON.stringify(payload));
    localStorage.setItem('pa-user', JSON.stringify(payload));
  }

  global.paSupabaseSignUp = async function (fullName, email, password) {
    const sb = getClient();
    if (!sb) throw new Error('Supabase client not loaded');
    const { data, error } = await sb.auth.signUp({
      email: email,
      password: password,
      options: {
        data: { full_name: fullName }
      }
    });
    if (error) throw error;
    if (data?.user) {
      saveLocalSession(data.user, fullName, data.session?.access_token);
    }
    return data;
  };

  global.paSupabaseSignIn = async function (email, password) {
    const sb = getClient();
    if (!sb) throw new Error('Supabase client not loaded');
    const { data, error } = await sb.auth.signInWithPassword({
      email: email,
      password: password
    });
    if (error) throw error;
    let fullName = data.user?.user_metadata?.full_name || '';
    if (data.user) {
      const { data: prof } = await sb.from('profiles').select('full_name').eq('id', data.user.id).single();
      if (prof?.full_name) fullName = prof.full_name;
      saveLocalSession(data.user, fullName, data.session?.access_token);
    }
    return data;
  };

  global.paSupabaseGoogleSignIn = async function () {
    const sb = getClient();
    if (!sb) throw new Error('Supabase client not loaded');
    const redirectUrl = window.location.origin + '/dashboard.html';
    const { data, error } = await sb.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: redirectUrl }
    });
    if (error) throw error;
    return data;
  };

  global.paGetFreshAccessToken = async function () {
    const sb = getClient();
    if (!sb) {
      throw new Error('Authentication SDK failed to load. Please refresh the page.');
    }
    let { data: { session } } = await sb.auth.getSession();
    if (!session || !session.access_token) {
      const refreshed = await sb.auth.refreshSession();
      session = refreshed?.data?.session || null;
    }
    if (!session || !session.access_token) {
      return '';
    }
    const user = session.user;
    const fullName = user?.user_metadata?.full_name || user?.user_metadata?.name || user?.email?.split('@')[0] || 'Physics Scholar';
    saveLocalSession(user, fullName, session.access_token);
    return session.access_token;
  };

  global.paSupabaseSyncSession = async function () {
    const sb = getClient();
    if (!sb) return null;
    const { data: { session } } = await sb.auth.getSession();
    if (!session || !session.user) return null;
    const user = session.user;
    const fullName = user.user_metadata?.full_name || user.user_metadata?.name || user.email.split('@')[0] || 'Physics Scholar';
    await sb.from('profiles').upsert({
      id: user.id,
      full_name: fullName,
      email: user.email
    });
    saveLocalSession(user, fullName, session.access_token);
    return user;
  };

  global.paSupabaseSignOut = async function () {
    const sb = getClient();
    if (sb) {
      await sb.auth.signOut();
    }
    localStorage.removeItem('pa_user');
    localStorage.removeItem('pa-user');
  };
})(window);
