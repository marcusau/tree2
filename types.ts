export enum TreeMorphState {
  SCATTERED = 'SCATTERED',
  TREE_SHAPE = 'TREE_SHAPE'
}

export interface ParticleData {
  // Position in the tree formation (Cone)
  treePos: [number, number, number];
  // Position in the scattered formation (Sphere/Random)
  scatterPos: [number, number, number];
  // Base rotation
  rotation: [number, number, number];
  // Random scale for variation
  scale: number;
}

export interface TreeSystemProps {
  treeState: TreeMorphState;
}