import React from 'react';
import { motion } from 'framer-motion';
import { Code, Server, Database, ArrowRight, Layers } from 'lucide-react';
import { Course } from '../types';

interface HomeProps {
  courses: Course[];
  onSelectCourse: (course: Course) => void;
}

const Home: React.FC<HomeProps> = ({ courses, onSelectCourse }) => {
  return (
    <div className="min-h-screen pt-24 pb-20 px-6 max-w-7xl mx-auto flex flex-col items-center">
      
      {/* Hero Section */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="text-center mb-16 max-w-3xl"
      >
        <div className="inline-block mb-4 px-3 py-1 rounded-full bg-slate-800/50 border border-slate-700 text-primary text-xs font-mono tracking-widest uppercase">
          Interactive Learning Pathways
        </div>
        <h1 className="text-4xl md:text-6xl font-bold text-white mb-6 tracking-tight leading-tight">
          Master Your <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary">Tech Stack</span>
        </h1>
        <p className="text-slate-400 text-lg leading-relaxed">
          Select a roadmap to begin your journey. Explore structured syllabuses, track your progress, and visualize concepts in 3D.
        </p>
      </motion.div>

      {/* Course Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 w-full">
        {courses.map((course, index) => {
          const isDisabled = course.data.length === 0;
          return (
            <motion.div
              key={course.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 + 0.3 }}
              whileHover={!isDisabled ? { y: -5, scale: 1.02 } : {}}
              onClick={() => !isDisabled && onSelectCourse(course)}
              className={`
                relative group rounded-2xl border p-6 flex flex-col h-full overflow-hidden transition-all duration-300
                ${isDisabled ? 'cursor-not-allowed opacity-60 border-slate-800 bg-slate-900/20' : 'cursor-pointer border-slate-800 bg-slate-900/50 hover:bg-slate-800/80 hover:border-primary/30 hover:shadow-[0_0_30px_rgba(249,115,22,0.1)]'}
              `}
            >
              {/* Card Glow */}
              {!isDisabled && (
                 <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
              )}

              <div className="flex items-center justify-between mb-6">
                <div className={`p-3 rounded-xl ${isDisabled ? 'bg-slate-800 text-slate-500' : 'bg-slate-800 text-primary group-hover:bg-primary group-hover:text-white transition-colors duration-300'}`}>
                  {course.icon === 'python' ? <Server size={24} /> : 
                   course.icon === 'react' ? <Code size={24} /> : <Database size={24} />}
                </div>
                {!isDisabled && <ArrowRight className="text-slate-600 group-hover:text-primary transition-colors" size={20} />}
              </div>

              <h3 className="text-xl font-bold text-white mb-2">{course.title}</h3>
              <p className="text-slate-400 text-sm flex-1">{course.description}</p>
              
              <div className="mt-6 pt-6 border-t border-slate-800 flex items-center justify-between">
                 <span className="text-xs font-mono text-slate-500 uppercase tracking-wider">
                   {isDisabled ? 'Coming Soon' : `${course.data.length} Main Modules`}
                 </span>
                 <Layers size={16} className="text-slate-600" />
              </div>
            </motion.div>
          );
        })}
      </div>

    </div>
  );
};

export default Home;
