// src/services/auth.service.js

import { API_URL, handleResponse } from "@/lib/api-client";

/**
 * Register User
 */
export async function register(userData) {
  const response = await fetch(`${API_URL}/auth/register`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(userData),
  });

  return handleResponse(response);
}

/**
 * Login User
 */
export async function login(credentials) {
  const response = await fetch(`${API_URL}/auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      emailOrUsername: credentials.emailOrUsername,
      password: credentials.password,
    }),
  });

  return handleResponse(response);
}

/**
 * Logout User
 */
export async function logout(token) {
  const response = await fetch(`${API_URL}/auth/logout`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return handleResponse(response);
}

/**
 * Refresh Token
 */
export async function refreshToken(refreshToken) {
  const response = await fetch(`${API_URL}/auth/refresh`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      refreshToken,
    }),
  });

  return handleResponse(response);
}

/**
 * Check Token
 */
export async function checkToken(token) {
  const response = await fetch(`${API_URL}/auth/check-token`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return handleResponse(response);
}

/**
 * Current User Profile
 */
export async function getProfile(token) {
  const response = await fetch(`${API_URL}/users/profile`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return handleResponse(response);
}