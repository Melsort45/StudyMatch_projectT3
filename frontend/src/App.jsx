import { Navigate, Route, Routes } from 'react-router-dom';
import SiteLayout from './components/SiteLayout';
import AuthPage from './pages/AuthPage';
import HomePage from './pages/HomePage';
import ProfilesPage from './pages/ProfilesPage';
import ResourcesPage from './pages/ResourcesPage';
import TestPage from './pages/TestPage';

export default function App() {
  return (
    <Routes>
      {/* SiteLayout keeps the navbar, page outlet, and footer consistent across routes. */}
      <Route element={<SiteLayout />}>
        <Route index element={<HomePage />} />
        <Route path="test" element={<TestPage />} />
        <Route path="profiles" element={<ProfilesPage />} />
        <Route path="resources" element={<ResourcesPage />} />
        <Route path="login" element={<AuthPage mode="login" />} />
        <Route path="signup" element={<AuthPage mode="signup" />} />
        <Route path="login.html" element={<Navigate to="/login" replace />} />
        <Route path="signup.html" element={<Navigate to="/signup" replace />} />
        <Route path="test.html" element={<Navigate to="/test" replace />} />
        <Route path="profiles.html" element={<Navigate to="/profiles" replace />} />
        <Route path="resources.html" element={<Navigate to="/resources" replace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
