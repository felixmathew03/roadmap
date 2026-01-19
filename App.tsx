import React, { useState, useEffect, useCallback } from 'react';
import { motion, useScroll, useTransform, useSpring } from 'framer-motion';
import { courses } from './data';
import RoadmapNode from './components/RoadmapNode';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import Home from './components/Home';
import { Topic, Course } from './types';
import { RoadmapContext } from './context';

// Helper to find all IDs in data
const getAllIds = (nodes: Topic[]): string[] => {
  let ids: string[] = [];
  nodes.forEach(node => {
    ids.push(node.id);
    if (node.children) ids = [...ids, ...getAllIds(node.children)];
  });
  return ids;
};

// Helper to find path to a searched node (populates Set)
const findPathToNode = (nodes: Topic[], term: string, path: Set<string> = new Set()): boolean => {
  let found = false;
  for (const node of nodes) {
    const selfMatch = node.title.toLowerCase().includes(term.toLowerCase());
    let childFound = false;
    
    if (node.children) {
      childFound = findPathToNode(node.children, term, path);
    }
    
    if (selfMatch || childFound) {
      path.add(node.id);
      found = true;
    }
  }
  return found;
};

// Helper to find the FIRST matching node ID for scrolling
const findFirstMatchId = (nodes: Topic[], term: string): string | null => {
  for (const node of nodes) {
    if (node.title.toLowerCase().includes(term.toLowerCase())) {
      return node.id;
    }
    if (node.children) {
      const childMatch = findFirstMatchId(node.children, term);
      if (childMatch) return childMatch;
    }
  }
  return null;
};

// Helper to find specific path array for focusing
const findPath = (nodes: Topic[], targetId: string, path: string[] = []): string[] | null => {
  for (const node of nodes) {
    if (node.id === targetId) return [...path, node.id];
    if (node.children) {
      const result = findPath(node.children, targetId, [...path, node.id]);
      if (result) return result;
    }
  }
  return null;
};

export default function App() {
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [is3DMode, setIs3DMode] = useState(false);
  const [expandedNodes, setExpandedNodes] = useState<Set<string>>(new Set());
  
  // Default sidebar to false to avoid mobile flash, set true on mount if desktop
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [activeNodeId, setActiveNodeId] = useState<string | null>(null);
  const [noMatch, setNoMatch] = useState(false);

  useEffect(() => {
    const handleResize = () => {
       if (window.innerWidth >= 768) {
         setIsSidebarOpen(true);
       } else {
         setIsSidebarOpen(false);
       }
    };
    
    // Set initial state
    handleResize();

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Parallax / Scroll Logic
  const { scrollY } = useScroll();
  const yBackground = useTransform(scrollY, [0, 1000], [0, 300]);
  const rotateX = useSpring(useTransform(scrollY, [0, 500], [20, 0]), { stiffness: 100, damping: 30 });
  const scale = useTransform(scrollY, [0, 300], [0.95, 1]);

  // Handle Course Selection
  const handleSelectCourse = (course: Course) => {
     setSelectedCourse(course);
     // Expand first node by default when entering a course
     if (course.data.length > 0) {
       setExpandedNodes(new Set([course.data[0].id]));
     }
     window.scrollTo(0,0);
     setSearchTerm('');
     setNoMatch(false);
     setActiveNodeId(null);
     // Ensure sidebar is open on desktop when entering
     if (window.innerWidth >= 768) {
       setIsSidebarOpen(true);
     }
  };

  const goHome = () => {
    setSelectedCourse(null);
    setSearchTerm('');
    setActiveNodeId(null);
    setNoMatch(false);
  };

  // Handle Search with Debounce and Scroll
  useEffect(() => {
    const handler = setTimeout(() => {
      if (selectedCourse && searchTerm.length > 1) {
        const newExpanded = new Set<string>();
        // 1. Find all matching paths to expand nodes
        const found = findPathToNode(selectedCourse.data, searchTerm, newExpanded);
        
        if (found) {
          setNoMatch(false);
          setExpandedNodes(newExpanded);
          
          // 2. Find the FIRST match to scroll to
          const firstId = findFirstMatchId(selectedCourse.data, searchTerm);
          if (firstId) {
             setActiveNodeId(firstId);
             // Delay scrolling slightly to allow nodes to expand/render
             setTimeout(() => {
               const el = document.getElementById(firstId);
               if (el) {
                 el.scrollIntoView({ behavior: 'smooth', block: 'center' });
               }
             }, 300);
          }
        } else {
          setNoMatch(true);
          // Optional: Don't clear expanded nodes so context isn't lost completely, 
          // or clear them? Let's keep them as is or just do nothing.
        }
      } else {
        setNoMatch(false);
      }
    }, 500); // 500ms debounce

    return () => clearTimeout(handler);
  }, [searchTerm, selectedCourse]);

  const toggleNode = useCallback((id: string) => {
    setExpandedNodes(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }, []);

  const expandAll = useCallback(() => {
    if (selectedCourse) {
      setExpandedNodes(new Set(getAllIds(selectedCourse.data)));
    }
  }, [selectedCourse]);

  const collapseAll = useCallback(() => {
    setExpandedNodes(new Set());
  }, []);

  const focusNode = useCallback((id: string) => {
    if (!selectedCourse) return;
    const path = findPath(selectedCourse.data, id);
    if (path) {
      setExpandedNodes(prev => {
        const next = new Set(prev);
        path.forEach(p => next.add(p));
        return next;
      });
      
      setActiveNodeId(id);

      setTimeout(() => {
        const element = document.getElementById(id);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }, 150);
    }
  }, [selectedCourse]);

  const toggle3DMode = () => setIs3DMode(!is3DMode);

  // Pass dynamically loaded data to context
  const currentData = selectedCourse ? selectedCourse.data : [];

  return (
    <RoadmapContext.Provider value={{
      roadmapData: currentData,
      searchTerm,
      setSearchTerm,
      is3DMode,
      toggle3DMode,
      expandedNodes,
      toggleNode,
      expandAll,
      collapseAll,
      focusNode,
      activeNodeId,
      goHome,
      noMatch
    }}>
      <div className="min-h-screen text-slate-200 selection:bg-primary/30 selection:text-white font-sans">
        
        {/* Dynamic Background */}
        <div className="fixed inset-0 z-[-1] overflow-hidden pointer-events-none">
           <div className="absolute inset-0 bg-gradient-to-b from-slate-950 via-[#020617] to-slate-950" />
           
           <motion.div 
             style={{ 
               rotateX: is3DMode ? 60 : 0, 
               scale: 2,
               opacity: 0.3,
               y: yBackground
             }}
             className="absolute inset-0 transition-transform duration-1000 ease-in-out origin-top"
           >
              <div className="w-full h-[200%] bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]" />
           </motion.div>

           {/* Orange Primary Orb */}
           <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-[128px] animate-pulse-slow" />
           {/* Blue Secondary Orb */}
           <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-secondary/10 rounded-full blur-[128px] animate-pulse-slow delay-1000" />
        </div>

        {!selectedCourse ? (
           // COURSE SELECTION VIEW
           <Home courses={courses} onSelectCourse={handleSelectCourse} />
        ) : (
          // ROADMAP VIEW
          <>
            <Header 
              toggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)} 
              isSidebarOpen={isSidebarOpen}
            />
            <Sidebar isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />

            <main className={`pt-24 pb-20 px-4 transition-all duration-300 ${isSidebarOpen ? 'md:ml-72' : 'ml-0'}`}>
              <div className="max-w-4xl mx-auto perspective-1000">
                <motion.div
                  style={is3DMode ? { 
                    rotateX: rotateX,
                    scale: scale,
                    transformStyle: 'preserve-3d'
                  } : {}}
                  className="relative flex flex-col items-center transition-all duration-500 ease-out pb-32"
                >
                  {/* Start Point */}
                  <div className="flex flex-col items-center mb-0 opacity-80">
                    <div className="px-4 py-1 rounded-full bg-slate-800/50 border border-slate-700 text-xs text-slate-400 font-mono tracking-widest uppercase mb-2">Start</div>
                    <div className="w-px h-8 bg-gradient-to-b from-transparent to-slate-800"></div>
                  </div>

                  {currentData.map((topic, index) => (
                    <RoadmapNode 
                      key={topic.id} 
                      topic={topic} 
                      isLast={index === currentData.length - 1}
                    />
                  ))}

                  {/* End Point */}
                  <div className="flex flex-col items-center mt-0 opacity-80">
                    <div className="w-px h-8 bg-gradient-to-b from-slate-800 to-transparent"></div>
                    <div className="px-4 py-1 rounded-full bg-slate-800/50 border border-slate-700 text-xs text-slate-400 font-mono tracking-widest uppercase mt-2">Goal Reached</div>
                  </div>
                  
                </motion.div>
              </div>
            </main>
          </>
        )}
      </div>
    </RoadmapContext.Provider>
  );
}