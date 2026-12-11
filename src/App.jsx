import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import HomePage from './pages/HomePage';
import GamesPage from './pages/GamesPage';
import AppsPage from './pages/AppsPage';
import WebsitesPage from './pages/WebsitesPage';
import BlogPage from './pages/BlogPage';
import BlogPostPage from './pages/BlogPostPage';
import AdminPage from './pages/AdminPage';
import DetailPage from './pages/DetailPage';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/oyunlar" element={<GamesPage />} />
      <Route path="/uygulamalar" element={<AppsPage />} />
      <Route path="/web-siteleri" element={<WebsitesPage />} />
      <Route path="/oyun/:slug" element={<DetailPage kind="game" />} />
      <Route path="/proje/:slug" element={<DetailPage kind="app" />} />
      <Route path="/blog" element={<BlogPage />} />
      <Route path="/blog/:slug" element={<BlogPostPage />} />
      <Route path="/admin" element={<AdminPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
