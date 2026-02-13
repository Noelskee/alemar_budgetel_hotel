
import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { User, UserRole } from '../types';
import { db } from '../services/dbService';

interface AuthViewProps {
  onLogin: (user: User) => void;
}

const AuthView: React.FC<AuthViewProps> = ({ onLogin }) => {
  const { type } = useParams<{ type: string }>();
  const navigate = useNavigate();
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');

  const role = type === 'admin' ? UserRole.ADMIN : UserRole.CUSTOMER;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const users = db.getUsers();

    if (isRegister) {
      if (users.find(u => u.email === email)) {
        setError('Email already exists');
        return;
      }
      const newUser: User = {
        id: Math.random().toString(36).substr(2, 9),
        name,
        email,
        password,
        role,
        createdAt: new Date().toISOString()
      };
      db.setUsers([...users, newUser]);
      db.addLog({
        userId: newUser.id,
        userName: newUser.name,
        action: `New ${role} registration created`,
        ip: '192.168.1.' + Math.floor(Math.random() * 255),
        severity: 'low'
      });
      onLogin(newUser);
      navigate('/');
    } else {
      const user = users.find(u => u.email === email && u.password === password && u.role === role);
      if (user) {
        onLogin(user);
        navigate('/');
      } else {
        setError('Invalid credentials');
      }
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center p-4 bg-slate-50">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden border border-slate-100">
        <div className={`p-8 text-center text-white ${role === UserRole.ADMIN ? 'bg-slate-800' : 'bg-indigo-600'}`}>
          <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-4 backdrop-blur-md">
            <i className={`fas ${role === UserRole.ADMIN ? 'fa-shield-halved' : 'fa-user'} text-3xl`}></i>
          </div>
          <h2 className="text-2xl font-bold">{role} {isRegister ? 'Registration' : 'Login'}</h2>
          <p className="text-white/70 text-sm mt-1">Alemar Budgetel {role === UserRole.ADMIN ? 'AMS Access' : 'Guest Portal'}</p>
        </div>
        
        <form onSubmit={handleSubmit} className="p-8 space-y-4">
          {error && (
            <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm font-medium flex items-center gap-2">
              <i className="fas fa-exclamation-circle"></i>
              {error}
            </div>
          )}

          {isRegister && (
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Full Name</label>
              <input 
                type="text" 
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none transition"
                placeholder="John Doe"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Email Address</label>
            <input 
              type="email" 
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none transition"
              placeholder="name@email.com"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Password</label>
            <input 
              type="password" 
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none transition"
              placeholder="••••••••"
            />
          </div>

          <button 
            type="submit"
            className={`w-full py-4 rounded-xl font-bold text-white transition shadow-lg mt-4 ${
              role === UserRole.ADMIN ? 'bg-slate-800 hover:bg-black' : 'bg-indigo-600 hover:bg-indigo-700'
            }`}
          >
            {isRegister ? 'Join Budgetel' : 'Sign In'}
          </button>

          <div className="text-center mt-6">
            <button 
              type="button"
              onClick={() => setIsRegister(!isRegister)}
              className="text-sm text-slate-500 hover:text-indigo-600 font-medium underline"
            >
              {isRegister ? 'Already have an account? Login' : 'Need an account? Register'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AuthView;
