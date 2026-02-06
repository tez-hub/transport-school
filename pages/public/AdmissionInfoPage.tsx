
import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, CreditCard, Award, ArrowRight, Star, Heart, FileText, Zap } from 'lucide-react';

const AdmissionInfoPage: React.FC = () => {
  return (
    <div className="bg-white min-h-screen selection:bg-blue-100 selection:text-blue-700 pb-24">
      <nav className="fixed top-4 left-4 right-4 z-[100] bg-white border-4 border-black rounded-[2rem] px-8 h-20 flex items-center justify-between shadow-[8px_8px_0_0_#000000]">
        <Link to="/" className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center font-black text-white text-2xl border-2 border-black rotate-6">E</div>
          <span className="text-xl font-black tracking-tight hidden sm:inline">Join <span className="text-blue-600">Adventure</span></span>
        </Link>
        <Link to="/" className="text-sm font-black text-gray-500 hover:text-blue-600 transition-colors uppercase tracking-widest flex items-center gap-2">
           <ArrowLeft size={18} /> Back Home
        </Link>
      </nav>

      <section className="pt-48 pb-24 px-6 text-center">
        <h1 className="text-7xl lg:text-9xl font-black tracking-tighter mb-8 leading-none">The Golden <br/><span className="text-blue-600">Ticket!</span></h1>
        <p className="text-2xl text-gray-500 font-medium max-w-2xl mx-auto leading-relaxed">
          Joining our school is the first step in a lifelong quest for knowledge. Here is how to start.
        </p>
      </section>

      {/* Steps Section */}
      <section className="px-6 py-24 bg-gray-50 border-y-8 border-black">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-24">
            <h2 className="text-5xl font-black mb-4">How to Join</h2>
            <p className="text-xl text-gray-400 font-black uppercase tracking-widest mt-4">Simple as 1, 2, 3... and 4!</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
            {[
              { step: "01", title: "Apply Online", desc: "Fill out the simple digital magic form.", icon: <FileText /> },
              { step: "02", title: "Visit Us", desc: "Come tour our magical classrooms.", icon: <Zap /> },
              { step: "03", title: "Play Date", desc: "Let's see how your explorer likes the vibe.", icon: <Heart /> },
              { step: "04", title: "Enroll!", desc: "Get your official explorer ID and t-shirt.", icon: <Star /> },
            ].map((s, i) => (
              <div key={i} className="relative group p-10 bg-white border-4 border-black rounded-[3rem] shadow-[12px_12px_0_0_#2563eb] bouncy-btn">
                <div className="absolute -top-6 -left-6 w-16 h-16 bg-black text-white rounded-2xl flex items-center justify-center font-black text-2xl rotate-6 group-hover:rotate-0 transition-transform">
                  {s.step}
                </div>
                <div className="text-blue-600 mb-8">{s.icon}</div>
                <h3 className="text-2xl font-black mb-4">{s.title}</h3>
                <p className="text-sm font-medium text-gray-500">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Scholarships Section */}
      <section className="py-40 px-6">
        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-center gap-24">
           <div className="lg:w-1/2 space-y-12">
              <h2 className="text-6xl font-black">The Golden Key <span className="text-blue-600 underline decoration-black decoration-8">Scholarships.</span></h2>
              <p className="text-xl text-gray-500 font-medium leading-relaxed">
                We believe that amazing talent deserves a place to shine, regardless of background. We offer 20 fully-funded seats every semester.
              </p>
              <div className="grid grid-cols-1 gap-6">
                 {[
                   { title: "Art Wizardry Award", desc: "For students with exceptional creative sparks." },
                   { title: "Science Hero Grant", desc: "For the future inventors and bio-warriors." },
                 ].map((item, idx) => (
                   <div key={idx} className="flex gap-6 p-8 bg-blue-50 border-4 border-black rounded-[2.5rem] shadow-[8px_8px_0_0_#000]">
                      <div className="w-12 h-12 bg-white rounded-2xl border-2 border-black flex items-center justify-center text-yellow-500"><Award /></div>
                      <div>
                        <h4 className="font-black text-xl mb-1">{item.title}</h4>
                        <p className="text-sm font-medium text-gray-600">{item.desc}</p>
                      </div>
                   </div>
                 ))}
              </div>
           </div>
           <div className="lg:w-1/2">
              <div className="p-16 bg-yellow-400 border-8 border-black rounded-[4rem] shadow-[20px_20px_0_0_#000] text-center rotate-2">
                 <Star size={80} className="mx-auto mb-10 fill-white text-white drop-shadow-lg" />
                 <h3 className="text-4xl font-black mb-8">Ready to Unlock <br/>Your Potential?</h3>
                 <Link to="/admission" className="w-full py-6 bg-black text-white rounded-[2.5rem] font-black text-xl hover:bg-white hover:text-black transition-all border-4 border-black flex items-center justify-center gap-4 bouncy-btn">
                   Apply for a Grant <ArrowRight />
                 </Link>
              </div>
           </div>
        </div>
      </section>
    </div>
  );
};

export default AdmissionInfoPage;
