import React from 'react';
import { Environment, Sparkles, Stars, OrbitControls } from '@react-three/drei';
import { COLORS } from '../constants';

export const EnvironmentSetup: React.FC = () => {
  return (
    <>
      {/* Interaction Controls */}
      <OrbitControls 
        enablePan={false}
        minPolarAngle={Math.PI / 4}
        maxPolarAngle={Math.PI / 1.5}
        minDistance={8}
        maxDistance={40}
        autoRotate={true}
        autoRotateSpeed={0.5}
      />

      {/* Lighting */}
      <ambientLight intensity={0.2} color={COLORS.EMERALD} />
      
      {/* Main warm light for the gold glint */}
      <spotLight 
        position={[10, 20, 10]} 
        angle={0.3} 
        penumbra={1} 
        intensity={200} 
        color={COLORS.CHAMPAGNE} 
        castShadow 
      />
      
      {/* Fill light from opposite side */}
      <pointLight position={[-10, 5, -10]} intensity={50} color="#00ff88" />

      {/* HDRI Environment for realistic metallic reflections */}
      <Environment preset="city" blur={0.8} background={false} />

      {/* Atmospheric Particles */}
      <Sparkles 
        count={200} 
        scale={20} 
        size={4} 
        speed={0.4} 
        opacity={0.5} 
        color={COLORS.GOLD} 
      />
      <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
    </>
  );
};