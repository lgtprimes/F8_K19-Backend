import { createBrowserRouter } from 'react-router-dom'
import { USER_ROLES } from '../constants/userRoles.js'
import MainLayout from '../layouts/MainLayout.jsx'
import CompaniesPage from '../pages/companies/CompaniesPage.jsx'
import CompanyDetailPage from '../pages/companies/CompanyDetailPage.jsx'
import JobDetailPage from '../pages/jobs/JobDetailPage.jsx'
import MyApplicationsPage from '../pages/applications/MyApplicationsPage.jsx'
import JobsPage from '../pages/jobs/JobsPage.jsx'
import EmployerJobsPage from '../pages/employer/EmployerJobsPage.jsx'
import JobApplicationsPage from '../pages/employer/JobApplicationsPage.jsx'
import LoginPage from '../pages/auth/LoginPage.jsx'
import RegisterPage from '../pages/auth/RegisterPage.jsx'
import GuestOnlyRoute from './GuestOnlyRoute.jsx'
import ProtectedRoute from './ProtectedRoute.jsx'

const router = createBrowserRouter([
  {
    element: <MainLayout />,
    children: [
      {
        path: '/',
        element: <JobsPage />,
      },
      {
        path: '/jobs/:id',
        element: <JobDetailPage />,
      },
      {
        path: '/companies',
        element: <CompaniesPage />,
      },
      {
        path: '/companies/:id',
        element: <CompanyDetailPage />,
      },
      {
        path: '/applications',
        element: (
          <ProtectedRoute allowedRoles={[USER_ROLES.CANDIDATE]}>
            <MyApplicationsPage />
          </ProtectedRoute>
        ),
      },
      {
        path: '/employer/jobs',
        element: (
          <ProtectedRoute allowedRoles={[USER_ROLES.COMPANY]}>
            <EmployerJobsPage />
          </ProtectedRoute>
        ),
      },
      {
        path: '/employer/jobs/:jobId/applications',
        element: (
          <ProtectedRoute allowedRoles={[USER_ROLES.COMPANY]}>
            <JobApplicationsPage />
          </ProtectedRoute>
        ),
      },
      {
        path: '/login',
        element: <GuestOnlyRoute><LoginPage /></GuestOnlyRoute>,
      },
      {
        path: '/register',
        element: (
          <GuestOnlyRoute>
            <RegisterPage key={USER_ROLES.CANDIDATE} accountType={USER_ROLES.CANDIDATE} />
          </GuestOnlyRoute>
        ),
      },
      {
        path: '/register/company',
        element: (
          <GuestOnlyRoute>
            <RegisterPage key={USER_ROLES.COMPANY} accountType={USER_ROLES.COMPANY} />
          </GuestOnlyRoute>
        ),
      },
    ],
  },
])

export default router
