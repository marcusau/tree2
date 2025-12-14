import React, { useState } from 'react';
import { Experience } from './components/Experience';
import { TreeMorphState } from './types';
import { COLORS } from './constants';

const App: React.FC = () => {
  const [treeState, setTreeState] = useState<TreeMorphState>(TreeMorphState.SCATTERED);

  const toggleState = () => {
    setTreeState((prev) => 
      prev === TreeMorphState.SCATTERED 
        ? TreeMorphState.TREE_SHAPE 
        : TreeMorphState.SCATTERED
    );
  };

  const isTree = treeState === TreeMorphState.TREE_SHAPE;

  return (
    <div className="relative w-full h-screen bg-black overflow-hidden select-none">
      
      {/* 3D Canvas Layer */}
      <div className="absolute inset-0 z-0">
        <Experience treeState={treeState} />
      </div>

      {/* UI Overlay Layer */}
      <div className="absolute inset-0 z-10 pointer-events-none flex flex-col justify-between p-8 md:p-12">
        
        {/* Header */}
        <header className="flex flex-col items-center md:items-start text-center md:text-left space-y-2 pointer-events-auto">
          <h2 className="text-amber-200/60 tracking-[0.3em] text-xs font-serif uppercase">
            Arix Signature Collection
          </h2>
          <h1 className="text-4xl md:text-6xl text-transparent bg-clip-text bg-gradient-to-br from-yellow-100 via-amber-300 to-amber-600 font-[Cinzel] font-bold drop-shadow-[0_2px_10px_rgba(255,215,0,0.3)]">
            Xmas
          </h1>
        </header>

        {/* Footer Controls */}
        <footer className="w-full flex flex-col items-center pb-8 space-y-6 pointer-events-auto">
          
          <div className="text-center space-y-2">
            <p className="text-emerald-100/50 text-sm font-[Playfair_Display] italic tracking-wider">
              {isTree ? "The Grand Reveal" : "The Magic of Expectation"}
            </p>
          </div>

          <button
            onClick={toggleState}
            className="group relative px-10 py-4 bg-transparent transition-all duration-500 ease-out"
          >
            {/* Button Border / Glow Effect */}
            <div className={`absolute inset-0 border border-amber-400/30 group-hover:border-amber-400/80 transition-colors duration-500 ${isTree ? 'rotate-180' : 'rotate-0'}`}></div>
            <div className="absolute inset-0 bg-amber-900/10 group-hover:bg-amber-500/10 transition-colors duration-500 backdrop-blur-[1px]"></div>
            
            {/* Corner Accents */}
            <div className="absolute top-0 left-0 w-2 h-2 border-t border-l border-amber-400"></div>
            <div className="absolute top-0 right-0 w-2 h-2 border-t border-r border-amber-400"></div>
            <div className="absolute bottom-0 left-0 w-2 h-2 border-b border-l border-amber-400"></div>
            <div className="absolute bottom-0 right-0 w-2 h-2 border-b border-r border-amber-400"></div>

            <span className="relative z-10 font-[Cinzel] text-amber-100 tracking-[0.2em] text-lg group-hover:text-white transition-colors">
              {isTree ? "SCATTER ESSENCE" : "ASSEMBLE FORM"}
            </span>
            
            {/* Inner Glow */}
            <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700 bg-[radial-gradient(circle_at_center,_rgba(255,215,0,0.15),_transparent_70%)]"></div>
          </button>

        </footer>
      </div>
    </div>
  );
};

export default App;