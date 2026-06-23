// src/components/auth/RegisterForm.jsx
"use client";

import Link from "next/link";

export default function RegisterForm({
  formData,
  setFormData,
  error,
  loading,
  onSubmit,
}) {
  return (
    <div className="max-w-md w-full p-8 bg-white rounded-lg shadow">
      <h2 className="text-2xl font-bold text-center mb-6">
        Register
      </h2>

      {error && (
        <div className="bg-red-100 text-red-700 p-3 rounded mb-4">
          {error}
        </div>
      )}

      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium">
            Full Name
          </label>

          <input
            type="text"
            value={formData.name}
            onChange={(e) =>
              setFormData({
                ...formData,
                name: e.target.value,
              })
            }
            required
            className="mt-1 w-full border rounded-md p-2"
          />
        </div>

        <div>
          <label className="block text-sm font-medium">
            Username
          </label>

          <div className="mt-1 flex items-center">
            <span className="text-gray-500 bg-gray-100 px-3 py-2 rounded-l-md border">
              @
            </span>

            <input
              type="text"
              value={formData.username}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  username: e.target.value,
                })
              }
              required
              pattern="[a-zA-Z0-9_]+"
              className="flex-1 border rounded-r-md p-2"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium">
            Email
          </label>

          <input
            type="email"
            value={formData.email}
            onChange={(e) =>
              setFormData({
                ...formData,
                email: e.target.value,
              })
            }
            required
            className="mt-1 w-full border rounded-md p-2"
          />
        </div>

        <div>
          <label className="block text-sm font-medium">
            Password
          </label>

          <input
            type="password"
            value={formData.password}
            onChange={(e) =>
              setFormData({
                ...formData,
                password: e.target.value,
              })
            }
            required
            minLength={6}
            className="mt-1 w-full border rounded-md p-2"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-blue-600 text-white py-2 rounded-md hover:bg-blue-700 disabled:opacity-50"
        >
          {loading ? "Registering..." : "Register"}
        </button>
      </form>

      <p className="text-center text-sm text-gray-600 mt-4">
        Sudah punya akun?{" "}
        <Link
          href="/login"
          className="text-blue-600 hover:underline"
        >
          Login
        </Link>
      </p>
    </div>
  );
}