import { lazy } from 'react';
import MainLayout from '@/layouts/MainLayout';
const Home = lazy(() => import('@/views/pages/HomePage.jsx'));
const BudgetHistory = lazy(() => import('@/views/pages/BudgetHistory/BudgetHistory.jsx'));
const allRoutes = [{
    element: <MainLayout />,
    children: [{
        path: '/',
        element: <Home />
    }, {
        path: '/budget-history',
        element: <BudgetHistory />
    }]
}];

export const routes = [...allRoutes];