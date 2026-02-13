
import React, { useState, useEffect } from 'react';
import { HashRouter, Routes, Route, Navigate, Link } from 'react-router-dom';
import { UserRole, Room, Booking, User } from './types';
import { db } from './services/dbService';
import CustomerView from './views/CustomerView';
import AdminView from './views/AdminView';
import AuthView from './views/AuthView';

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [rooms, setRooms] = useState<Room[]>(db.getRooms());
  const [bookings, setBookings] = useState<Booking[]>(db.getBookings());

  useEffect(() => {
    const storedUser = localStorage.getItem('alemar_current_user');
    if (storedUser) setCurrentUser(JSON.parse(storedUser));
  }, []);

  const handleLogin = (user: User) => {
    setCurrentUser(user);
    localStorage.setItem('alemar_current_user', JSON.stringify(user));
    db.addLog({
      userId: user.id,
      userName: user.name,
      action: `User logged in (${user.role})`,
      ip: '192.168.1.1',
      severity: 'low'
    });
  };

  const handleLogout = () => {
    if (currentUser) {
      db.addLog({
        userId: currentUser.id,
        userName: currentUser.name,
        action: 'User logged out',
        ip: '192.168.1.1',
        severity: 'low'
      });
    }
    setCurrentUser(null);
    localStorage.removeItem('alemar_current_user');
  };

  const updateRooms = (newRooms: Room[]) => {
    setRooms(newRooms);
    db.setRooms(newRooms);
  };

  const updateBookings = (newBookings: Booking[]) => {
    setBookings(newBookings);
    db.setBookings(newBookings);
  };

  return (
    <HashRouter>
      <div className="min-h-screen flex flex-col font-sans text-slate-900">
        <header className="bg-indigo-700 text-white shadow-lg sticky top-0 z-50">
          <div className="container mx-auto px-4 py-3 flex justify-between items-center">
            <Link to="/" className="flex items-center gap-2 text-xl font-bold tracking-tight group">
              <div className="bg-white p-1.5 rounded-lg">
                <i className="fas fa-hotel text-indigo-700"></i>
              </div>
              <span>Alemar Budgetel</span>
            </Link>
            
            <nav className="flex items-center gap-6">
              {!currentUser ? (
                <div className="flex gap-4">
                   <Link to="/auth/customer" className="text-sm font-semibold hover:text-indigo-200 transition">Guest Login</Link>
                   <Link to="/auth/admin" className="bg-indigo-600 px-4 py-1.5 rounded-full text-sm font-semibold hover:bg-indigo-500 transition border border-indigo-400">Admin Portal</Link>
                </div>
              ) : (
                <div className="flex items-center gap-4">
                  <div className="flex flex-col items-end leading-none">
                    <span className="text-sm font-bold">{currentUser.name}</span>
                    <span className="text-[10px] text-indigo-200 uppercase tracking-widest">{currentUser.role} Account</span>
                  </div>
                  <button 
                    onClick={handleLogout}
                    className="bg-white/10 hover:bg-white/20 p-2 rounded-full transition"
                    title="Logout"
                  >
                    <i className="fas fa-sign-out-alt"></i>
                  </button>
                </div>
              )}
            </nav>
          </div>
        </header>

        <main className="flex-grow">
          <Routes>
            <Route 
              path="/" 
              element={
                !currentUser ? <Navigate to="/auth/customer" /> :
                currentUser.role === UserRole.ADMIN 
                  ? <Navigate to="/admin" replace /> 
                  : <CustomerView currentUser={currentUser} rooms={rooms} bookings={bookings} setBookings={updateBookings} />
              } 
            />
            
            <Route path="/auth/:type" element={<AuthView onLogin={handleLogin} />} />

            <Route 
              path="/admin/*" 
              element={
                currentUser?.role === UserRole.ADMIN 
                  ? <AdminView 
                      rooms={rooms} 
                      setRooms={updateRooms} 
                      bookings={bookings} 
                      setBookings={updateBookings} 
                      currentUser={currentUser}
                    /> 
                  : <Navigate to="/" replace />
              } 
            />
          </Routes>
        </main>

        <footer className="bg-slate-900 text-slate-500 py-6 border-t border-slate-800">
          <div className="container mx-auto px-4 text-center">
            <p className="text-xs">© 2024 Alemar Budgetel Hotel Management System v2.0</p>
          </div>
        </footer>
      </div>
    </HashRouter>
  );
};

export default App;
