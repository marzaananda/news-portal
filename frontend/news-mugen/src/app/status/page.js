// src/app/status/page.js
'use client';

import { useState, useEffect } from 'react';
import { API_URL } from '@/lib/api';

export default function SystemStatusPage() {
  const [status, setStatus] = useState({
    backend: { loading: true, online: false, message: 'Checking...', latency: null },
    database: { loading: true, online: false, message: 'Checking...' },
    auth: { loading: true, online: false, message: 'Checking...' },
    articles: { loading: true, online: false, message: 'Checking...', count: null },
    categories: { loading: true, online: false, message: 'Checking...', count: null },
  });
  
  const [lastChecked, setLastChecked] = useState(null);
  const [checking, setChecking] = useState(false);

  const checkAll = async () => {
    setChecking(true);
    const startTime = Date.now();

    // 1. Cek Backend (Health)
    try {
      const healthStart = Date.now();
      const healthRes = await fetch(`${API_URL}/health`);
      const healthLatency = Date.now() - healthStart;
      
      if (healthRes.ok) {
        const healthData = await healthRes.json();
        setStatus(prev => ({
          ...prev,
          backend: {
            loading: false,
            online: true,
            message: '✅ Backend is running',
            latency: healthLatency,
            data: healthData
          }
        }));
      } else {
        throw new Error(`HTTP ${healthRes.status}`);
      }
    } catch (error) {
      setStatus(prev => ({
        ...prev,
        backend: {
          loading: false,
          online: false,
          message: `❌ Backend unreachable: ${error.message}`,
          latency: null
        }
      }));
    }

    // 2. Cek Database (via public articles endpoint)
    try {
      const dbStart = Date.now();
      const articlesRes = await fetch(`${API_URL}/articles?limit=1`);
      
      if (articlesRes.ok) {
        const articlesData = await articlesRes.json();
        setStatus(prev => ({
          ...prev,
          database: {
            loading: false,
            online: true,
            message: '✅ Database connected successfully',
            latency: Date.now() - dbStart
          },
          articles: {
            loading: false,
            online: true,
            message: '✅ Articles endpoint works',
            count: articlesData.meta?.total || articlesData.data?.length || 0
          }
        }));
      } else {
        throw new Error(`HTTP ${articlesRes.status}`);
      }
    } catch (error) {
      setStatus(prev => ({
        ...prev,
        database: {
          loading: false,
          online: false,
          message: `❌ Database error: ${error.message}`,
          latency: null
        },
        articles: {
          loading: false,
          online: false,
          message: '❌ Cannot fetch articles',
          count: null
        }
      }));
    }

    // 3. Cek Categories
    try {
      const catRes = await fetch(`${API_URL}/categories`);
      if (catRes.ok) {
        const catData = await catRes.json();
        setStatus(prev => ({
          ...prev,
          categories: {
            loading: false,
            online: true,
            message: '✅ Categories endpoint works',
            count: catData.data?.length || 0
          }
        }));
      } else {
        throw new Error(`HTTP ${catRes.status}`);
      }
    } catch (error) {
      setStatus(prev => ({
        ...prev,
        categories: {
          loading: false,
          online: false,
          message: `❌ Categories error: ${error.message}`,
          count: null
        }
      }));
    }

    // 4. Cek Auth (public endpoint, tidak perlu token)
    try {
      // Coba akses register endpoint (akan dapat 400 karena tidak ada body, tapi itu menandakan endpoint aktif)
      const authRes = await fetch(`${API_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ test: true })
      });
      
      // 400 berarti endpoint aktif (validasi input gagal, bukan 404)
      if (authRes.status === 400 || authRes.status === 201) {
        setStatus(prev => ({
          ...prev,
          auth: {
            loading: false,
            online: true,
            message: '✅ Auth endpoint is active'
          }
        }));
      } else if (authRes.status === 404) {
        throw new Error('Auth endpoint not found');
      } else {
        throw new Error(`HTTP ${authRes.status}`);
      }
    } catch (error) {
      setStatus(prev => ({
        ...prev,
        auth: {
          loading: false,
          online: false,
          message: `❌ Auth error: ${error.message}`
        }
      }));
    }

    setLastChecked(new Date());
    setChecking(false);
  };

  useEffect(() => {
    checkAll();
  }, []);

  const getStatusColor = (online, loading) => {
    if (loading) return 'bg-yellow-100 border-yellow-400';
    return online ? 'bg-green-100 border-green-500' : 'bg-red-100 border-red-500';
  };

  const getStatusIcon = (online, loading) => {
    if (loading) return '🔄';
    return online ? '✅' : '❌';
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">System Status Dashboard</h1>
          <p className="text-gray-600 mt-2">Monitor kesehatan backend dan database</p>
          <p className="text-xs text-gray-400 mt-1">
            API URL: {API_URL}
          </p>
        </div>

        {/* API URL Info */}
        <div className="bg-gray-100 rounded-lg p-4 mb-6">
          <div className="flex items-center justify-between">
            <span className="font-mono text-sm">Backend URL:</span>
            <code className="bg-gray-800 text-green-400 px-3 py-1 rounded text-sm">
              {API_URL}
            </code>
            <button
              onClick={() => {
                navigator.clipboard.writeText(API_URL);
                alert('URL copied!');
              }}
              className="text-blue-600 hover:text-blue-800 text-sm"
            >
              📋 Copy
            </button>
          </div>
        </div>

        {/* Main Status Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          {/* Backend Card */}
          <div className={`rounded-lg border-2 p-5 ${getStatusColor(status.backend.online, status.backend.loading)}`}>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-xl font-semibold">🖥️ Backend Server</h2>
              <span className="text-2xl">{getStatusIcon(status.backend.online, status.backend.loading)}</span>
            </div>
            <p className="text-gray-700">{status.backend.message}</p>
            {status.backend.latency && (
              <p className="text-sm text-gray-500 mt-2">Latency: {status.backend.latency}ms</p>
            )}
          </div>

          {/* Database Card */}
          <div className={`rounded-lg border-2 p-5 ${getStatusColor(status.database.online, status.database.loading)}`}>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-xl font-semibold">🗄️ Database</h2>
              <span className="text-2xl">{getStatusIcon(status.database.online, status.database.loading)}</span>
            </div>
            <p className="text-gray-700">{status.database.message}</p>
            {status.database.latency && (
              <p className="text-sm text-gray-500 mt-2">Response: {status.database.latency}ms</p>
            )}
          </div>
        </div>

        {/* Detailed Status */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          {/* Auth Card */}
          <div className="bg-white rounded-lg border p-4">
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-semibold">🔐 Authentication</h3>
              <span>{getStatusIcon(status.auth.online, status.auth.loading)}</span>
            </div>
            <p className="text-sm text-gray-600">{status.auth.message}</p>
          </div>

          {/* Articles Card */}
          <div className="bg-white rounded-lg border p-4">
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-semibold">📄 Articles</h3>
              <span>{getStatusIcon(status.articles.online, status.articles.loading)}</span>
            </div>
            <p className="text-sm text-gray-600">{status.articles.message}</p>
            {status.articles.count !== null && (
              <p className="text-xs text-gray-400 mt-1">Total articles: {status.articles.count}</p>
            )}
          </div>

          {/* Categories Card */}
          <div className="bg-white rounded-lg border p-4">
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-semibold">📁 Categories</h3>
              <span>{getStatusIcon(status.categories.online, status.categories.loading)}</span>
            </div>
            <p className="text-sm text-gray-600">{status.categories.message}</p>
            {status.categories.count !== null && (
              <p className="text-xs text-gray-400 mt-1">Total categories: {status.categories.count}</p>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex justify-center gap-4">
          <button
            onClick={checkAll}
            disabled={checking}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center gap-2"
          >
            {checking ? '🔄 Checking...' : '🔄 Refresh Status'}
          </button>
          
          <button
            onClick={() => window.location.reload()}
            className="px-6 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700"
          >
            🔄 Reload Page
          </button>
        </div>

        {/* Last Checked */}
        {lastChecked && (
          <p className="text-center text-gray-400 text-sm mt-6">
            Last checked: {lastChecked.toLocaleString()}
          </p>
        )}

        {/* Troubleshooting Tips */}
        <div className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h3 className="font-semibold text-blue-800 mb-2">📋 Troubleshooting Tips</h3>
          <ul className="text-sm text-blue-700 space-y-1 list-disc list-inside">
            <li>Pastikan backend sudah di-deploy di Railway</li>
            <li>Periksa apakah database sudah di-migrasi (`npx prisma migrate deploy`)</li>
            <li>Cek environment variable `DATABASE_URL` di Railway</li>
            <li>Pastikan tidak ada error di Deploy Logs Railway</li>
            <li>Jika masih error, coba restart service di Railway</li>
          </ul>
        </div>
      </div>
    </div>
  );
}