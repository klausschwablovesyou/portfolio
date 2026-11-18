import { BufferGeometry, Float32BufferAttribute } from 'three';

/**
 * The grid the land is drawn with. One vertex buffer: x = position across (-1..1), z = row
 * (0..1); the vertex shader puts every vertex on its ground point.
 */
export class LandGridGeometry extends BufferGeometry {
  public constructor(cols: number, rows: number) {
    super();
    const grid = new Float32Array(cols * rows * 3);
    for (let j = 0; j < rows; j++) {
      for (let i = 0; i < cols; i++) {
        const o = (j * cols + i) * 3;
        grid[o] = (i / (cols - 1)) * 2 - 1;
        grid[o + 1] = 0;
        grid[o + 2] = j / (rows - 1);
      }
    }
    const index: number[] = [];
    for (let j = 0; j < rows - 1; j++) {
      for (let i = 0; i < cols - 1; i++) {
        const a = j * cols + i;
        const b = a + cols;
        index.push(a, b, a + 1, a + 1, b, b + 1);
      }
    }
    this.setAttribute('position', new Float32BufferAttribute(grid, 3));
    this.setIndex(index);
  }
}
