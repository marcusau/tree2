import React from 'react';
import { EffectComposer, Bloom, Vignette, Noise } from '@react-three/postprocessing';
import { BlendFunction } from 'postprocessing';

export const PostProcessing: React.FC = () => {
  return (
    <EffectComposer disableNormalPass>
      {/* Luxurious Glow */}
      <Bloom 
        luminanceThreshold={0.8} 
        mipmapBlur 
        intensity={1.5} 
        radius={0.6} 
      />
      {/* Cinematic Edge Darkening */}
      <Vignette 
        offset={0.3} 
        darkness={0.6} 
        eskil={false} 
      />
      {/* Subtle Film Grain for realism */}
      <Noise 
        premultiply 
        blendFunction={BlendFunction.OVERLAY} 
        opacity={0.05} 
      />
    </EffectComposer>
  );
};