// frontend/news-mugen/src/app/layout.js
'use client';

import { AuthProvider } from '@/context/AuthContextt'; 
import './globals.css';

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body>
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}