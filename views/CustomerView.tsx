
import React, { useState } from 'react';
import { Room, RoomType, Duration, Booking, RoomStatus, User } from '../types';
import { guestInquiry } from '../services/geminiService';
import { db } from '../services/dbService';

interface CustomerViewProps {
  currentUser: User;
  rooms: Room[];
  bookings: Booking[];
  setBookings: (bookings: Booking[]) => void;
}

const CustomerView: React.FC<CustomerViewProps> = ({ currentUser, rooms, bookings, setBookings }) => {
  const [selectedType, setSelectedType] = useState<RoomType | 'All'>('All');
  const [selectedDuration, setSelectedDuration] = useState<Duration>(Duration.HRS_24);
  const [showBookingModal, setShowBookingModal] = useState<Room | null>(null);
  const [showPaymentStep, setShowPaymentStep] = useState(false);
  const [view, setView] = useState<'browse' | 'my-bookings'>('browse');
  
  const [aiChat, setAiChat] = useState<{role: 'user' | 'bot', text: string}[]>([]);
  const [inquiry, setInquiry] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  const filteredRooms = rooms.filter(r => 
    (selectedType === 'All' || r.type === selectedType) &&
    r.status === RoomStatus.AVAILABLE
  );

  const myBookings = bookings.filter(b => b.userId === currentUser.id);

  const handleInquiry = async () => {
    if (!inquiry.trim()) return;
    const userMsg = inquiry;
    setAiChat(prev => [...prev, {role: 'user', text: userMsg}]);
    setInquiry('');
    setIsTyping(true);
    
    const response = await guestInquiry(userMsg);
    setAiChat(prev => [...prev, {role: 'bot', text: response}]);
    setIsTyping(false);
  };

  const confirmBooking = () => {
    if (!showBookingModal) return;

    const newBooking: Booking = {
      id: Math.random().toString(36).substr(2, 9),
      roomId: showBookingModal.id,
      roomNumber: showBookingModal.number,
      roomType: showBookingModal.type,
      userId: currentUser.id,
      customerName: currentUser.name,
      customerEmail: currentUser.email,
      duration: selectedDuration,
      checkIn: new Date().toISOString(),
      checkOut: new Date(Date.now() + (parseInt(selectedDuration) * 60 * 60 * 1000)).toISOString(),
      totalPrice: showBookingModal.price[selectedDuration],
      status: 'Confirmed',
      paymentStatus: 'Paid',
      paymentMethod: 'GCash',
      transactionId: 'GCASH-' + Math.random().toString(36).toUpperCase().substr(2, 8),
      createdAt: new Date().toISOString()
    };

    setBookings([...bookings, newBooking]);
    db.addLog({
      userId: currentUser.id,
      userName: currentUser.name,
      action: `Created reservation ${newBooking.id} via GCash`,
      ip: '192.168.1.10',
      severity: 'low'
    });

    setShowBookingModal(null);
    setShowPaymentStep(false);
    alert("Payment Successful! Reservation confirmed.");
    setView('my-bookings');
  };

  return (
    <div className="pb-20">
      <div className="bg-white border-b border-slate-200 sticky top-16 z-40">
        <div className="container mx-auto px-4 flex gap-8">
          <button 
            onClick={() => setView('browse')}
            className={`py-4 text-sm font-bold border-b-2 transition ${view === 'browse' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-400 hover:text-slate-600'}`}
          >
            Find a Room
          </button>
          <button 
            onClick={() => setView('my-bookings')}
            className={`py-4 text-sm font-bold border-b-2 transition ${view === 'my-bookings' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-400 hover:text-slate-600'}`}
          >
            My Stays ({myBookings.length})
          </button>
        </div>
      </div>

      {view === 'browse' ? (
        <>
          <section className="bg-indigo-600 text-white py-16 px-4">
            <div className="container mx-auto text-center max-w-3xl">
              <h1 className="text-4xl font-black mb-4">Welcome to Alemar Budgetel</h1>
              <p className="text-xl text-indigo-100 mb-8">Flexible stays for every budget. Book for 3, 12, or 24 hours.</p>
              
              <div className="bg-white p-2 rounded-2xl shadow-2xl flex flex-col md:flex-row gap-2">
                <select 
                  value={selectedType}
                  onChange={(e) => setSelectedType(e.target.value as RoomType | 'All')}
                  className="flex-grow p-4 rounded-xl text-slate-800 outline-none border-none bg-slate-50 focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="All">All Room Types</option>
                  {Object.values(RoomType).map(t => <option key={t} value={t}>{t}</option>)}
                </select>
                <select 
                  value={selectedDuration}
                  onChange={(e) => setSelectedDuration(e.target.value as Duration)}
                  className="flex-grow p-4 rounded-xl text-slate-800 outline-none border-none bg-slate-50 focus:ring-2 focus:ring-indigo-500"
                >
                  {Object.values(Duration).map(d => <option key={d} value={d}>{d} Stay</option>)}
                </select>
                <button className="bg-blue-500 hover:bg-blue-600 text-white font-black px-10 py-4 rounded-xl transition shadow-md">
                  Update Prices
                </button>
              </div>
            </div>
          </section>

          <div className="container mx-auto px-4 mt-12 grid grid-cols-1 lg:grid-cols-4 gap-8">
            <div className="lg:col-span-3">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {filteredRooms.map(room => (
                  <div key={room.id} className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden group hover:shadow-xl transition-all duration-300">
                    <img src={`https://picsum.photos/seed/room-${room.id}/600/400`} alt={room.type} className="w-full h-52 object-cover" />
                    <div className="p-6">
                      <div className="flex justify-between items-center mb-1">
                        <h3 className="text-xl font-bold text-slate-800">{room.type}</h3>
                        <span className="bg-indigo-50 text-indigo-600 px-2 py-1 rounded-lg text-[10px] font-black uppercase">Floor {room.floor}</span>
                      </div>
                      <p className="text-slate-500 text-sm mb-6">{room.description}</p>
                      <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                        <div>
                          <p className="text-[10px] text-slate-400 font-black uppercase mb-1">Price for {selectedDuration}</p>
                          <p className="text-2xl font-black text-indigo-600">₱{room.price[selectedDuration] * 50}</p>
                        </div>
                        <button 
                          onClick={() => { setShowBookingModal(room); setShowPaymentStep(false); }}
                          className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2.5 rounded-xl font-bold transition"
                        >
                          Book Now
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-1">
               <div className="bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden flex flex-col h-[550px] sticky top-36">
                <div className="bg-indigo-600 p-5 text-white flex items-center gap-3">
                  <i className="fas fa-comment-dots text-xl"></i>
                  <div>
                    <p className="font-bold leading-tight">AI Concierge</p>
                    <p className="text-[10px] text-indigo-200 uppercase font-bold">24/7 Guest Support</p>
                  </div>
                </div>
                
                <div className="flex-grow overflow-y-auto p-4 space-y-4 bg-slate-50">
                  {aiChat.map((msg, i) => (
                    <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-[85%] p-3 rounded-2xl text-sm ${msg.role === 'user' ? 'bg-indigo-600 text-white' : 'bg-white border border-slate-200 text-slate-700'}`}>
                        {msg.text}
                      </div>
                    </div>
                  ))}
                  {isTyping && <div className="text-xs text-slate-400 animate-pulse">Assistant is typing...</div>}
                </div>

                <div className="p-4 border-t border-slate-100">
                  <div className="relative">
                    <input 
                      type="text" 
                      value={inquiry}
                      onChange={(e) => setInquiry(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleInquiry()}
                      placeholder="Ask about GCash, Check-in..."
                      className="w-full pl-4 pr-12 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                    />
                    <button onClick={handleInquiry} className="absolute right-2 top-1/2 -translate-y-1/2 text-indigo-600">
                      <i className="fas fa-paper-plane"></i>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </>
      ) : (
        <div className="container mx-auto px-4 py-12">
          <h2 className="text-3xl font-black text-slate-800 mb-8">My Booking History</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {myBookings.map(booking => (
              <div key={booking.id} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                <div className="flex justify-between items-start mb-4">
                  <div className="w-10 h-10 bg-indigo-50 rounded-lg flex items-center justify-center text-indigo-600 font-bold">#{booking.roomNumber}</div>
                  <span className="bg-blue-50 text-blue-600 px-2 py-1 rounded text-[10px] font-black uppercase">{booking.paymentMethod}</span>
                </div>
                <h4 className="font-bold text-slate-800">{booking.roomType}</h4>
                <p className="text-xs text-slate-400 mb-4">{booking.duration} stay • {new Date(booking.checkIn).toLocaleDateString()}</p>
                <div className="flex justify-between items-center pt-4 border-t border-slate-100">
                   <p className="font-black text-indigo-600">₱{booking.totalPrice * 50}</p>
                   <span className="text-[10px] font-bold text-green-600">CONFIRMED</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {showBookingModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-sm">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden">
            {!showPaymentStep ? (
              <div className="p-8">
                <h3 className="text-2xl font-black mb-6">Reservation Summary</h3>
                <div className="space-y-4 mb-8">
                  <div className="flex justify-between p-4 bg-slate-50 rounded-xl">
                    <span className="text-slate-500">Room</span>
                    <span className="font-bold">{showBookingModal.type} ({showBookingModal.number})</span>
                  </div>
                  <div className="flex justify-between p-4 bg-slate-50 rounded-xl">
                    <span className="text-slate-500">Duration</span>
                    <span className="font-bold">{selectedDuration}</span>
                  </div>
                  <div className="flex justify-between p-4 bg-indigo-50 rounded-xl">
                    <span className="text-indigo-600 font-bold">Total Amount</span>
                    <span className="font-black text-indigo-600 text-xl">₱{showBookingModal.price[selectedDuration] * 50}</span>
                  </div>
                </div>
                <div className="flex gap-4">
                  <button onClick={() => setShowBookingModal(null)} className="flex-grow py-4 rounded-2xl font-bold bg-slate-100 text-slate-500">Cancel</button>
                  <button onClick={() => setShowPaymentStep(true)} className="flex-grow py-4 rounded-2xl font-bold bg-indigo-600 text-white shadow-lg">Proceed to GCash</button>
                </div>
              </div>
            ) : (
              <div className="p-8 text-center">
                <div className="flex justify-center mb-6">
                  <div className="w-20 h-20 bg-blue-600 rounded-2xl flex items-center justify-center">
                    <i className="fas fa-qrcode text-4xl text-white"></i>
                  </div>
                </div>
                <h3 className="text-2xl font-black mb-2 text-blue-600">Scan to Pay with GCash</h3>
                <p className="text-slate-400 text-sm mb-6">Open your GCash app and scan the QR code below to pay ₱{showBookingModal.price[selectedDuration] * 50}</p>
                
                <div className="bg-white border-4 border-blue-600 p-4 rounded-3xl inline-block mb-6">
                   <img src="https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=alemar-budgetel-payment" alt="GCash QR" className="w-40 h-40" />
                </div>

                <div className="flex flex-col gap-3">
                  <button onClick={confirmBooking} className="w-full py-4 rounded-2xl font-black bg-blue-600 text-white shadow-lg">Confirm Payment</button>
                  <button onClick={() => setShowPaymentStep(false)} className="text-slate-400 font-bold text-sm">Back to Summary</button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default CustomerView;
