
import React from 'react';
import { Clock, MapPin, Users, BookOpen } from 'lucide-react';

const CLASSES = [
  { id: 1, name: "Advanced Calculus", teacher: "Dr. Robert Carter", time: "08:30 AM - 10:00 AM", room: "302-A", capacity: 30, enrolled: 28 },
  { id: 2, name: "Modern World History", teacher: "Mr. David Lee", time: "10:15 AM - 11:45 AM", room: "105-B", capacity: 40, enrolled: 38 },
  { id: 3, name: "Quantum Physics Lab", teacher: "Prof. Helen Clark", time: "01:00 PM - 02:30 PM", room: "Lab-2", capacity: 20, enrolled: 15 },
  { id: 4, name: "Creative Writing", teacher: "Ms. Sofia Garcia", time: "02:45 PM - 04:15 PM", room: "Auditorium", capacity: 50, enrolled: 45 },
];

const Classes: React.FC = () => {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Academic Schedule</h2>
          <p className="text-gray-500">Active classes and classroom utilization for the current semester.</p>
        </div>
        <div className="flex gap-2">
          <button className="bg-white border border-gray-200 px-4 py-2 rounded-lg font-medium hover:bg-gray-50 transition-colors">
            Room Booking
          </button>
          <button className="bg-blue-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-700 transition-colors">
            Create Class
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {CLASSES.map((cls) => (
          <div key={cls.id} className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
                <BookOpen size={24} />
              </div>
              <div>
                <h3 className="text-lg font-bold text-gray-900">{cls.name}</h3>
                <p className="text-sm text-gray-500 font-medium">{cls.teacher}</p>
              </div>
            </div>

            <div className="flex flex-wrap gap-4 md:gap-8">
              <div className="flex items-center gap-2 text-gray-600">
                <Clock size={18} className="text-blue-600" />
                <span className="text-sm font-semibold">{cls.time}</span>
              </div>
              <div className="flex items-center gap-2 text-gray-600">
                <MapPin size={18} className="text-blue-600" />
                <span className="text-sm font-semibold">Room {cls.room}</span>
              </div>
              <div className="flex items-center gap-2 text-gray-600">
                <Users size={18} className="text-blue-600" />
                <div className="flex flex-col">
                  <span className="text-sm font-bold">{cls.enrolled} / {cls.capacity}</span>
                  <div className="w-24 h-1 bg-gray-100 rounded-full mt-1">
                    <div 
                      className="h-full bg-blue-600 rounded-full"
                      style={{ width: `${(cls.enrolled / cls.capacity) * 100}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            </div>

            <button className="px-4 py-2 bg-black text-white rounded-lg text-sm font-bold hover:bg-gray-800 transition-colors">
              View Details
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Classes;
