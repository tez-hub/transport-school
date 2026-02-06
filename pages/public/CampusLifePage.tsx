
import React from 'react';
import { Link } from 'react-router-dom';
// Added Sun to imports from lucide-react
import { ArrowLeft, Coffee, Music, Heart, Zap, Star, Users, Globe, MapPin, Smile, Sun } from 'lucide-react';

const CampusLifePage: React.FC = () => {
  return (
    <div className="bg-white min-h-screen selection:bg-blue-100 selection:text-blue-700 pb-24">
      <nav className="fixed top-4 left-4 right-4 z-[100] bg-white border-4 border-black rounded-[2rem] px-8 h-20 flex items-center justify-between shadow-[8px_8px_0_0_#000000]">
        <Link to="/" className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center font-black text-white text-2xl border-2 border-black rotate-6">E</div>
          <span className="text-xl font-black tracking-tight hidden sm:inline">Campus <span className="text-blue-600">Life</span></span>
        </Link>
        <Link to="/" className="text-sm font-black text-gray-500 hover:text-blue-600 transition-colors uppercase tracking-widest flex items-center gap-2">
           <ArrowLeft size={18} /> Back Home
        </Link>
      </nav>

      <section className="pt-48 pb-24 px-6 text-center">
        <h1 className="text-7xl lg:text-9xl font-black tracking-tighter mb-8 leading-none">Recess & <br/><span className="text-blue-600">Beyond!</span></h1>
        <p className="text-2xl text-gray-500 font-medium max-w-2xl mx-auto leading-relaxed">
          The best parts of the day happen between the lessons. Discover our clubs, sports, and secret hangouts.
        </p>
      </section>

      {/* Clubs Grid */}
      <section className="px-6 py-24 bg-blue-50 border-y-8 border-black">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-24">
            <h2 className="text-5xl font-black mb-4 underline decoration-blue-600 decoration-8 underline-offset-8">Join the Club!</h2>
            <p className="text-xl text-gray-400 font-black uppercase tracking-widest mt-8">Something for every curious mind</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12">
            {[
              { title: "Robotics Club", icon: <Zap />, desc: "Build your own friendly robot companion.", color: "bg-blue-600 text-white" },
              { title: "The Art Squad", icon: <Palette />, desc: "Painting the world in every possible color.", color: "bg-white text-black border-4 border-black" },
              { title: "Chess Wizards", icon: <Star />, desc: "Strategic battles of the mind and heart.", color: "bg-yellow-400 text-black border-4 border-black" },
              { title: "Green Team", icon: <Globe />, desc: "Protecting our planet, one seed at a time.", color: "bg-green-100 text-black border-4 border-black" },
              { title: "Choir Harmony", icon: <Music />, desc: "Find your voice and sing it loud!", color: "bg-red-100 text-black border-4 border-black" },
              { title: "Adventure Sports", icon: <Heart />, desc: "Running, climbing, and team building fun.", color: "bg-gray-900 text-white" },
            ].map((club, i) => (
              <div key={i} className={`p-12 rounded-[3.5rem] bouncy-btn shadow-[8px_8px_0_0_#000] ${club.color}`}>
                <div className="w-16 h-16 bg-white border-4 border-black rounded-3xl flex items-center justify-center mb-8 shadow-[4px_4px_0_0_#000] text-blue-600">
                  {club.icon}
                </div>
                <h3 className="text-3xl font-black mb-4">{club.title}</h3>
                <p className="text-lg font-medium opacity-80">{club.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Facilities Section */}
      <section className="py-40 px-6">
        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-center gap-24">
          <div className="lg:w-1/2">
             <div className="relative">
                <div className="aspect-[4/3] bg-gray-100 border-8 border-black rounded-[4rem] overflow-hidden shadow-[20px_20px_0_0_#2563eb] rotate-3">
                   <img src="https://images.unsplash.com/photo-1541829070764-84a7d30dee7a?w=1000&fit=crop" className="w-full h-full object-cover grayscale mix-blend-multiply opacity-60" alt="Playground" />
                </div>
                <div className="absolute -top-10 -left-10 bg-white p-6 border-4 border-black rounded-3xl shadow-[8px_8px_0_0_#000] -rotate-12">
                   <p className="font-black text-2xl">Magic Map!</p>
                </div>
             </div>
          </div>
          <div className="lg:w-1/2 space-y-12">
            <h2 className="text-6xl font-black mb-8">Our <span className="text-blue-600 underline decoration-black decoration-8">Wonderland.</span></h2>
            {[
              { title: "The Reading Nook", icon: <MapPin />, desc: "A cozy library filled with 10,000 secret stories." },
              { title: "The Victory Field", icon: <Star />, desc: "Where legends are born on the soccer turf." },
              { title: "The Solar Garden", icon: <Sun />, desc: "A peaceful green space powered by the sun." },
            ].map((loc, i) => (
              <div key={i} className="flex gap-6 items-start group">
                <div className="w-14 h-14 bg-blue-100 rounded-2xl flex items-center justify-center border-2 border-black group-hover:bg-blue-600 group-hover:text-white transition-all shadow-[4px_4px_0_0_#000]">
                  {loc.icon}
                </div>
                <div>
                  <h4 className="text-2xl font-black mb-2">{loc.title}</h4>
                  <p className="text-lg text-gray-500 font-medium">{loc.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

const Palette: React.FC = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".5" fill="currentColor"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.9 0 1.6-.7 1.6-1.6 0-.4-.2-.8-.5-1.1-.3-.3-.5-.7-.5-1.1 0-.9.7-1.6 1.6-1.6H17c2.8 0 5-2.2 5-5 0-5.2-4.5-9.6-10-9.6z"/></svg>
);

export default CampusLifePage;
