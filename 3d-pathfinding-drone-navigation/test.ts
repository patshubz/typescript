import { 
  Pathfinder3D, 
  createGrid, 
  findPath,
  Point3D, 
  Grid3D, 
  CellType 
} from './validation';

describe('3D Pathfinding System Tests', () => {
  let grid: Grid3D;
  let pathfinder: Pathfinder3D;

  beforeEach(() => {
    grid = createGrid(10, 10, 10);
    pathfinder = new Pathfinder3D(grid);
  });

  test('should create a valid 3D grid', () => {
    expect(grid.width).toBe(10);
    expect(grid.height).toBe(10);
    expect(grid.depth).toBe(10);
    expect(grid.cells[0][0][0]).toBe(CellType.FREE);
  });

  test('should calculate correct Euclidean heuristic', () => {
    const start: Point3D = { x: 0, y: 0, z: 0 };
    const end: Point3D = { x: 3, y: 4, z: 0 };
    
    const heuristic = pathfinder.calculateHeuristic(start, end);
    expect(heuristic).toBeCloseTo(5.0, 1);
  });

  test('should find path in simple 3D grid', () => {
    const start: Point3D = { x: 0, y: 0, z: 0 };
    const end: Point3D = { x: 2, y: 2, z: 2 };
    
    const result = findPath(start, end, grid);
    
    expect(result.success).toBe(true);
    expect(result.path.length).toBeGreaterThan(0);
    
    // Fixed: Compare coordinates only
    expect(result.path[0]).toMatchObject({ x: start.x, y: start.y, z: start.z });
    expect(result.path[result.path.length - 1]).toMatchObject({ x: end.x, y: end.y, z: end.z });
  });

  test('should handle obstacles correctly', () => {
    grid.cells[1][1][1] = CellType.OBSTACLE;
    
    const start: Point3D = { x: 0, y: 0, z: 0 };
    const end: Point3D = { x: 2, y: 2, z: 2 };
    
    const result = findPath(start, end, grid);
    
    expect(result.success).toBe(true);
    const hasObstacle = result.path.some(p => 
      p.x === 1 && p.y === 1 && p.z === 1
    );
    expect(hasObstacle).toBe(false);
  });

  test('should handle impossible paths', () => {
    for (let x = 0; x < 10; x++) {
      for (let y = 0; y < 10; y++) {
        grid.cells[x][y][5] = CellType.OBSTACLE;
      }
    }
    
    const start: Point3D = { x: 0, y: 0, z: 0 };
    const end: Point3D = { x: 9, y: 9, z: 9 };
    
    const result = findPath(start, end, grid);
    
    expect(result.success).toBe(false);
    expect(result.errorMessage).toBe("No path found");
  });

  test('should get correct neighbors in 3D space', () => {
    const center: Point3D = { x: 5, y: 5, z: 5 };
    const neighbors = pathfinder.getNeighbors(center);
    
    expect(neighbors.length).toBe(26);
    
    const hasTopNeighbor = neighbors.some(n => 
      n.x === 5 && n.y === 5 && n.z === 6
    );
    expect(hasTopNeighbor).toBe(true);
  });

  test('should handle edge cases for neighbors', () => {
    const corner: Point3D = { x: 0, y: 0, z: 0 };
    const neighbors = pathfinder.getNeighbors(corner);
    
    expect(neighbors.length).toBe(7);
    
    neighbors.forEach(neighbor => {
      expect(neighbor.x).toBeGreaterThanOrEqual(0);
      expect(neighbor.y).toBeGreaterThanOrEqual(0);
      expect(neighbor.z).toBeGreaterThanOrEqual(0);
    });
  });

  test('should handle invalid start position', () => {
    const invalidStart: Point3D = { x: -1, y: 0, z: 0 };
    const end: Point3D = { x: 5, y: 5, z: 5 };
    
    const result = findPath(invalidStart, end, grid);
    
    expect(result.success).toBe(false);
    expect(result.errorMessage).toBe("Invalid start position");
  });

  test('should handle invalid end position', () => {
    const start: Point3D = { x: 0, y: 0, z: 0 };
    const invalidEnd: Point3D = { x: 15, y: 15, z: 15 };
    
    const result = findPath(start, invalidEnd, grid);
    
    expect(result.success).toBe(false);
    expect(result.errorMessage).toBe("Invalid end position");
  });

  test('should consider risk zones in pathfinding', () => {
    grid.cells[1][1][1] = CellType.RISK_HIGH;
    
    const start: Point3D = { x: 0, y: 0, z: 0 };
    const end: Point3D = { x: 2, y: 2, z: 2 };
    
    const result = findPath(start, end, grid);
    
    expect(result.success).toBe(true);
    expect(result.totalCost).toBeGreaterThan(0);
  });

  test('should provide path statistics', () => {
    const start: Point3D = { x: 0, y: 0, z: 0 };
    const end: Point3D = { x: 5, y: 5, z: 5 };
    
    const result = findPath(start, end, grid);
    
    expect(result.nodesExplored).toBeGreaterThan(0);
    expect(result.totalCost).toBeGreaterThan(0);
  });

  test('should handle same start and end position', () => {
    const position: Point3D = { x: 5, y: 5, z: 5 };
    
    const result = findPath(position, position, grid);
    
    expect(result.success).toBe(true);
    expect(result.path.length).toBe(1);
    expect(result.totalCost).toBe(0);
  });

  test('should handle large grid performance', () => {
    const largeGrid = createGrid(50, 50, 50);
    const start: Point3D = { x: 0, y: 0, z: 0 };
    const end: Point3D = { x: 49, y: 49, z: 49 };
    
    const startTime = performance.now();
    const result = findPath(start, end, largeGrid);
    const endTime = performance.now();
    
    expect(result.success).toBe(true);
    expect(endTime - startTime).toBeLessThan(5000); // 5 seconds max
  });
});
