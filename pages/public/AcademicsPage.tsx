
import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, ArrowLeft, Palette, Microscope, Music, Cpu, Star, Heart, Sun, ArrowRight } from 'lucide-react';

const AcademicsPage: React.FC = () => {
  return (
    <div className="bg-white min-h-screen selection:bg-blue-100 selection:text-blue-700 pb-24">
      <nav className="fixed top-4 left-4 right-4 z-[100] bg-white border-4 border-black rounded-[2rem] px-8 h-20 flex items-center justify-between shadow-[8px_8px_0_0_#000000]">
        <Link to="/" className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center font-black text-white text-2xl border-2 border-black rotate-6">E</div>
          <span className="text-xl font-black tracking-tight hidden sm:inline">Academic <span className="text-blue-600">Magic</span></span>
        </Link>
        <Link to="/" className="text-sm font-black text-gray-500 hover:text-blue-600 transition-colors uppercase tracking-widest flex items-center gap-2">
           <ArrowLeft size={18} /> Back Home
        </Link>
      </nav>

      <section className="pt-48 pb-24 px-6 text-center">
        <h1 className="text-7xl lg:text-9xl font-black tracking-tighter mb-8 leading-none">Curriculum <br/><span className="text-blue-600">Quest!</span></h1>
        <p className="text-2xl text-gray-500 font-medium max-w-2xl mx-auto leading-relaxed">
          From A to Z, and 1 to 100, we make sure every lesson is an unforgettable journey.
        </p>
      </section>

      {/* Learning Stages */}
      <section className="px-6 py-24">
        <div className="max-w-7xl mx-auto space-y-24">
          {[
            { 
              title: "Little Sprouts", 
              age: "Ages 3-5", 
              desc: "Focus on play-based social-emotional growth and fine motor magic.", 
              color: "bg-green-100", 
              icon: <Sun />,
              items: ["Sensory Play", "Story Circles", "Art Discovery"]
            },
            { 
              title: "Brave Explorers", 
              age: "Ages 6-11", 
              desc: "Diving deep into literacy, math mysteries, and global adventures.", 
              color: "bg-blue-100", 
              icon: <Heart />,
              items: ["Creative Writing", "Nature Science", "Public Speaking"]
            },
            { 
              title: "Future Leaders", 
              age: "Ages 12-16", 
              desc: "Building real-world skills through projects, robotics, and design thinking.", 
              color: "bg-yellow-100", 
              icon: <Star />,
              items: ["Robotics & Code", "Philosophy", "Active Sports"]
            },
          ].map((stage, i) => (
            <div key={i} className="flex flex-col lg:flex-row items-center gap-16">
              <div className={`lg:w-1/2 p-16 rounded-[4rem] border-8 border-black shadow-[20px_20px_0_0_#000] ${stage.color} relative overflow-hidden group`}>
                <div className="w-24 h-24 bg-white border-4 border-black rounded-full flex items-center justify-center mb-8 shadow-[4px_4px_0_0_#000] text-blue-600">
                  {stage.icon}
                </div>
                <h3 className="text-5xl font-black mb-4">{stage.title}</h3>
                <p className="text-sm font-black text-blue-600 uppercase tracking-widest mb-10">{stage.age}</p>
                <p className="text-2xl font-medium mb-12 leading-relaxed opacity-80">{stage.desc}</p>
                <ul className="grid grid-cols-2 gap-4">
                  {stage.items.map((item, idx) => (
                    <li key={idx} className="flex items-center gap-3 font-black text-sm uppercase">
                      <div className="w-3 h-3 bg-black rounded-full"></div> {item}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="lg:w-1/2">
                <div className="aspect-square bg-gray-200 border-4 border-black rounded-[4rem] shadow-[12px_12px_0_0_#000] overflow-hidden rotate-2">
                  <img src={`https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=800&fit=crop&q=80&idx=${i}`} className="w-full h-full object-cover grayscale mix-blend-multiply opacity-70" alt={stage.title} />
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Specialty Labs */}
      <section className="bg-black text-white py-40 px-6 border-y-8 border-black">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col lg:flex-row justify-between items-end mb-24 gap-8">
            <h2 className="text-6xl font-black lg:w-1/2 leading-none">The Specialty <br/> <span className="text-blue-400 italic">Adventure Labs</span></h2>
            <p className="text-xl text-gray-400 font-medium lg:w-1/3">Spaces designed for total immersion and creative explosion.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
            {[
              { title: "Art Studio", icon: <Palette />, desc: "From charcoal to digital canvas." },
              { title: "Bio Lab", icon: <Microscope />, desc: "Microscopic worlds and garden science." },
              { title: "Music Hub", icon: <Music />, desc: "The space where harmony meets rhythm." },
              { title: "Tech Nest", icon: <Cpu />, desc: "The home of robotics and future code." },
            ].map((lab, i) => (
              <div key={i} className="p-10 border-4 border-gray-800 rounded-[3rem] hover:border-blue-600 transition-all group cursor-pointer bg-gray-900 shadow-[8px_8px_0_0_#2563eb]">
                <div className="text-blue-400 mb-8 group-hover:scale-125 transition-transform duration-500">{lab.icon}</div>
                <h3 className="text-2xl font-black mb-4">{lab.title}</h3>
                <p className="text-sm font-medium text-gray-400">{lab.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default AcademicsPage;
