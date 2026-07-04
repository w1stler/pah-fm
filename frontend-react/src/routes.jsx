/* eslint-disable no-restricted-exports */
import React, {
  Suspense,
  Fragment,
  lazy,
} from 'react';
import { useSelector } from 'react-redux';
import {
  Navigate,
  Route,
  Routes,
} from 'react-router-dom';
import { ROUTES_VISIBILITY } from './utils/constants';
import { isAuthenticatedSelector } from './store/selectors/auth';

function getRouteRedirect(visibility, isAuthenticated) {
  if (visibility === ROUTES_VISIBILITY.AUTHENTICATED && !isAuthenticated) {
    return '/login';
  }

  if (visibility === ROUTES_VISIBILITY.GUEST && isAuthenticated) {
    return '/drive';
  }

  return null;
}

const RouteRenderer = ({
  routes = [],
}) => {
  const isAuthenticated = useSelector(isAuthenticatedSelector);

  return (
    <Suspense fallback={<div>Loading...</div>}>
      <Routes>
        {routes.map((route) => {
          const Layout = route.layout || Fragment;
          const Component = route.component;
          const redirect = getRouteRedirect(route.visibility, isAuthenticated);

          return (
            <Route
              path={route.path}
              element={redirect ? (
                <Navigate
                  to={redirect}
                  replace
                />
              ) : (
                <Layout>
                  {route.routes ?
                    <RouteRenderer routes={route.routes} /> :
                    <Component />}
                </Layout>
              )}
              key={route.key}
            />
          );
        })}
      </Routes>
    </Suspense>
  );
};

export function renderRoutes(routes = []) {
  return <RouteRenderer routes={routes} />;
}

const routeKeys = {
  HOME: 'home',
  LOGIN: 'login',
  NOTFOUND: 'notfound',
  DEFAULT: 'default',
  DRIVE: 'drive',
  DRIVES: 'drives',
};

const routes = [
  {
    exact: true,
    path: '/',
    key: routeKeys.HOME,
    component: lazy(() => import('./views/Home')),
    visibility: ROUTES_VISIBILITY.ALWAYS,
  },
  {
    exact: true,
    path: '/login',
    key: routeKeys.LOGIN,
    component: lazy(() => import('./views/Login')),
    visibility: ROUTES_VISIBILITY.GUEST,
  },
  {
    path: '/404',
    key: routeKeys.NOTFOUND,
    component: lazy(() => import('./views/NotFound')),
  },
  {
    exact: true,
    path: '/drive',
    key: routeKeys.DRIVE,
    component: lazy(() => import('./views/Drive')),
    visibility: ROUTES_VISIBILITY.AUTHENTICATED,
  },
  {
    exact: true,
    path: '/drives',
    key: routeKeys.DRIVES,
    component: lazy(() => import('./views/Drives')),
    visibility: ROUTES_VISIBILITY.AUTHENTICATED,
  },
  {
    path: '*',
    key: routeKeys.DEFAULT,
    component: () => (
      <Navigate
        to="/404"
        replace
      />
    ),
  },
];

export {
  routes as default,
  routeKeys,
};
