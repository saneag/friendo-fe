import { lazy } from 'react';

// Signed-out visitors always land here, so it can load while the session check runs.
export const preloadLogin = () => import('./Login');

export const Pages = {
  Home: lazy(() => import('./Home')),
  Groups: lazy(() => import('./Groups')),
  Login: lazy(preloadLogin),
  ForgotPassword: lazy(() => import('./ForgotPassword')),
  ResetPassword: lazy(() => import('./ResetPassword')),
  UserProfile: lazy(() => import('./UserProfile')),
  UserProfileAsGuest: lazy(() => import('./UserProfile/UserProfileAsGuest')),
  MyPosts: lazy(() => import('./MyPosts')),
  NotFound: lazy(() => import('./NotFound')),
  Version: lazy(() => import('./Version')),
};
