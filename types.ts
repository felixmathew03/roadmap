export interface Topic {
  id: string;
  title: string;
  category?: 'frontend' | 'backend' | 'devops' | 'python' | 'general' | 'db';
  children?: Topic[];
}

export interface Course {
  id: string;
  title: string;
  description: string;
  icon: 'python' | 'react' | 'code';
  data: Topic[];
}

export interface RoadmapContextType {
  roadmapData: Topic[];
  searchTerm: string;
  setSearchTerm: (term: string) => void;
  is3DMode: boolean;
  toggle3DMode: () => void;
  expandedNodes: Set<string>;
  toggleNode: (id: string) => void;
  expandAll: () => void;
  collapseAll: () => void;
  focusNode: (id: string) => void;
  activeNodeId: string | null;
  goHome: () => void;
  noMatch: boolean;
}