
import AdminLogin from "./pages/AdminLogin";
import AdminDashboard from "./dashboards/AdminDashboard";
import AIPropertySearch from "./pages/AIPropertySearch";
import SavedProperties from './pages/SavedProperties'
import PropertyDetails from './pages/PropertyDetails'
import Properties from './pages/Properties'

import AddProperty from './pages/AddProperty'
import OwnerDashboard from './dashboards/OwnerDashboard'
import BuyerDashboard from './dashboards/BuyerDashboard'
import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  Navigate,
  useLocation
} from 'react-router-dom'

import { Construction } from 'lucide-react'

import Navbar from './components/layout/Navbar'
import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
import ResetPassword from './pages/ResetPassword'

function ComingSoon({ title }) {
  return (
    <div className="min-h-[75vh] flex flex-col items-center justify-center px-6 text-center">

      <div className="bg-blue-50 text-blue-600 p-5 rounded-2xl mb-5">
        <Construction size={42}/>
      </div>

      <h1 className="text-3xl font-bold text-slate-900">
        {title}
      </h1>

      <p className="text-slate-500 mt-3">
        This feature is currently under development.
      </p>

      <Link
        to="/"
        className="mt-6 bg-slate-900 text-white px-6 py-3 rounded-xl"
      >
        Back to Home
      </Link>

    </div>
  )
}

function AppLayout() {
  const location = useLocation()

  const authPages = [
    '/login',
    '/register',
    '/reset-password'
  ]

  const hideNavbar =
  authPages.includes(location.pathname) ||
  location.pathname === '/owner' ||
  location.pathname === '/buyer'

  return (
    <>
      {!hideNavbar && <Navbar/>}

      <Routes>

        <Route path="/" element={<Home/>}/>

        <Route path="/login" element={<Login/>}/>

        <Route path="/register" element={<Register/>}/>

        <Route
          path="/reset-password"
          element={<ResetPassword/>}
        />

        <Route
          path="/properties"
          element={<Properties/>}
        />

        <Route
          path="/property/:id"
          element={<PropertyDetails/>}
        />

        <Route
          path="/add-property"
          element={<AddProperty />}
        />

        <Route
          path="/saved-properties"
          element={<SavedProperties/>}
        />

        <Route
          path="/ai-search"
          element={<AIPropertySearch />}
        />

        <Route
          path="/buyer"
          element={<BuyerDashboard/>}
        />

        <Route
          path="/owner"
          element={<OwnerDashboard/>}
        />

        <Route
          path="/negotiation"
          element={<ComingSoon title="Smart Negotiation"/>}
        />

        <Route
          path="/tracking"
          element={<ComingSoon title="Real-Time Enquiry Tracking"/>}
        />

        <Route
          path="/agent"
          element={<Navigate to="/ai-search" replace/>}
        />

        <Route
          path="*"
          element={<ComingSoon title="Page Not Found"/>}
        />

      
    <Route path="/admin/login" element={<AdminLogin />} />
    <Route path="/admin" element={<AdminDashboard />} />
    </Routes>
    
    </>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AppLayout/>
    </BrowserRouter>
  )
}
