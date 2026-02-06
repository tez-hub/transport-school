
import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Users, History, Target, ShieldCheck, Heart, Star, Sparkles, ArrowRight } from 'lucide-react';

const AboutPage: React.FC = () => {
  return (
    <div className="bg-white min-h-screen selection:bg-blue-100 selection:text-blue-700 pb-24">
      {/* Playful Sticky Nav */}
      <nav className="fixed top-4 left-4 right-4 z-[100] bg-white border-4 border-black rounded-[2rem] px-8 h-20 flex items-center justify-between shadow-[8px_8px_0_0_#000000]">
        <Link to="/" className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center font-black text-white text-2xl border-2 border-black rotate-6">E</div>
          <span className="text-xl font-black tracking-tight hidden sm:inline">About <span className="text-blue-600">Us</span></span>
        </Link>
        <Link to="/" className="text-sm font-black text-gray-500 hover:text-blue-600 transition-colors uppercase tracking-widest flex items-center gap-2">
           <ArrowLeft size={18} /> Back Home
        </Link>
      </nav>

      {/* Hero Header */}
      <section className="pt-48 pb-24 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-6 py-2 bg-blue-100 text-blue-700 rounded-full text-xs font-black uppercase tracking-widest mb-8 border-2 border-blue-200">
            <Heart size={14} className="fill-blue-700" /> Since 1998
          </div>
          <h1 className="text-6xl lg:text-8xl font-black text-gray-900 leading-none tracking-tighter mb-10">
            Building a <br />
            <span className="text-blue-600 underline decoration-black decoration-8">Smarter World.</span>
          </h1>
          <p className="text-2xl text-gray-500 font-medium leading-relaxed max-w-2xl mx-auto">
            EduControl Adventure isn't just a school—it's a community where curiosity meets courage.
          </p>
        </div>
      </section>

      {/* Values Grid */}
      <section className="px-6 py-24 bg-gray-50 border-y-8 border-black">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-12">
          {[
            { title: "Our Mission", desc: "To ignite a lifelong passion for learning through play and exploration.", icon: <Target />, color: "bg-blue-600 text-white" },
            { title: "Our Vision", desc: "A world where every child feels confident to chase their biggest dreams.", icon: <Sparkles />, color: "bg-white text-black border-4 border-black" },
            { title: "Our Heart", desc: "Kindness is at the core of everything we teach and do daily.", icon: <Heart />, color: "bg-yellow-400 text-black border-4 border-black shadow-[8px_8px_0_0_#000]" },
          ].map((item, i) => (
            <div key={i} className={`p-12 rounded-[3.5rem] transition-transform hover:-translate-y-4 ${item.color} bouncy-btn`}>
              <div className="w-16 h-16 bg-white border-4 border-black rounded-3xl flex items-center justify-center mb-10 shadow-[4px_4px_0_0_#000] text-blue-600">
                {item.icon}
              </div>
              <h3 className="text-3xl font-black mb-6">{item.title}</h3>
              <p className="text-lg font-medium leading-relaxed opacity-90">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Leadership "Stickers" */}
      <section className="py-40 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-24">
            <h2 className="text-5xl lg:text-7xl font-black mb-8">The Grand Wizards</h2>
            <p className="text-xl text-gray-500 font-bold uppercase tracking-widest">The team behind the magic</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-12">
            {[
              { name: "Dr. Elena Sparks", role: "Head Principal", color: "bg-blue-100", img: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400&h=400&fit=crop" },
              { name: "Professor Pips", role: "Dean of Fun", color: "bg-yellow-100", img: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=400&h=400&fit=crop" },
              { name: "Ms. Melody", role: "Creative Lead", color: "bg-red-100", img: "https://images.unsplash.com/photo-1531123897727-8f129e16fd3c?w=400&h=400&fit=crop" },
              { name: "Coach K", role: "Action Director", color: "bg-green-100", img: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&h=400&fit=crop" },
            ].map((leader, i) => (
              <div key={i} className="text-center group">
                <div className={`w-64 h-64 mx-auto rounded-full border-8 border-black overflow-hidden mb-8 transition-transform group-hover:rotate-6 ${leader.color} shadow-[12px_12px_0_0_#000]`}>
                  <img src={leader.img} className="w-full h-full object-cover grayscale mix-blend-multiply" alt={leader.name} />
                </div>
                <h3 className="text-2xl font-black">{leader.name}</h3>
                <p className="text-sm font-black text-blue-600 uppercase tracking-widest mt-2">{leader.role}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="px-6">
        <div className="max-w-7xl mx-auto bg-black rounded-[4rem] p-16 lg:p-24 text-white text-center border-8 border-black relative overflow-hidden">
          <div className="relative z-10">
            <h2 className="text-5xl lg:text-7xl font-black mb-12">Ready to Join the <span className="text-blue-500">Village?</span></h2>
            <Link to="/admission-info" className="inline-flex items-center gap-4 px-12 py-6 bg-blue-600 text-white rounded-[2rem] font-black text-2xl border-4 border-white shadow-[8px_8px_0_0_#2563eb] bouncy-btn">
              Apply Today <ArrowRight size={28} />
            </Link>
          </div>
          {/* Decorative Doodles */}
          <div className="absolute top-10 left-10 opacity-20"><Star size={100} className="fill-white" /></div>
          <div className="absolute bottom-10 right-10 opacity-20 rotate-12"><Users size={120} /></div>
        </div>
      </section>
    </div>
  );
};

export default AboutPage;
