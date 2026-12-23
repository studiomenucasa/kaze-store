import React, { lazy, Suspense } from 'react';
import { LazyMotion, MotionConfig } from 'framer-motion';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { LanguageProvider } from './context/LanguageContext';
import { StorefrontPage } from './pages/StorefrontPage';

const AdminPage = lazy(() => import('./pages/AdminPage').then((m) => ({ default: m.AdminPage })));

const loadMotion = () => import('./lib/motionFeatures').then((m) => m.default);

export const App: React.FC = () => (
  <LazyMotion features={loadMotion} strict>
    <MotionConfig reducedMotion="user">
      <LanguageProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<StorefrontPage />} />
            <Route
              path="/admin"
              element={
                <Suspense fallback={<div className="min-h-screen bg-mist" />}>
                  <AdminPage />
                </Suspense>
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </LanguageProvider>
    </MotionConfig>
  </LazyMotion>
);
