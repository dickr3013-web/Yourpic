import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useParams } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import Landing from './pages/client/Landing';
import Login from './pages/client/Login';
import Register from './pages/client/Register';
import Dashboard from './pages/client/Dashboard';
import Orders from './pages/client/Orders';
import NewOrder from './pages/client/NewOrder';
import Settings from './pages/client/Settings';
import About from './pages/client/About';
import Checkout from './pages/client/Checkout';
import Confirmation from './pages/client/Confirmation';

// Redirect /edit-project/:id → /new-order?resume=:id
const EditProjectRedirect = () => {
  const { id } = useParams();
  return <Navigate to={`/new-order?resume=${id}`} replace />;
};

const AppContent = () => {
  const location = window.location.pathname;
  const showNav = !['/dashboard', '/orders/checkout', '/orders/confirmation'].includes(location);

  return (
    <div className="app">
      {showNav && <Navbar />}
      <main>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/about" element={<About />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/orders" element={<Orders />} />
          <Route path="/orders/checkout" element={<Checkout />} />
          <Route path="/orders/confirmation" element={<Confirmation />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/new-order" element={<NewOrder />} />
          <Route path="/new-project" element={<NewOrder />} />
          <Route path="/edit-project/:id" element={<EditProjectRedirect />} />
          <Route path="/home" element={<Navigate to="/dashboard" replace />} />
          <Route path="/create-project" element={<Navigate to="/new-order" replace />} />
        </Routes>
      </main>
    </div>
  );
};

function App() {
  return (
    <Router>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </Router>
  );
}

export default App;
