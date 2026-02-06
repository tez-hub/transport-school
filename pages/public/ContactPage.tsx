
import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Mail, Phone, MapPin, Send, MessageCircle, Star, Heart, Globe } from 'lucide-react';

const ContactPage: React.FC = () => {
  return (
    <div className="bg-white min-h-screen selection:bg-blue-100 selection:text-blue-700 pb-24">
      <nav className="fixed top-4 left-4 right-4 z-[100] bg-white border-4 border-black rounded-[2rem] px-8 h-20 flex items-center justify-between shadow-[8px_8px_0_0_#000000]">
        <Link to="/" className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center font-black text-white text-2xl border-2 border-black rotate-6">E</div>
          <span className="text-xl font-black tracking-tight hidden sm:inline">Say <span className="text-blue-600">Hello</span></span>
        </Link>
        <Link to="/" className="text-sm font-black text-gray-500 hover:text-blue-600 transition-colors uppercase tracking-widest flex items-center gap-2">
           <ArrowLeft size={18} /> Back Home
        </Link>
      </nav>

      <section className="pt-48 pb-24 px-6 text-center">
        <h1 className="text-7xl lg:text-9xl font-black tracking-tighter mb-8 leading-none">Paper <br/><span className="text-blue-600">Planes!</span></h1>
        <p className="text-2xl text-gray-500 font-medium max-w-2xl mx-auto leading-relaxed">
          Got a question? Need a tour? Send us a message and we'll get back to you faster than a magic broom.
        </p>
      </section>

      <section className="px-6 py-24">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-24">
          {/* Form Side */}
          <div className="bg-white p-12 lg:p-16 rounded-[4rem] border-8 border-black shadow-[20px_20px_0_0_#000] relative">
            <form className="space-y-10">
              <div className="space-y-2">
                <label className="text-xs font-black uppercase tracking-widest px-2">Your Magic Name</label>
                <input type="text" placeholder="John Doe" className="w-full p-6 bg-gray-50 border-4 border-black rounded-[2rem] text-sm font-bold focus:ring-8 focus:ring-blue-100 outline-none" />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-black uppercase tracking-widest px-2">Communication Link (Email)</label>
                <input type="email" placeholder="john@email.com" className="w-full p-6 bg-gray-50 border-4 border-black rounded-[2rem] text-sm font-bold focus:ring-8 focus:ring-blue-100 outline-none" />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-black uppercase tracking-widest px-2">The Message</label>
                <textarea rows={5} placeholder="Tell us something wonderful..." className="w-full p-6 bg-gray-50 border-4 border-black rounded-[2.5rem] text-sm font-bold focus:ring-8 focus:ring-blue-100 outline-none resize-none"></textarea>
              </div>
              <button className="w-full py-6 bg-blue-600 text-white rounded-[2rem] border-4 border-black font-black text-2xl hover:bg-black transition-all flex items-center justify-center gap-4 shadow-[8px_8px_0_0_#000] bouncy-btn">
                Launch Message <Send size={28} />
              </button>
            </form>
            {/* Sticker */}
            <div className="absolute -top-10 -right-10 bg-yellow-400 p-8 rounded-[3rem] border-4 border-black shadow-[8px_8px_0_0_#000] rotate-12 hidden lg:block">
               <p className="font-black text-2xl">We listen!</p>
            </div>
          </div>

          {/* Info Side */}
          <div className="space-y-16">
            <div>
               <h2 className="text-5xl font-black mb-8">The Secret <br/><span className="text-blue-600">Location.</span></h2>
               <div className="space-y-8">
                  <div className="flex gap-6 items-center p-8 bg-blue-50 border-4 border-black rounded-[2.5rem] bouncy-btn shadow-[8px_8px_0_0_#000]">
                    <div className="w-14 h-14 bg-white border-2 border-black rounded-2xl flex items-center justify-center text-blue-600"><MapPin /></div>
                    <div>
                      <p className="font-black text-xl">123 Magic Way</p>
                      <p className="text-sm font-bold text-gray-500 uppercase tracking-widest">Tech City, World 01</p>
                    </div>
                  </div>
                  <div className="flex gap-6 items-center p-8 bg-white border-4 border-black rounded-[2.5rem] bouncy-btn shadow-[8px_8px_0_0_#000]">
                    <div className="w-14 h-14 bg-blue-100 border-2 border-black rounded-2xl flex items-center justify-center text-blue-600"><Phone /></div>
                    <div>
                      <p className="font-black text-xl">+1 (KIDS) FUN-123</p>
                      <p className="text-sm font-bold text-gray-500 uppercase tracking-widest">Office hours: Playtime!</p>
                    </div>
                  </div>
               </div>
            </div>

            <div className="pt-12 border-t-8 border-gray-100">
               <h3 className="text-2xl font-black mb-6 flex items-center gap-3"><Globe size={24} className="text-blue-600" /> Digital Signals</h3>
               <div className="flex gap-4">
                  {[MessageCircle, Star, Heart].map((Icon, i) => (
                    <div key={i} className="w-16 h-16 bg-white border-4 border-black rounded-3xl flex items-center justify-center hover:bg-blue-600 hover:text-white transition-all cursor-pointer shadow-[4px_4px_0_0_#000]">
                       <Icon size={24} />
                    </div>
                  ))}
               </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default ContactPage;
