
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Users,
  Award,
  Globe,
  Star,
  Mail,
  Phone,
  MapPin,
  CheckCircle2,
  Play,
  Heart,
  Palette,
  Music,
  Smile,
  Zap,
  Coffee,
  Sun,
  Camera,
  Calendar,
  ChevronDown,
  ChevronUp,
  Quote
} from 'lucide-react';

const FAQItem: React.FC<{ question: string; answer: string }> = ({ question, answer }) => {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <div className="mb-6">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`w-full text-left p-8 rounded-[2rem] border-4 border-black transition-all flex items-center justify-between ${isOpen ? 'bg-blue-600 text-white shadow-[8px_8px_0_0_#000]' : 'bg-white text-black hover:bg-gray-50'}`}
      >
        <span className="text-xl font-black">{question}</span>
        {isOpen ? <ChevronUp size={24} /> : <ChevronDown size={24} />}
      </button>
      {isOpen && (
        <div className="p-8 bg-blue-50 border-x-4 border-b-4 border-black rounded-b-[2rem] -mt-4 animate-in slide-in-from-top-2">
          <p className="text-lg font-medium text-gray-700 leading-relaxed">{answer}</p>
        </div>
      )}
    </div>
  );
};

const LandingPage: React.FC<{ isAuthenticated?: boolean }> = ({ isAuthenticated }) => {
  return (
    <div className="bg-white text-gray-900 overflow-x-hidden selection:bg-blue-100 selection:text-blue-700">
      {/* Playful Navigation */}
      <nav className="fixed top-4 left-4 right-4 z-[100] bg-white border-4 border-black rounded-[2rem] px-8 h-20 flex items-center justify-between shadow-[8px_8px_0_0_#000000]">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center font-black text-white text-3xl border-2 border-black rotate-3 shadow-[3px_3px_0_0_#000]">E</div>
          <span className="text-2xl font-black tracking-tight hidden sm:inline">EduControl <span className="text-blue-600">Adventure</span></span>
        </div>

        <div className="hidden lg:flex items-center gap-10">
          <Link to="/about" className="text-sm font-black text-gray-600 hover:text-blue-600 transition-colors uppercase tracking-widest">About</Link>
          <Link to="/academics" className="text-sm font-black text-gray-600 hover:text-blue-600 transition-colors uppercase tracking-widest">Academics</Link>
          <Link to="/campus-life" className="text-sm font-black text-gray-600 hover:text-blue-600 transition-colors uppercase tracking-widest">Campus Life</Link>
          <Link to="/contact" className="text-sm font-black text-gray-600 hover:text-blue-600 transition-colors uppercase tracking-widest">Contact</Link>
        </div>

        {isAuthenticated ? (
          <Link to="/portal" className="px-6 py-3 bg-blue-600 text-white rounded-full text-sm font-black hover:bg-black transition-all bouncy-btn border-2 border-black uppercase tracking-widest">
            Go to Portal
          </Link>
        ) : (
          <Link to="/login" className="px-6 py-3 bg-black text-white rounded-full text-sm font-black hover:bg-blue-600 transition-all bouncy-btn border-2 border-black uppercase tracking-widest">
            Portal Login
          </Link>
        )}
      </nav>

      {/* Hero Section */}
      <section className="relative pt-48 pb-24 px-6 lg:pt-60 lg:pb-40">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <div className="relative z-10">
            <h1 className="text-7xl lg:text-9xl font-black text-gray-900 leading-[0.8] tracking-tighter mb-10">
              Learning is a <br />
              <span className="text-blue-600 italic underline decoration-black decoration-8">Superpower!</span>
            </h1>
            <p className="text-2xl text-gray-500 font-medium max-w-lg mb-12 leading-relaxed">
              We help little explorers find their big dreams. Every day is a new adventure at EduControl Academy.
            </p>
            <div className="flex flex-col sm:flex-row gap-6">
              <Link to="/admission-info" className="px-12 py-6 bg-blue-600 text-white rounded-[2rem] font-black text-xl flex items-center justify-center gap-4 hover:bg-black transition-all border-4 border-black shadow-[8px_8px_0_0_#000000] bouncy-btn">
                Join The Fun <ArrowRight size={24} />
              </Link>
              <button className="px-12 py-6 bg-white border-4 border-black text-black rounded-[2rem] font-black text-xl flex items-center justify-center gap-4 hover:bg-gray-50 transition-all shadow-[8px_8px_0_0_#000000] bouncy-btn">
                Take a Tour <Play size={24} className="fill-blue-600 text-blue-600" />
              </button>
            </div>
          </div>

          <div className="relative">
            <div className="aspect-[6/5] bg-blue-600 rounded-[4rem] relative overflow-hidden border-8 border-black shadow-[20px_20px_0_0_#000000] rotate-2 animate-float">
              <img
                src="https://images.pexels.com/photos/5896512/pexels-photo-5896512.jpeg"
                className="w-full h-full object-cover grayscale mix-blend-multiply opacity-60"
                alt="Happy kid learning"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-blue-900/40 to-transparent"></div>
              <div className="absolute top-12 left-12">
                <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center border-4 border-black shadow-[4px_4px_0_0_#000000] -rotate-12">
                  <Heart className="text-red-500 fill-red-500" size={32} />
                </div>
              </div>
            </div>
            {/* Playful Stickers */}
            <div className="absolute -bottom-10 -right-10 bg-yellow-400 p-8 rounded-[3rem] border-4 border-black shadow-[8px_8px_0_0_#000000] rotate-6 max-w-[220px]">
              <p className="font-black text-xl text-black leading-tight">#1 Place for Happy Hearts!</p>
            </div>
          </div>
        </div>
      </section>

      {/* Our Magic Philosophy (NEW) */}
      <section id="about" className="py-24 px-6 bg-gray-50 border-y-8 border-black">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col lg:flex-row items-center gap-20">
            <div className="lg:w-1/2">
              <h2 className="text-6xl font-black mb-8 leading-tight">Our Secret <span className="text-blue-600">Ingredient?</span> Kindness.</h2>
              <p className="text-xl text-gray-500 font-medium mb-10 leading-relaxed">
                We believe that children learn best when they feel safe, loved, and heard. Our holistic curriculum blends academic rigor with social-emotional magic.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {[
                  { title: "Big Hearts", icon: <Heart className="text-red-500" />, desc: "Focus on empathy and community building." },
                  { title: "Bright Minds", icon: <Zap className="text-yellow-500" />, desc: "Creative problem solving at every age." },
                  { title: "Nature Play", icon: <Sun className="text-orange-500" />, desc: "Daily outdoor exploration and green fun." },
                  { title: "Safe Space", icon: <Smile className="text-blue-500" />, desc: "A home away from home for every explorer." },
                ].map((item, i) => (
                  <div key={i} className="flex gap-4 p-4 bg-white border-2 border-black rounded-2xl shadow-[4px_4px_0_0_#000]">
                    <div className="shrink-0">{item.icon}</div>
                    <div>
                      <p className="font-black text-sm">{item.title}</p>
                      <p className="text-xs text-gray-500 font-bold">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="lg:w-1/2 relative">
              <div className="grid grid-cols-2 gap-4">
                <div className="aspect-square bg-blue-100 rounded-[3rem] border-4 border-black p-4 rotate-3">
                  <img src="https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&q=80&w=400" className="w-full h-full object-cover rounded-[2.5rem]" alt="Classroom" />
                </div>
                <div className="aspect-square bg-yellow-100 rounded-[3rem] border-4 border-black p-4 -rotate-2 translate-y-8">
                  <img src="https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&q=80&w=400" className="w-full h-full object-cover rounded-[2.5rem]" alt="Learning" />
                </div>
              </div>
              {/* Floating Icon */}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-24 h-24 bg-white border-4 border-black rounded-full flex items-center justify-center shadow-xl rotate-12">
                <BookOpen size={40} className="text-blue-600" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Learning Paths */}
      <section id="academics" className="py-40 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-3xl mx-auto mb-24">
            <h2 className="text-6xl lg:text-7xl font-black text-gray-900 mb-8 tracking-tight">Our Magic Classrooms</h2>
            <p className="text-2xl text-gray-500 font-medium">We make learning feel like recess. Discovery starts here!</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            {[
              {
                title: "Discovery Years",
                desc: "We play, we paint, we sing! For our tiniest explorers aged 3-6.",
                icon: <Palette size={40} />,
                color: "bg-blue-100 text-blue-700 border-blue-300"
              },
              {
                title: "Adventure Years",
                desc: "Reading stories and solving puzzles for brave hearts aged 7-12.",
                icon: <BookOpen size={40} />,
                color: "bg-white text-black border-black"
              },
              {
                title: "Future Heroes",
                desc: "Getting ready for the big world with science and art for teens.",
                icon: <Music size={40} />,
                color: "bg-black text-white border-black"
              },
            ].map((program, i) => (
              <div key={i} className={`p-12 rounded-[3.5rem] border-4 ${program.color} shadow-[12px_12px_0_0_#000000] transition-transform hover:-translate-y-4 group cursor-pointer bouncy-btn`}>
                <div className={`w-20 h-20 rounded-3xl bg-white border-4 border-black flex items-center justify-center mb-10 shadow-[4px_4px_0_0_#000000] group-hover:rotate-12 transition-transform`}>
                  <div className="text-blue-600">{program.icon}</div>
                </div>
                <h3 className="text-3xl font-black mb-6">{program.title}</h3>
                <p className="text-lg font-medium leading-relaxed mb-10 opacity-80">{program.desc}</p>
                <div className="flex items-center gap-3 text-sm font-black uppercase tracking-widest">
                  Let's Go! <ArrowRight size={20} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* The Gallery of Dreams (NEW) */}
      <section id="gallery" className="py-24 px-6 overflow-hidden bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="flex justify-between items-end mb-16">
            <div className="max-w-xl">
              <h2 className="text-5xl font-black mb-4 flex items-center gap-4">
                <Camera className="text-blue-600" /> The Gallery of Dreams
              </h2>
              <p className="text-xl text-gray-500 font-bold uppercase tracking-widest">A peek inside our magic world</p>
            </div>
            <button className="hidden md:flex px-8 py-4 bg-black text-white rounded-full font-black border-2 border-black hover:bg-blue-600 transition-all bouncy-btn uppercase text-xs tracking-widest">View All Photos</button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="md:col-span-2 aspect-video bg-gray-200 border-4 border-black rounded-[3rem] shadow-[10px_10px_0_0_#000] overflow-hidden group">
              <img src="https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&q=80&w=800" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" alt="Students" />
            </div>
            <div className="aspect-square bg-blue-100 border-4 border-black rounded-[3rem] shadow-[10px_10px_0_0_#000] overflow-hidden group rotate-2">
              <img src="https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&q=80&w=600" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" alt="Art room" />
            </div>
            <div className="aspect-square bg-yellow-100 border-4 border-black rounded-[3rem] shadow-[10px_10px_0_0_#000] overflow-hidden group -rotate-3">
              <img src="https://images.unsplash.com/photo-1564410267841-915d8f4d71ea?auto=format&fit=crop&q=80&w=600" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" alt="Playground" />
            </div>
          </div>
        </div>
      </section>

      {/* Adventure Calendar (NEW) */}
      <section id="events" className="py-24 px-6 bg-blue-50 border-y-8 border-black">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-5xl font-black mb-4">Adventure Calendar</h2>
            <p className="text-lg text-blue-600 font-black uppercase tracking-widest">Don't miss the fun!</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              { date: "JUN 15", title: "Science Fair", color: "bg-blue-600", tag: "MAGIC SCIENCE" },
              { date: "JUN 22", title: "Pizza Friday", color: "bg-red-500", tag: "YUMMY DAY" },
              { date: "JUL 05", title: "Art Festival", color: "bg-yellow-500", tag: "COLORS!" },
              { date: "JUL 12", title: "Graduation", color: "bg-black", tag: "NEW HEROES" },
            ].map((event, i) => (
              <div key={i} className="bg-white p-8 rounded-[2.5rem] border-4 border-black shadow-[8px_8px_0_0_#000] bouncy-btn group">
                <div className={`w-16 h-16 ${event.color} rounded-2xl border-2 border-black flex items-center justify-center text-white font-black text-center mb-6 leading-none`}>
                  {event.date.split(' ')[0]}<br />{event.date.split(' ')[1]}
                </div>
                <p className="text-[10px] font-black uppercase tracking-widest text-blue-600 mb-2">{event.tag}</p>
                <h3 className="text-2xl font-black mb-4 group-hover:text-blue-600 transition-colors">{event.title}</h3>
                <div className="flex items-center gap-2 text-sm font-bold text-gray-400">
                  <Calendar size={14} /> Full Day Event
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials (NEW) */}
      <section className="py-32 px-6 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col lg:flex-row items-center gap-20">
            <div className="lg:w-1/3">
              <h2 className="text-5xl font-black mb-6">Voices of the Village</h2>
              <p className="text-xl text-gray-500 font-medium leading-relaxed">
                Parents and students share why they love our little world.
              </p>
            </div>
            <div className="lg:w-2/3 grid grid-cols-1 md:grid-cols-2 gap-8">
              {[
                { text: "My daughter wakes up every day excited for 'Magic Math'. The teachers here are true wizards!", author: "Sarah's Mom", role: "Parent since 2021" },
                { text: "I learned how to build a robot and plant a sunflower in the same week! It's the best.", author: "Leo, Age 8", role: "Explorer" },
              ].map((test, i) => (
                <div key={i} className="p-10 bg-white border-4 border-black rounded-[3rem] shadow-[8px_8px_0_0_#2563eb] relative">
                  <Quote className="absolute -top-4 -left-4 text-blue-600 fill-blue-600" size={40} />
                  <p className="text-xl font-medium mb-8 leading-relaxed italic">"{test.text}"</p>
                  <div>
                    <p className="font-black text-lg">{test.author}</p>
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">{test.role}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Common Curiosities (FAQ) (NEW) */}
      <section id="faq" className="py-24 px-6 bg-gray-50 border-t-8 border-black">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-5xl font-black mb-4">Common Curiosities</h2>
            <p className="text-lg text-gray-500 font-medium">Everything you need to know about our adventure.</p>
          </div>

          <FAQItem
            question="Is there a school uniform?"
            answer="Nope! We encourage self-expression. However, we do have a magic house t-shirt for our weekly inter-house adventure games!"
          />
          <FAQItem
            question="What is the lunch menu like?"
            answer="Our kitchen wizards prepare fresh, organic, and nut-free meals daily. We focus on 'Eat the Rainbow' with plenty of fruits and veggies!"
          />
          <FAQItem
            question="How do you handle safety?"
            answer="Safety is our #1 priority. We have a gated campus with 24/7 guardian presence, and all teachers are certified in 'First Aid Magic'."
          />
          <FAQItem
            question="Can I track my child's bus?"
            answer="Yes! Our Parent Portal includes a live GPS 'Bus Adventure Tracker' so you know exactly when your explorer is near."
          />
        </div>
      </section>

      {/* Footer */}
      <footer id="contact" className="bg-black text-white py-24 px-6 mx-6 mb-6 rounded-[4rem] border-8 border-black">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-16 mb-24">
            <div className="lg:col-span-1">
              <div className="flex items-center gap-4 mb-10">
                <div className="w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center font-black text-white text-2xl border-2 border-white">E</div>
                <span className="text-3xl font-black tracking-tighter">EduControl</span>
              </div>
              <p className="text-gray-400 text-lg font-medium leading-relaxed">
                Building a world of kindness, curiosity, and creativity.
              </p>
              <div className="flex gap-4 mt-8">
                <div className="w-10 h-10 bg-gray-900 border-2 border-gray-800 rounded-xl flex items-center justify-center hover:bg-blue-600 transition-all cursor-pointer"><Users size={20} /></div>
                <div className="w-10 h-10 bg-gray-900 border-2 border-gray-800 rounded-xl flex items-center justify-center hover:bg-blue-600 transition-all cursor-pointer"><Globe size={20} /></div>
              </div>
            </div>

            <div>
              <h4 className="font-black text-sm uppercase tracking-widest mb-10 text-blue-400 underline decoration-2 underline-offset-8">Reach Out</h4>
              <div className="space-y-6">
                <p className="text-lg font-bold hover:text-blue-400 transition-colors cursor-pointer flex items-center gap-4"><Mail size={20} /> hello@eduadventure.com</p>
                <p className="text-lg font-bold hover:text-blue-400 transition-colors cursor-pointer flex items-center gap-4"><Phone size={20} /> +1 (KIDS) FUN-123</p>
                <p className="text-lg font-bold hover:text-blue-400 transition-colors cursor-pointer flex items-center gap-4"><MapPin size={20} /> 123 Magic Way, Tech City</p>
              </div>
            </div>

            <div>
              <h4 className="font-black text-sm uppercase tracking-widest mb-10 text-blue-400 underline decoration-2 underline-offset-8">Quick Magic</h4>
              <div className="space-y-4">
                <p className="text-lg font-bold hover:text-blue-400 transition-colors cursor-pointer">School Fun Day</p>
                <p className="text-lg font-bold hover:text-blue-400 transition-colors cursor-pointer">Art Gallery</p>
                <p className="text-lg font-bold hover:text-blue-400 transition-colors cursor-pointer">Music Room</p>
                <p className="text-lg font-bold hover:text-blue-400 transition-colors cursor-pointer">Science Lab</p>
              </div>
            </div>

            <div>
              <h4 className="font-black text-sm uppercase tracking-widest mb-10 text-blue-400 underline decoration-2 underline-offset-8">Adventure Mail</h4>
              <div className="relative">
                <input type="email" placeholder="Parent's Email" className="w-full bg-gray-900 border-4 border-gray-800 p-6 rounded-[2rem] text-white focus:ring-4 focus:ring-blue-600 outline-none" />
                <button className="absolute right-4 top-4 p-3 bg-blue-600 text-white rounded-2xl hover:bg-white hover:text-black transition-all"><ArrowRight size={24} /></button>
              </div>
              <p className="text-xs text-gray-500 font-bold mt-4 uppercase tracking-widest">Weekly magic tips & news!</p>
            </div>
          </div>

          <div className="pt-12 border-t border-gray-800 flex flex-col md:flex-row items-center justify-between gap-8">
            <p className="text-xs font-black text-gray-500 uppercase tracking-widest">© 2026 Teznology Hub.</p>
            <div className="flex gap-10">
              <p className="text-xs font-black text-gray-500 uppercase tracking-widest hover:text-blue-400 cursor-pointer">Security</p>
              <p className="text-xs font-black text-gray-500 uppercase tracking-widest hover:text-blue-400 cursor-pointer">Privacy</p>
              <p className="text-xs font-black text-gray-500 uppercase tracking-widest hover:text-blue-400 cursor-pointer">Cookies</p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
