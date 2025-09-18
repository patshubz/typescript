// Advanced 3D Pathfinding System for Drone Navigation
export interface Point3D {
  x: number;
  y: number;
  z: number;
  cost?: number;
  heuristic?: number;
  parent?: Point3D;
}

export enum CellType {
  FREE = 0,
  OBSTACLE = -1,
  RISK_LOW = 1.5,
  RISK_MEDIUM = 2.0,
  RISK_HIGH = 3.0
}

export interface Grid3D {
  width: number;
  height: number;
  depth: number;
  cells: CellType[][][];
}

export interface PathResult {
  path: Point3D[];
  totalCost: number;
  nodesExplored: number;
  success: boolean;
  errorMessage?: string;
}

class PriorityQueue<T> {
  private items: { element: T; priority: number }[] = [];

  enqueue(element: T, priority: number): void {
    this.items.push({ element, priority });
    this.items.sort((a, b) => a.priority - b.priority);
  }

  dequeue(): T | undefined {
    return this.items.shift()?.element;
  }

  isEmpty(): boolean {
    return this.items.length === 0;
  }
}

export class Pathfinder3D {
  private grid: Grid3D;

  constructor(grid: Grid3D) {
    this.grid = grid;
  }

  calculateHeuristic(a: Point3D, b: Point3D): number {
    const dx = Math.abs(a.x - b.x);
    const dy = Math.abs(a.y - b.y);
    const dz = Math.abs(a.z - b.z);
    return Math.sqrt(dx * dx + dy * dy + dz * dz);
  }

  getNeighbors(point: Point3D): Point3D[] {
    const neighbors: Point3D[] = [];
    
    for (let dx = -1; dx <= 1; dx++) {
      for (let dy = -1; dy <= 1; dy++) {
        for (let dz = -1; dz <= 1; dz++) {
          if (dx === 0 && dy === 0 && dz === 0) continue;
          
          const newX = point.x + dx;
          const newY = point.y + dy;
          const newZ = point.z + dz;
          
          if (this.isValidCell(newX, newY, newZ)) {
            neighbors.push({ x: newX, y: newY, z: newZ });
          }
        }
      }
    }
    
    return neighbors;
  }

  private isValidCell(x: number, y: number, z: number): boolean {
    return (
      x >= 0 && x < this.grid.width &&
      y >= 0 && y < this.grid.height &&
      z >= 0 && z < this.grid.depth &&
      this.grid.cells[x][y][z] !== CellType.OBSTACLE
    );
  }

  private calculateMovementCost(from: Point3D, to: Point3D): number {
    const dx = Math.abs(to.x - from.x);
    const dy = Math.abs(to.y - from.y);
    const dz = Math.abs(to.z - from.z);
    
    let baseCost = 1.0;
    if (dx + dy + dz === 2) baseCost = 1.414;
    if (dx + dy + dz === 3) baseCost = 1.732;
    
    const cellCost = this.grid.cells[to.x][to.y][to.z];
    return baseCost * Math.max(cellCost, 0.1);
  }

  findPath(start: Point3D, end: Point3D): PathResult {
    if (!this.isValidCell(start.x, start.y, start.z)) {
      return {
        path: [],
        totalCost: 0,
        nodesExplored: 0,
        success: false,
        errorMessage: "Invalid start position"
      };
    }

    if (!this.isValidCell(end.x, end.y, end.z)) {
      return {
        path: [],
        totalCost: 0,
        nodesExplored: 0,
        success: false,
        errorMessage: "Invalid end position"
      };
    }

    const openSet = new PriorityQueue<Point3D>();
    const closedSet = new Set<string>();
    const costs = new Map<string, number>();
    let nodesExplored = 0;

    start.cost = 0;
    start.heuristic = this.calculateHeuristic(start, end);
    openSet.enqueue(start, start.heuristic);
    costs.set(this.pointToKey(start), 0);

    while (!openSet.isEmpty()) {
      const current = openSet.dequeue()!;
      const currentKey = this.pointToKey(current);
      nodesExplored++;

      if (current.x === end.x && current.y === end.y && current.z === end.z) {
        return {
          path: this.reconstructPath(current),
          totalCost: current.cost!,
          nodesExplored,
          success: true
        };
      }

      closedSet.add(currentKey);

      const neighbors = this.getNeighbors(current);
      for (const neighbor of neighbors) {
        const neighborKey = this.pointToKey(neighbor);
        
        if (closedSet.has(neighborKey)) continue;

        const tentativeCost = current.cost! + this.calculateMovementCost(current, neighbor);
        const existingCost = costs.get(neighborKey);

        if (existingCost === undefined || tentativeCost < existingCost) {
          neighbor.cost = tentativeCost;
          neighbor.heuristic = this.calculateHeuristic(neighbor, end);
          neighbor.parent = current;
          
          costs.set(neighborKey, tentativeCost);
          openSet.enqueue(neighbor, tentativeCost + neighbor.heuristic);
        }
      }
    }

    return {
      path: [],
      totalCost: 0,
      nodesExplored,
      success: false,
      errorMessage: "No path found"
    };
  }

  private pointToKey(point: Point3D): string {
    return `${point.x},${point.y},${point.z}`;
  }

  private reconstructPath(endNode: Point3D): Point3D[] {
    const path: Point3D[] = [];
    let current: Point3D | undefined = endNode;

    while (current) {
      path.unshift({ x: current.x, y: current.y, z: current.z });
      current = current.parent;
    }

    return path;
  }
}

export function createGrid(width: number, height: number, depth: number): Grid3D {
  const cells: CellType[][][] = [];
  
  for (let x = 0; x < width; x++) {
    cells[x] = [];
    for (let y = 0; y < height; y++) {
      cells[x][y] = [];
      for (let z = 0; z < depth; z++) {
        cells[x][y][z] = CellType.FREE;
      }
    }
  }
  
  return { width, height, depth, cells };
}

export function findPath(start: Point3D, end: Point3D, grid: Grid3D): PathResult {
  const pathfinder = new Pathfinder3D(grid);
  return pathfinder.findPath(start, end);
}
