
import React, { useState, useEffect, useMemo } from 'react';
import { Routes, Route, Link, useLocation } from 'react-router-dom';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, AreaChart, Area 
} from 'recharts';
import { Room, RoomStatus, Booking, RoomType, User, SecurityLog } from '../types';
import { db } from '../services/dbService';
import { generateReportSummary } from '../services/geminiService';

interface AdminViewProps {
  currentUser: User;
  rooms: Room[];
  setRooms: (rooms: Room[]) => void;
  bookings: Booking[];
  setBookings: (bookings: Booking[]) => void;
}

const AdminView: React.FC<AdminViewProps> = ({ currentUser, rooms, setRooms, bookings, setBookings }) => {
  const location = useLocation();
  const [reportSummary, setReportSummary] = useState<string>('Crunching the latest hotel data...');
  const [logs, setLogs] = useState<SecurityLog[]>(db.getLogs());

  const occupancyRate = useMemo(() => {
    const occupied = rooms.filter(r => r.status === RoomStatus.OCCUPIED).length;
    return Math.round((occupied / rooms.length) * 100) || 0;
  }, [rooms]);

  const totalRevenue = useMemo(() => {
    return bookings.reduce((sum, b) => sum + (b.totalPrice * 50), 0);
  }, [bookings]);

  useEffect(() => {
    const fetchAI = async () => {
      const insight = await generateReportSummary({
        occupancy: occupancyRate,
        revenuePHP: totalRevenue,
        roomCount: rooms.length,
        pendingBookings: bookings.filter(b => b.status === 'Pending').length
      });
      setReportSummary(insight || 'Unable to generate analysis.');
    };
    fetchAI();
    setLogs(db.getLogs());
  }, [occupancyRate, totalRevenue, rooms.length, bookings.length]);

  const toggleRoomStatus = (roomId: string, newStatus: RoomStatus) => {
    const updated = rooms.map(r => r.id === roomId ? { ...r, status: newStatus } : r);
    setRooms(updated);
    db.addLog({
      userId: currentUser.id,
      userName: currentUser.name,
      action: `Admin manual override: Room ${roomId} -> ${newStatus}`,
      ip: '10.0.0.1',
      severity: 'medium'
    });
  };

  const NavItem = ({ to, icon, label }: { to: string, icon: string, label: string }) => {
    const isActive = location.pathname === to || (to !== '/admin' && location.pathname.startsWith(to));
    return (
      <Link 
        to={to} 
        className={`flex items-center gap-3 px-4 py-3 rounded-xl transition ${isActive ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-400 hover:bg-slate-800'}`}
      >
        <i className={`fas ${icon} w-5`}></i>
        <span className="font-bold text-sm">{label}</span>
      </Link>
    );
  };

  return (
    <div className="flex min-h-[calc(100vh-140px)] bg-slate-900 text-slate-100">
      <aside className="w-72 bg-slate-950 border-r border-slate-800 p-6 flex flex-col gap-2 sticky top-16 h-[calc(100vh-140px)]">
        <div className="px-4 py-2 mb-4">
          <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest">Management</p>
        </div>
        <NavItem to="/admin" icon="fa-chart-line" label="Overview" />
        <NavItem to="/admin/reservations" icon="fa-calendar-check" label="Front Desk" />
        <NavItem to="/admin/billing" icon="fa-file-invoice-dollar" label="Billing & GCash" />
        <NavItem to="/admin/rooms" icon="fa-bed" label="Inventory" />
        <NavItem to="/admin/housekeeping" icon="fa-broom" label="Housekeeping" />
        
        <div className="px-4 py-2 mt-auto mb-4 border-t border-slate-800 pt-6">
          <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest">Security</p>
        </div>
        <NavItem to="/admin/users" icon="fa-users" label="User Accounts" />
        <NavItem to="/admin/security" icon="fa-shield-halved" label="Audit Trail" />
      </aside>

      <div className="flex-grow p-10 overflow-y-auto">
        <Routes>
          <Route path="/" element={
            <div className="space-y-10">
              <header className="flex justify-between items-center">
                <div>
                  <h2 className="text-4xl font-black tracking-tight">System Overview</h2>
                  <p className="text-slate-500 mt-1">Alemar Budgetel AMS v3.0</p>
                </div>
                <div className="bg-slate-800 p-6 rounded-3xl border border-slate-700 max-w-sm">
                   <div className="flex items-center gap-2 text-indigo-400 font-black text-xs mb-2 uppercase">
                      <i className="fas fa-brain"></i> AI Intelligence
                   </div>
                   <p className="text-sm text-slate-300 italic">"{reportSummary}"</p>
                </div>
              </header>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                {[
                  { label: 'Occupancy', value: `${occupancyRate}%`, icon: 'fa-bed', color: 'text-blue-400' },
                  { label: 'Revenue (PHP)', value: `₱${totalRevenue.toLocaleString()}`, icon: 'fa-peso-sign', color: 'text-green-400' },
                  { label: 'Active Staff', value: '4', icon: 'fa-user-tie', color: 'text-amber-400' },
                  { label: 'Pending Cleaning', value: rooms.filter(r => r.status === RoomStatus.CLEANING).length, icon: 'fa-broom', color: 'text-purple-400' }
                ].map((stat, i) => (
                  <div key={i} className="bg-slate-800 p-6 rounded-3xl border border-slate-700 shadow-xl">
                    <i className={`fas ${stat.icon} ${stat.color} text-xl mb-4`}></i>
                    <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">{stat.label}</p>
                    <p className="text-3xl font-black">{stat.value}</p>
                  </div>
                ))}
              </div>

              <div className="bg-slate-800 p-8 rounded-3xl border border-slate-700">
                <h3 className="font-bold text-xl mb-6">Revenue Growth</h3>
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={bookings.map(b => ({ date: new Date(b.createdAt).toLocaleDateString(), value: b.totalPrice * 50 }))}>
                      <Tooltip contentStyle={{backgroundColor: '#1e293b', border: 'none', borderRadius: '12px'}} />
                      <Area type="monotone" dataKey="value" stroke="#6366f1" fill="#6366f1" fillOpacity={0.1} strokeWidth={4} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          } />

          <Route path="/reservations" element={
            <div className="bg-slate-800 rounded-3xl border border-slate-700 overflow-hidden">
               <div className="p-8 border-b border-slate-700 flex justify-between items-center">
                <h3 className="text-2xl font-black">Front Desk Operations</h3>
              </div>
              <table className="w-full text-left">
                <thead className="bg-slate-900 text-slate-500 text-[10px] font-black uppercase tracking-widest">
                  <tr>
                    <th className="px-8 py-4">Guest</th>
                    <th className="px-8 py-4">Room</th>
                    <th className="px-8 py-4">Status</th>
                    <th className="px-8 py-4">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-700">
                  {bookings.map(b => (
                    <tr key={b.id} className="hover:bg-slate-750">
                      <td className="px-8 py-5">
                        <p className="font-bold">{b.customerName}</p>
                        <p className="text-xs text-slate-500">{b.customerEmail}</p>
                      </td>
                      <td className="px-8 py-5 font-bold text-indigo-400">Room {b.roomNumber}</td>
                      <td className="px-8 py-5">
                        <span className="bg-indigo-900/50 text-indigo-300 px-3 py-1 rounded-full text-[10px] font-black uppercase">{b.status}</span>
                      </td>
                      <td className="px-8 py-5">
                        <button className="text-xs font-black bg-slate-700 px-4 py-2 rounded-lg hover:bg-indigo-600 transition">MANAGE</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          } />

          <Route path="/billing" element={
            <div className="space-y-8">
               <div className="bg-blue-900/20 border border-blue-800 p-8 rounded-3xl flex items-center gap-6">
                 <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center text-3xl">
                   <i className="fas fa-peso-sign"></i>
                 </div>
                 <div>
                   <h3 className="text-2xl font-black">GCash Settlement Center</h3>
                   <p className="text-slate-400">Verify and track digital payments from Alemar guests.</p>
                 </div>
               </div>

               <div className="bg-slate-800 rounded-3xl border border-slate-700 overflow-hidden">
                  <table className="w-full text-left">
                    <thead className="bg-slate-900 text-slate-500 text-[10px] font-black uppercase tracking-widest">
                      <tr>
                        <th className="px-8 py-4">Transaction ID</th>
                        <th className="px-8 py-4">Guest Name</th>
                        <th className="px-8 py-4">Amount</th>
                        <th className="px-8 py-4">Method</th>
                        <th className="px-8 py-4">Verification</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-700">
                      {bookings.filter(b => b.paymentMethod === 'GCash').map(b => (
                        <tr key={b.id}>
                          <td className="px-8 py-5 text-xs font-mono text-slate-400">{b.transactionId}</td>
                          <td className="px-8 py-5 font-bold">{b.customerName}</td>
                          <td className="px-8 py-5 font-black text-green-400">₱{(b.totalPrice * 50).toLocaleString()}</td>
                          <td className="px-8 py-5"><span className="bg-blue-600 px-2 py-1 rounded text-[9px] font-black">GCash</span></td>
                          <td className="px-8 py-5">
                             <div className="flex items-center gap-2 text-green-500 text-xs font-bold">
                               <i className="fas fa-check-circle"></i> Verified
                             </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
               </div>
            </div>
          } />

          <Route path="/security" element={
            <div className="bg-slate-800 rounded-3xl border border-slate-700 overflow-hidden">
              <div className="p-8 border-b border-slate-700 bg-slate-950 flex justify-between items-center">
                <h3 className="text-2xl font-black">Audit Trail Logs</h3>
                <span className="text-xs font-bold bg-green-900 text-green-400 px-3 py-1 rounded-full uppercase">System Secure</span>
              </div>
              <div className="p-8 space-y-4">
                {logs.map(log => (
                  <div key={log.id} className="flex items-center gap-6 p-4 bg-slate-900/50 rounded-2xl border border-slate-800">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${log.severity === 'medium' ? 'bg-amber-900/30 text-amber-500' : 'bg-blue-900/30 text-blue-500'}`}>
                      <i className="fas fa-fingerprint"></i>
                    </div>
                    <div className="flex-grow">
                      <p className="font-bold text-sm">{log.action}</p>
                      <div className="flex gap-4 text-[10px] font-bold text-slate-500 uppercase mt-1">
                        <span>User: {log.userName}</span>
                        <span>IP: {log.ip}</span>
                        <span>{new Date(log.timestamp).toLocaleString()}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          } />
        </Routes>
      </div>
    </div>
  );
};

export default AdminView;
