import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { TreeMorphState, ParticleData, TreeSystemProps } from '../types';
import { CONFIG, COLORS } from '../constants';

// Helper to generate random point in sphere
const randomPointInSphere = (radius: number): [number, number, number] => {
  const u = Math.random();
  const v = Math.random();
  const theta = 2 * Math.PI * u;
  const phi = Math.acos(2 * v - 1);
  const r = Math.cbrt(Math.random()) * radius;
  const sinPhi = Math.sin(phi);
  return [
    r * sinPhi * Math.cos(theta),
    r * sinPhi * Math.sin(theta),
    r * Math.cos(phi)
  ];
};

type ParticleVariant = 'LEAF' | 'GOLD' | 'SILVER' | 'RUBY';

interface InstancedParticlesProps {
  count: number;
  variant: ParticleVariant;
  treeState: TreeMorphState;
  angleOffset?: number; // To prevent different layers from overlapping perfectly
}

const InstancedParticles: React.FC<InstancedParticlesProps> = ({ count, variant, treeState, angleOffset = 0 }) => {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  
  // Ref to track current interpolation progress (0 = Scattered, 1 = Tree)
  const progressRef = useRef(0);

  // Pre-calculate positions
  const particles = useMemo(() => {
    const data: ParticleData[] = [];
    for (let i = 0; i < count; i++) {
      // 1. Calculate Tree Position (Cone Shape)
      // Using Golden Ratio for nice spiral distribution
      const y = (i / count) * CONFIG.TREE_HEIGHT; // Height from 0 to MAX
      const progressY = i / count;
      
      // Radius shrinks as we go up. Leaves are thicker, ornaments sit slightly further out.
      const radiusModifier = variant === 'LEAF' ? 0.5 : 0.8; 
      const baseRadius = CONFIG.TREE_RADIUS * (1 - progressY);
      const r = baseRadius + (Math.random() * radiusModifier); 
      
      const theta = i * 2.39996 + angleOffset; // Golden angle + offset
      
      const treePos: [number, number, number] = [
        Math.cos(theta) * r,
        y - (CONFIG.TREE_HEIGHT / 2), // Center vertically
        Math.sin(theta) * r
      ];

      // 2. Calculate Scatter Position
      const scatterPos = randomPointInSphere(CONFIG.SCATTER_RADIUS);

      // Scale variation based on type
      let baseScale = 1.0;
      if (variant === 'LEAF') baseScale = 0.5 + Math.random() * 0.5;
      else if (variant === 'GOLD') baseScale = 0.7 + Math.random() * 0.5;
      else if (variant === 'SILVER') baseScale = 0.6 + Math.random() * 0.4;
      else if (variant === 'RUBY') baseScale = 0.8 + Math.random() * 0.4;

      data.push({
        treePos,
        scatterPos,
        rotation: [Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI],
        scale: baseScale,
      });
    }
    return data;
  }, [count, variant, angleOffset]);

  useFrame((state, delta) => {
    if (!meshRef.current) return;

    // Determine target progress
    const target = treeState === TreeMorphState.TREE_SHAPE ? 1 : 0;
    
    // Smoothly interpolate current progress towards target
    const step = delta * CONFIG.ANIMATION_SPEED;
    if (Math.abs(progressRef.current - target) > 0.001) {
        progressRef.current = THREE.MathUtils.lerp(progressRef.current, target, step);
    }

    const t = progressRef.current;
    // Ease the transition for position
    const easeT = t * t * (3 - 2 * t); // Smoothstep

    particles.forEach((particle, i) => {
      const { treePos, scatterPos, rotation, scale } = particle;

      // Interpolate Position
      dummy.position.set(
        THREE.MathUtils.lerp(scatterPos[0], treePos[0], easeT),
        THREE.MathUtils.lerp(scatterPos[1], treePos[1], easeT),
        THREE.MathUtils.lerp(scatterPos[2], treePos[2], easeT)
      );

      // Rotate logic
      if (t < 0.5) {
         // Add floating effect when scattered
         dummy.rotation.set(
             rotation[0] + state.clock.getElapsedTime() * 0.1,
             rotation[1] + state.clock.getElapsedTime() * 0.1,
             rotation[2]
         );
      } else {
         // Stabilize rotation in tree form
         dummy.rotation.set(rotation[0], rotation[1], rotation[2]);
         
         // Special logic for leaves to look somewhat orderly-ish
         if (variant === 'LEAF') {
             dummy.lookAt(0, dummy.position.y, 0); // Look at center spine
         } else {
             // Ornaments spin slowly for sparkle
             dummy.rotation.y += state.clock.getElapsedTime() * 0.2;
         }
      }

      dummy.scale.setScalar(scale);
      dummy.updateMatrix();
      meshRef.current!.setMatrixAt(i, dummy.matrix);
    });

    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  // Render Logic based on Variant
  const renderGeometry = () => {
    switch(variant) {
      case 'LEAF': return <coneGeometry args={[0.3, 1.2, 4]} />;
      case 'GOLD': return <sphereGeometry args={[0.35, 16, 16]} />;
      case 'SILVER': return <octahedronGeometry args={[0.35, 0]} />; // Diamond/Crystal shape
      case 'RUBY': return <dodecahedronGeometry args={[0.3, 0]} />; // Gem shape
    }
  };

  const renderMaterial = () => {
    switch(variant) {
      case 'LEAF':
        return <meshStandardMaterial 
          color={COLORS.EMERALD}
          roughness={0.3}
          metalness={0.6}
          emissive={COLORS.DEEP_GREEN}
          emissiveIntensity={0.2}
        />;
      case 'GOLD':
        return <meshStandardMaterial 
          color={COLORS.GOLD}
          roughness={0.1}
          metalness={1.0}
          emissive={COLORS.GOLD}
          emissiveIntensity={0.3}
        />;
      case 'SILVER':
        return <meshStandardMaterial 
          color={COLORS.SILVER}
          roughness={0.05}
          metalness={1.0}
          emissive="#FFFFFF"
          emissiveIntensity={0.4}
        />;
      case 'RUBY':
        return <meshStandardMaterial 
          color={COLORS.RUBY}
          roughness={0.1}
          metalness={0.8}
          emissive={COLORS.RUBY}
          emissiveIntensity={0.5}
        />;
    }
  };

  return (
    <instancedMesh
      ref={meshRef}
      args={[undefined, undefined, count]}
      castShadow
      receiveShadow
    >
      {renderGeometry()}
      {renderMaterial()}
    </instancedMesh>
  );
};

// --- New Tree Topper Component ---
const TreeTopper: React.FC<{ treeState: TreeMorphState }> = ({ treeState }) => {
  const groupRef = useRef<THREE.Group>(null);
  
  useFrame((state, delta) => {
    if (!groupRef.current) return;

    const isTree = treeState === TreeMorphState.TREE_SHAPE;
    
    // Target Position: Top of the tree (height/2) vs High in sky
    const targetY = isTree ? (CONFIG.TREE_HEIGHT / 2) + 0.5 : 20; 
    
    // Smooth Lerp for position
    groupRef.current.position.y = THREE.MathUtils.lerp(
      groupRef.current.position.y,
      targetY,
      delta * 1.5
    );

    // Rotation Animation
    // Spin faster when scattered, slow and majestic when formed
    const rotationSpeed = isTree ? 0.5 : 2.0;
    groupRef.current.rotation.y += delta * rotationSpeed;
    groupRef.current.rotation.z = Math.sin(state.clock.elapsedTime * 0.5) * 0.15; // Gentle wobble
  });

  return (
    <group ref={groupRef} position={[0, 20, 0]}>
      {/* Dynamic Light Source from the Star */}
      <pointLight color={COLORS.GOLD} intensity={10} distance={15} decay={2} />

      {/* Core Crystal */}
      <mesh castShadow>
        <octahedronGeometry args={[1.2, 0]} />
        <meshStandardMaterial 
          color={COLORS.GOLD} 
          emissive={COLORS.GOLD}
          emissiveIntensity={2.0} // High intensity for Bloom
          toneMapped={false} // Allow color to exceed 1.0 for glow
          roughness={0.0}
          metalness={1.0}
        />
      </mesh>

      {/* Floating Halo Ring */}
      <mesh rotation={[Math.PI / 2.2, 0, 0]}>
        <torusGeometry args={[1.8, 0.05, 16, 100]} />
        <meshStandardMaterial 
          color={COLORS.CHAMPAGNE} 
          emissive={COLORS.CHAMPAGNE}
          emissiveIntensity={1.0}
          roughness={0}
          metalness={1}
        />
      </mesh>
    </group>
  );
};

export const TreeSystem: React.FC<TreeSystemProps> = ({ treeState }) => {
  return (
    <group>
        {/* The Greenery - Main Body */}
        <InstancedParticles 
            count={CONFIG.PARTICLE_COUNT} 
            variant="LEAF" 
            treeState={treeState} 
            angleOffset={0}
        />
        
        {/* Gold Ornaments */}
        <InstancedParticles 
            count={CONFIG.GOLD_COUNT} 
            variant="GOLD" 
            treeState={treeState}
            angleOffset={1.5}
        />

        {/* Silver Crystals */}
        <InstancedParticles 
            count={CONFIG.SILVER_COUNT} 
            variant="SILVER" 
            treeState={treeState}
            angleOffset={3.0}
        />

        {/* Ruby Gems */}
        <InstancedParticles 
            count={CONFIG.RUBY_COUNT} 
            variant="RUBY" 
            treeState={treeState}
            angleOffset={4.5}
        />

        {/* The Crowning Star */}
        <TreeTopper treeState={treeState} />
    </group>
  );
};