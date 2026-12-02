import { lazy } from 'react';

export const Pages = {
  Home: lazy(() => import('./Home')),
  Groups: lazy(() => import('./Groups')),
  Login: lazy(() => import('./Login')),
  ForgotPassword: lazy(() => import('./ForgotPassword')),
  ResetPassword: lazy(() => import('./ResetPassword')),
  UserProfile: lazy(() => import('./UserProfile')),
  UserProfileAsGuest: lazy(() => import('./UserProfile/UserProfileAsGuest')),
  MyPosts: lazy(() => import('./MyPosts')),
  NotFound: lazy(() => import('./NotFound')),
  Version: lazy(() => import('./Version')),
};
