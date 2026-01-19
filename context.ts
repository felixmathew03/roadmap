import { createContext } from 'react';
import { RoadmapContextType } from './types';

export const RoadmapContext = createContext<RoadmapContextType>({
  roadmapData: [],
  searchTerm: '',
  setSearchTerm: () => {},
  is3DMode: false,
  toggle3DMode: () => {},
  expandedNodes: new Set(),
  toggleNode: () => {},
  expandAll: () => {},
  collapseAll: () => {},
  focusNode: () => {},
  activeNodeId: null,
  goHome: () => {},
  noMatch: false,
});