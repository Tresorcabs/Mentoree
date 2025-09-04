import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import PrivateRoute from './routes/PrivateRoute';
import PublicRoute from './routes/PublicRoute';

// Pages
import Login from './pages/auth/Login';
import Home from './pages/public/Home';
import NotFound from './pages/NotFound';
//import HomeDashboard from './pages/Dashboard/HomeDashboard';
import Register from './pages/auth/Register';
import ProfileCompletion from './pages/auth/ProfileCompletion';
import EmailVerification from './pages/auth/EmailVerification';
import Mentors from './pages/public/Mentors';
import About from './pages/public/About';
import Contact from './pages/public/Contact';
import UserProfile from './pages/public/userProfile';
import DashboardLayout from './pages/dashboard/layout';
import Page from './pages/dashboard/page';

function App() {

  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/** Routes publiques : dispo sans authentification */}
          <Route path="/" element={<PublicRoute><Home /></PublicRoute>} />
          <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
          <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />
          <Route path="/profile-completion" element={<PrivateRoute/>} >
            <Route index element={<ProfileCompletion />} />
          </Route>
          <Route path="/email-verification" element={<PublicRoute><EmailVerification /></PublicRoute>} />
          <Route path="/mentors" element={<PublicRoute><Mentors /></PublicRoute>} />
          <Route path="/about" element={<PublicRoute><About /></PublicRoute>} />
          <Route path="/contact" element={<PublicRoute><Contact /></PublicRoute>} />
          <Route path='/home' element={<PublicRoute><Home /></PublicRoute>} />

          {/** Routes privées : dispo avec authentification */}
          
          <Route element={<PrivateRoute/>} >
            <Route  path="/dashboard" element={<DashboardLayout />} >
              <Route index element={<Page/>}/>
            </Route>

            <Route path="/profile" element={<UserProfile />} />
          </Route>

          {/** Route non trouvée */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Router>
    </AuthProvider>
  )
}

export default App
