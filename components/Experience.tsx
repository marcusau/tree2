import React from 'react';
import { Canvas } from '@react-three/fiber';
import { TreeSystem } from './TreeSystem';
import { EnvironmentSetup } from './EnvironmentSetup';
import { PostProcessing } from './PostProcessing';
import { TreeMorphState } from '../types';

interface ExperienceProps {
  treeState: TreeMorphState;
}

export const Experience: React.FC<ExperienceProps> = ({ treeState }) => {
  return (
    <Canvas
      shadows
      dpr={[1, 2]} // Handle high pixel density screens
      camera={{ position: [0, 0, 25], fov: 45 }}
      gl={{ antialias: false, toneMappingExposure: 1.5 }} // Disable default AA for PostProcessing to work better
    >
      <color attach="background" args={['#050505']} />
      
      <EnvironmentSetup />
      
      <group position={[0, -2, 0]}>
        <TreeSystem treeState={treeState} />
      </group>

      <PostProcessing />
    </Canvas>
  );
};