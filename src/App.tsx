import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import PrivateRoute from './routes/PrivateRoute';
import PublicRoute from './routes/PublicRoute';
import { Toaster } from './components/ui/sonner';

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
import DashboardProfile from './pages/dashboard/profile';
import MentorRequestsPage from './pages/dashboard/MentorRequestsPage';
import MenteeRequestsPage from './pages/dashboard/MenteeRequestsPage';
import MyMentorsPage from './pages/dashboard/MyMentorsPage';
import MyMenteesPage from './pages/dashboard/MyMenteesPage';
import MentorProfile from './pages/public/MentorProfile';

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
              <Route path="profile" element={<DashboardProfile />} />
              <Route path="mentor-requests" element={<MentorRequestsPage />} />
              <Route path="mentee-requests" element={<MenteeRequestsPage />} />
              <Route path="my-mentors" element={<MyMentorsPage />} />
              <Route path="my-mentees" element={<MyMenteesPage />} />
            </Route>

            <Route path="/profile" element={<UserProfile />} />
            <Route path="/mentors/:id" element={<MentorProfile />} />
          </Route>

          {/** Route non trouvée */}
          <Route path="*" element={<NotFound />} />
        </Routes>
        <Toaster />
      </Router>
    </AuthProvider>
  )
}

export default App
