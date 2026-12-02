import { Suspense } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';

import { Components } from './components';
import { Pages } from './pages';

const withFallback = (routes: React.JSX.Element) => (
  <Suspense fallback={<Components.Loading isServerError={false} />}>
    {routes}
  </Suspense>
);

export const useRoutes = (isAuthenticated: boolean) => {
  const location = useLocation();

  if (isAuthenticated) {
    return withFallback(
      <Routes>
        <Route path="/" element={<Pages.Home />} />
        <Route path="/groups" element={<Pages.Groups />} />
        <Route path="/userProfile" element={<Pages.UserProfile />} />
        <Route path="/userProfile/:id" element={<Pages.UserProfileAsGuest />} />
        <Route path="/myPosts/:id" element={<Pages.MyPosts />} />
        <Route path="/version" element={<Pages.Version />} />
        <Route path="/login" element={<Navigate to="/" replace />} />
        <Route path="*" element={<Pages.NotFound />} />
      </Routes>,
    );
  }

  return withFallback(
    <Routes>
      <Route path="/login" element={<Pages.Login />} />
      <Route path="/forgot-password" element={<Pages.ForgotPassword />} />
      <Route path="/reset-password" element={<Pages.ResetPassword />} />
      <Route
        path="*"
        element={
          <Navigate
            to="/login"
            replace
            state={{
              from: `${location.pathname}${location.search}${location.hash}`,
            }}
          />
        }
      />
    </Routes>,
  );
};
