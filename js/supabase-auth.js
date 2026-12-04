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

  function saveLocalSession(user, fullName) {
    const email = user?.email || '';
    const name = fullName || user?.user_metadata?.full_name || user?.user_metadata?.name || email.split('@')[0] || 'Physics Scholar';
    localStorage.setItem('pa_user', JSON.stringify({
      id: user?.id || '',
      name: name,
      email: email,
      role: 'student',
      loggedIn: true
    }));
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
      await sb.from('profiles').upsert({
        id: data.user.id,
        full_name: fullName,
        email: email
      });
      saveLocalSession(data.user, fullName);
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
      saveLocalSession(data.user, fullName);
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

  global.paSupabaseSignOut = async function () {
    const sb = getClient();
    if (sb) {
      await sb.auth.signOut();
    }
    localStorage.removeItem('pa_user');
  };
})(window);
