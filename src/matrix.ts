import { Vec2, Vec3, Vec4 } from "./vector.ts";

/**
 * A 2x2 matrix in **column-major** order, backed by Float32Array.
 *
 * Layout:
 * ```
 * [ m00, m10 ]   column 0
 * [ m01, m11 ]   column 1
 * ```
 *
 * Useful for 2D rotations, scaling, and shearing.
 */
export class Mat2 {
  /** @internal 内部存储，Float32Array 长度为 4，列主序 */
  private d: Float32Array;

  /**
   * @param m00 row 0 col 0  (default 1)
   * @param m01 row 0 col 1  (default 0)
   * @param m10 row 1 col 0  (default 0)
   * @param m11 row 1 col 1  (default 1)
   */
  constructor(
    m00 = 1, m01 = 0,
    m10 = 0, m11 = 1,
  ) {
    this.d = new Float32Array(4);
    this.d[0] = m00; this.d[2] = m01;
    this.d[1] = m10; this.d[3] = m11;
  }

  /**
   * Returns a copy of the underlying Float32Array in column-major order.
   * Suitable for direct upload to WebGPU uniform buffers.
   */
  get data(): Float32Array {
    return new Float32Array(this.d);
  }

  /** Creates a deep copy of this matrix. */
  clone(): Mat2 {
    const m = new Mat2();
    m.d.set(this.d);
    return m;
  }

  /** Component-wise addition. */
  add(m: Mat2): Mat2 {
    const r = new Mat2();
    for (let i = 0; i < 4; i++) r.d[i] = this.d[i] + m.d[i];
    return r;
  }

  /** Component-wise subtraction. */
  sub(m: Mat2): Mat2 {
    const r = new Mat2();
    for (let i = 0; i < 4; i++) r.d[i] = this.d[i] - m.d[i];
    return r;
  }

  /** Uniform scaling of all components. */
  scale(s: number): Mat2 {
    const r = new Mat2();
    for (let i = 0; i < 4; i++) r.d[i] = this.d[i] * s;
    return r;
  }

  /** Matrix-matrix multiplication: this * m */
  mul(m: Mat2): Mat2 {
    const a = this.d;
    const b = m.d;
    const r = new Mat2();
    for (let col = 0; col < 2; col++) {
      for (let row = 0; row < 2; row++) {
        let sum = 0;
        for (let k = 0; k < 2; k++) {
          sum += a[k * 2 + row] * b[col * 2 + k];
        }
        r.d[col * 2 + row] = sum;
      }
    }
    return r;
  }

  /** Transforms a Vec2 by this matrix (treats Vec2 as a column vector). */
  mulVec2(v: Vec2): Vec2 {
    const x = this.d[0] * v.x + this.d[2] * v.y;
    const y = this.d[1] * v.x + this.d[3] * v.y;
    return new Vec2(x, y);
  }

  /** Matrix determinant. */
  determinant(): number {
    return this.d[0] * this.d[3] - this.d[1] * this.d[2];
  }

  /**
   * Inverse matrix.
   * @throws if the matrix is singular (det ≈ 0)
   */
  inverse(): Mat2 {
    const det = this.determinant();
    if (Math.abs(det) < 1e-12) throw new Error("Matrix is not invertible");
    const invDet = 1 / det;
    const r = new Mat2();
    r.d[0] = this.d[3] * invDet;
    r.d[1] = -this.d[1] * invDet;
    r.d[2] = -this.d[2] * invDet;
    r.d[3] = this.d[0] * invDet;
    return r;
  }

  /** Transpose: swaps rows and columns. */
  transpose(): Mat2 {
    const r = new Mat2();
    r.d[0] = this.d[0];
    r.d[1] = this.d[2];
    r.d[2] = this.d[1];
    r.d[3] = this.d[3];
    return r;
  }

  /** Checks approximate equality with an optional epsilon. */
  equals(m: Mat2, eps = 1e-6): boolean {
    for (let i = 0; i < 4; i++) {
      if (Math.abs(this.d[i] - m.d[i]) >= eps) return false;
    }
    return true;
  }

  /** Returns a copy of internal data as Float32Array (column-major). */
  toArray(): Float32Array {
    return this.data;
  }

  /** Returns the matrix as a 2x2 JS array in row-major order (for display). */
  toJSArray(): number[][] {
    return [
      [this.d[0], this.d[2]],
      [this.d[1], this.d[3]],
    ];
  }

  /** Human-readable string representation. */
  toString(): string {
    return `Mat2(\n  ${this.d[0]}, ${this.d[2]}\n  ${this.d[1]}, ${this.d[3]}\n)`;
  }

  /** Identity matrix: I₂ */
  static identity(): Mat2 {
    return new Mat2();
  }

  /** Zero matrix. */
  static zero(): Mat2 {
    const m = new Mat2();
    m.d.fill(0);
    return m;
  }

  /**
   * Creates a Mat2 from a flat array of 4 elements in **column-major** order.
   * Elements: [col0row0, col0row1, col1row0, col1row1]
   */
  static fromArray(arr: Float32Array | number[]): Mat2 {
    const m = new Mat2();
    for (let i = 0; i < 4; i++) m.d[i] = arr[i];
    return m;
  }

  /** Creates a Mat2 from two column vectors. */
  static fromColumns(col0: Vec2, col1: Vec2): Mat2 {
    const m = new Mat2();
    m.d[0] = col0.x; m.d[2] = col1.x;
    m.d[1] = col0.y; m.d[3] = col1.y;
    return m;
  }

  /** 2D rotation matrix from an angle in radians. */
  static rotation(angle: number): Mat2 {
    const c = Math.cos(angle);
    const s = Math.sin(angle);
    return new Mat2(c, -s, s, c);
  }

  /** 2D scaling matrix. */
  static scale(sx: number, sy: number): Mat2 {
    return new Mat2(sx, 0, 0, sy);
  }
}

/**
 * A 3x3 matrix in **column-major** order, backed by Float32Array.
 * Useful for 3D rotations, 2D affine transforms, and normal transformations.
 */
export class Mat3 {
  /** @internal 内部存储，Float32Array 长度为 9，列主序 */
  private d: Float32Array;

  /**
   * @param m00 row 0 col 0  (default 1)
   * @param m01 row 0 col 1  (default 0)
   * @param m02 row 0 col 2  (default 0)
   * @param m10 row 1 col 0  (default 0)
   * @param m11 row 1 col 1  (default 1)
   * @param m12 row 1 col 2  (default 0)
   * @param m20 row 2 col 0  (default 0)
   * @param m21 row 2 col 1  (default 0)
   * @param m22 row 2 col 2  (default 1)
   */
  constructor(
    m00 = 1, m01 = 0, m02 = 0,
    m10 = 0, m11 = 1, m12 = 0,
    m20 = 0, m21 = 0, m22 = 1,
  ) {
    this.d = new Float32Array(9);
    this.d[0] = m00; this.d[3] = m01; this.d[6] = m02;
    this.d[1] = m10; this.d[4] = m11; this.d[7] = m12;
    this.d[2] = m20; this.d[5] = m21; this.d[8] = m22;
  }

  /**
   * Returns a copy of the underlying Float32Array in column-major order.
   * Suitable for direct upload to WebGPU uniform buffers.
   */
  get data(): Float32Array {
    return new Float32Array(this.d);
  }

  /** Creates a deep copy of this matrix. */
  clone(): Mat3 {
    const m = new Mat3();
    m.d.set(this.d);
    return m;
  }

  /** Component-wise addition. */
  add(m: Mat3): Mat3 {
    const r = new Mat3();
    for (let i = 0; i < 9; i++) r.d[i] = this.d[i] + m.d[i];
    return r;
  }

  /** Component-wise subtraction. */
  sub(m: Mat3): Mat3 {
    const r = new Mat3();
    for (let i = 0; i < 9; i++) r.d[i] = this.d[i] - m.d[i];
    return r;
  }

  /** Uniform scaling of all components. */
  scale(s: number): Mat3 {
    const r = new Mat3();
    for (let i = 0; i < 9; i++) r.d[i] = this.d[i] * s;
    return r;
  }

  /** Matrix-matrix multiplication: this * m */
  mul(m: Mat3): Mat3 {
    const a = this.d;
    const b = m.d;
    const r = new Mat3();
    for (let col = 0; col < 3; col++) {
      for (let row = 0; row < 3; row++) {
        let sum = 0;
        for (let k = 0; k < 3; k++) {
          sum += a[k * 3 + row] * b[col * 3 + k];
        }
        r.d[col * 3 + row] = sum;
      }
    }
    return r;
  }

  /** Transforms a Vec3 by this matrix (treats Vec3 as a column vector). */
  mulVec3(v: Vec3): Vec3 {
    const x = this.d[0] * v.x + this.d[3] * v.y + this.d[6] * v.z;
    const y = this.d[1] * v.x + this.d[4] * v.y + this.d[7] * v.z;
    const z = this.d[2] * v.x + this.d[5] * v.y + this.d[8] * v.z;
    return new Vec3(x, y, z);
  }

  /** Matrix determinant. */
  determinant(): number {
    const a = this.d;
    return a[0] * (a[4] * a[8] - a[5] * a[7]) -
      a[3] * (a[1] * a[8] - a[2] * a[7]) +
      a[6] * (a[1] * a[5] - a[2] * a[4]);
  }

  /**
   * Inverse matrix.
   * @throws if the matrix is singular (det ≈ 0)
   */
  inverse(): Mat3 {
    const det = this.determinant();
    if (Math.abs(det) < 1e-12) throw new Error("Matrix is not invertible");
    const invDet = 1 / det;
    const a = this.d;
    const r = new Mat3();
    r.d[0] = (a[4] * a[8] - a[5] * a[7]) * invDet;
    r.d[1] = (a[2] * a[7] - a[1] * a[8]) * invDet;
    r.d[2] = (a[1] * a[5] - a[2] * a[4]) * invDet;
    r.d[3] = (a[5] * a[6] - a[3] * a[8]) * invDet;
    r.d[4] = (a[0] * a[8] - a[2] * a[6]) * invDet;
    r.d[5] = (a[2] * a[3] - a[0] * a[5]) * invDet;
    r.d[6] = (a[3] * a[7] - a[4] * a[6]) * invDet;
    r.d[7] = (a[1] * a[6] - a[0] * a[7]) * invDet;
    r.d[8] = (a[0] * a[4] - a[1] * a[3]) * invDet;
    return r;
  }

  /** Transpose: swaps rows and columns. */
  transpose(): Mat3 {
    const a = this.d;
    const r = new Mat3();
    for (let col = 0; col < 3; col++) {
      for (let row = 0; row < 3; row++) {
        r.d[col * 3 + row] = a[row * 3 + col];
      }
    }
    return r;
  }

  /** Checks approximate equality with an optional epsilon. */
  equals(m: Mat3, eps = 1e-6): boolean {
    for (let i = 0; i < 9; i++) {
      if (Math.abs(this.d[i] - m.d[i]) >= eps) return false;
    }
    return true;
  }

  /** Returns a copy of internal data as Float32Array (column-major). */
  toArray(): Float32Array {
    return this.data;
  }

  /** Returns the matrix as a 3x3 JS array in row-major order (for display). */
  toJSArray(): number[][] {
    return [
      [this.d[0], this.d[3], this.d[6]],
      [this.d[1], this.d[4], this.d[7]],
      [this.d[2], this.d[5], this.d[8]],
    ];
  }

  /** Human-readable string representation. */
  toString(): string {
    return `Mat3(\n  ${this.d[0]}, ${this.d[3]}, ${this.d[6]}\n  ${this.d[1]}, ${this.d[4]}, ${this.d[7]}\n  ${this.d[2]}, ${this.d[5]}, ${this.d[8]}\n)`;
  }

  /** Identity matrix: I₃ */
  static identity(): Mat3 {
    return new Mat3();
  }

  /** Zero matrix. */
  static zero(): Mat3 {
    const m = new Mat3();
    m.d.fill(0);
    return m;
  }

  /**
   * Creates a Mat3 from a flat array of 9 elements in **column-major** order.
   */
  static fromArray(arr: Float32Array | number[]): Mat3 {
    const m = new Mat3();
    for (let i = 0; i < 9; i++) m.d[i] = arr[i];
    return m;
  }

  /** Creates a Mat3 from three column vectors. */
  static fromColumns(col0: Vec3, col1: Vec3, col2: Vec3): Mat3 {
    const m = new Mat3();
    m.d[0] = col0.x; m.d[3] = col1.x; m.d[6] = col2.x;
    m.d[1] = col0.y; m.d[4] = col1.y; m.d[7] = col2.y;
    m.d[2] = col0.z; m.d[5] = col1.z; m.d[8] = col2.z;
    return m;
  }

  /**
   * Extracts the upper-left 3x3 submatrix from a Mat4.
   * Useful for normal transformations.
   */
  static fromMat4(m: Mat4): Mat3 {
    const a = m.data;
    const r = new Mat3();
    r.d[0] = a[0]; r.d[3] = a[4]; r.d[6] = a[8];
    r.d[1] = a[1]; r.d[4] = a[5]; r.d[7] = a[9];
    r.d[2] = a[2]; r.d[5] = a[6]; r.d[8] = a[10];
    return r;
  }

  /** 3D rotation matrix about the X axis (angle in radians). */
  static rotationX(angle: number): Mat3 {
    const c = Math.cos(angle);
    const s = Math.sin(angle);
    return new Mat3(
      1, 0, 0,
      0, c, -s,
      0, s, c,
    );
  }

  /** 3D rotation matrix about the Y axis (angle in radians). */
  static rotationY(angle: number): Mat3 {
    const c = Math.cos(angle);
    const s = Math.sin(angle);
    return new Mat3(
      c, 0, s,
      0, 1, 0,
      -s, 0, c,
    );
  }

  /** 3D rotation matrix about the Z axis (angle in radians). */
  static rotationZ(angle: number): Mat3 {
    const c = Math.cos(angle);
    const s = Math.sin(angle);
    return new Mat3(
      c, -s, 0,
      s, c, 0,
      0, 0, 1,
    );
  }

  /** 3D scaling matrix. */
  static scale(sx: number, sy: number, sz: number): Mat3 {
    return new Mat3(sx, 0, 0, 0, sy, 0, 0, 0, sz);
  }
}

/**
 * A 4x4 matrix in **column-major** order, backed by Float32Array.
 *
 * This is the primary matrix type for 3D graphics. It supports:
 * - Affine transformations (translate, rotate, scale)
 * - Projection transforms (perspective, orthographic, frustum)
 * - View transforms (look-at)
 *
 * Storage layout (column-major):
 * ```
 * col0  col1  col2  col3
 * [0]   [4]   [8]   [12]    row 0
 * [1]   [5]   [9]   [13]    row 1
 * [2]   [6]   [10]  [14]    row 2
 * [3]   [7]   [11]  [15]    row 3
 * ```
 */
export class Mat4 {
  /** @internal 内部存储，Float32Array 长度为 16，列主序 */
  private d: Float32Array;

  /**
   * @param m00 row 0 col 0  (default 1)
   * @param m01 row 0 col 1  (default 0)
   * @param m02 row 0 col 2  (default 0)
   * @param m03 row 0 col 3  (default 0)
   * @param m10 row 1 col 0  (default 0)
   * @param m11 row 1 col 1  (default 1)
   * @param m12 row 1 col 2  (default 0)
   * @param m13 row 1 col 3  (default 0)
   * @param m20 row 2 col 0  (default 0)
   * @param m21 row 2 col 1  (default 0)
   * @param m22 row 2 col 2  (default 1)
   * @param m23 row 2 col 3  (default 0)
   * @param m30 row 3 col 0  (default 0)
   * @param m31 row 3 col 1  (default 0)
   * @param m32 row 3 col 2  (default 0)
   * @param m33 row 3 col 3  (default 1)
   */
  constructor(
    m00 = 1, m01 = 0, m02 = 0, m03 = 0,
    m10 = 0, m11 = 1, m12 = 0, m13 = 0,
    m20 = 0, m21 = 0, m22 = 1, m23 = 0,
    m30 = 0, m31 = 0, m32 = 0, m33 = 1,
  ) {
    this.d = new Float32Array(16);
    this.d[0] = m00; this.d[4] = m01; this.d[8] = m02; this.d[12] = m03;
    this.d[1] = m10; this.d[5] = m11; this.d[9] = m12; this.d[13] = m13;
    this.d[2] = m20; this.d[6] = m21; this.d[10] = m22; this.d[14] = m23;
    this.d[3] = m30; this.d[7] = m31; this.d[11] = m32; this.d[15] = m33;
  }

  /**
   * Returns a copy of the underlying Float32Array in column-major order.
   * Suitable for direct upload to WebGPU uniform buffers via `device.createBuffer`.
   */
  get data(): Float32Array {
    return new Float32Array(this.d);
  }

  /** Creates a deep copy of this matrix. */
  clone(): Mat4 {
    const m = new Mat4();
    m.d.set(this.d);
    return m;
  }

  /** Component-wise addition. */
  add(m: Mat4): Mat4 {
    const r = new Mat4();
    for (let i = 0; i < 16; i++) r.d[i] = this.d[i] + m.d[i];
    return r;
  }

  /** Component-wise subtraction. */
  sub(m: Mat4): Mat4 {
    const r = new Mat4();
    for (let i = 0; i < 16; i++) r.d[i] = this.d[i] - m.d[i];
    return r;
  }

  /** Uniform scaling of all components. */
  scale(s: number): Mat4 {
    const r = new Mat4();
    for (let i = 0; i < 16; i++) r.d[i] = this.d[i] * s;
    return r;
  }

  /** Matrix-matrix multiplication: this * m */
  mul(m: Mat4): Mat4 {
    const a = this.d;
    const b = m.d;
    const r = new Mat4();
    for (let col = 0; col < 4; col++) {
      for (let row = 0; row < 4; row++) {
        let sum = 0;
        for (let k = 0; k < 4; k++) {
          sum += a[k * 4 + row] * b[col * 4 + k];
        }
        r.d[col * 4 + row] = sum;
      }
    }
    return r;
  }

  /** Transforms a Vec4 by this matrix (homogeneous coordinates). */
  mulVec4(v: Vec4): Vec4 {
    const x = this.d[0] * v.x + this.d[4] * v.y + this.d[8] * v.z + this.d[12] * v.w;
    const y = this.d[1] * v.x + this.d[5] * v.y + this.d[9] * v.z + this.d[13] * v.w;
    const z = this.d[2] * v.x + this.d[6] * v.y + this.d[10] * v.z + this.d[14] * v.w;
    const w = this.d[3] * v.x + this.d[7] * v.y + this.d[11] * v.z + this.d[15] * v.w;
    return new Vec4(x, y, z, w);
  }

  /**
   * Transforms a Vec3 by this matrix, using an implicit w component.
   * @param w the w component (default 1 for position, 0 for direction)
   */
  mulVec3(v: Vec3, w = 1): Vec3 {
    const x = this.d[0] * v.x + this.d[4] * v.y + this.d[8] * v.z + this.d[12] * w;
    const y = this.d[1] * v.x + this.d[5] * v.y + this.d[9] * v.z + this.d[13] * w;
    const z = this.d[2] * v.x + this.d[6] * v.y + this.d[10] * v.z + this.d[14] * w;
    return new Vec3(x, y, z);
  }

  /** Matrix determinant. Uses the Laplace expansion via cofactors. */
  determinant(): number {
    const a = this.d;
    const b00 = a[0] * a[5] - a[1] * a[4];
    const b01 = a[0] * a[6] - a[2] * a[4];
    const b02 = a[0] * a[7] - a[3] * a[4];
    const b03 = a[1] * a[6] - a[2] * a[5];
    const b04 = a[1] * a[7] - a[3] * a[5];
    const b05 = a[2] * a[7] - a[3] * a[6];
    const b06 = a[8] * a[13] - a[9] * a[12];
    const b07 = a[8] * a[14] - a[10] * a[12];
    const b08 = a[8] * a[15] - a[11] * a[12];
    const b09 = a[9] * a[14] - a[10] * a[13];
    const b10 = a[9] * a[15] - a[11] * a[13];
    const b11 = a[10] * a[15] - a[11] * a[14];
    return b00 * b11 - b01 * b10 + b02 * b09 + b03 * b08 - b04 * b07 + b05 * b06;
  }

  /**
   * Inverse matrix using the cofactor expansion method.
   * @throws if the matrix is singular (det ≈ 0)
   */
  inverse(): Mat4 {
    const a = this.d;
    const b00 = a[0] * a[5] - a[1] * a[4];
    const b01 = a[0] * a[6] - a[2] * a[4];
    const b02 = a[0] * a[7] - a[3] * a[4];
    const b03 = a[1] * a[6] - a[2] * a[5];
    const b04 = a[1] * a[7] - a[3] * a[5];
    const b05 = a[2] * a[7] - a[3] * a[6];
    const b06 = a[8] * a[13] - a[9] * a[12];
    const b07 = a[8] * a[14] - a[10] * a[12];
    const b08 = a[8] * a[15] - a[11] * a[12];
    const b09 = a[9] * a[14] - a[10] * a[13];
    const b10 = a[9] * a[15] - a[11] * a[13];
    const b11 = a[10] * a[15] - a[11] * a[14];
    const det = b00 * b11 - b01 * b10 + b02 * b09 + b03 * b08 - b04 * b07 + b05 * b06;
    if (Math.abs(det) < 1e-12) throw new Error("Matrix is not invertible");
    const invDet = 1 / det;
    const r = new Mat4();
    r.d[0] = (a[5] * b11 - a[6] * b10 + a[7] * b09) * invDet;
    r.d[1] = (-a[1] * b11 + a[2] * b10 - a[3] * b09) * invDet;
    r.d[2] = (a[13] * b05 - a[14] * b04 + a[15] * b03) * invDet;
    r.d[3] = (-a[9] * b05 + a[10] * b04 - a[11] * b03) * invDet;
    r.d[4] = (-a[4] * b11 + a[6] * b08 - a[7] * b07) * invDet;
    r.d[5] = (a[0] * b11 - a[2] * b08 + a[3] * b07) * invDet;
    r.d[6] = (-a[12] * b05 + a[14] * b02 - a[15] * b01) * invDet;
    r.d[7] = (a[8] * b05 - a[10] * b02 + a[11] * b01) * invDet;
    r.d[8] = (a[4] * b10 - a[5] * b08 + a[7] * b06) * invDet;
    r.d[9] = (-a[0] * b10 + a[1] * b08 - a[3] * b06) * invDet;
    r.d[10] = (a[12] * b04 - a[13] * b02 + a[15] * b00) * invDet;
    r.d[11] = (-a[8] * b04 + a[9] * b02 - a[11] * b00) * invDet;
    r.d[12] = (-a[4] * b09 + a[5] * b07 - a[6] * b06) * invDet;
    r.d[13] = (a[0] * b09 - a[1] * b07 + a[2] * b06) * invDet;
    r.d[14] = (-a[12] * b03 + a[13] * b01 - a[14] * b00) * invDet;
    r.d[15] = (a[8] * b03 - a[9] * b01 + a[10] * b00) * invDet;
    return r;
  }

  /** Transpose: swaps rows and columns. */
  transpose(): Mat4 {
    const a = this.d;
    const r = new Mat4();
    for (let col = 0; col < 4; col++) {
      for (let row = 0; row < 4; row++) {
        r.d[col * 4 + row] = a[row * 4 + col];
      }
    }
    return r;
  }

  /** Checks approximate equality with an optional epsilon. */
  equals(m: Mat4, eps = 1e-6): boolean {
    for (let i = 0; i < 16; i++) {
      if (Math.abs(this.d[i] - m.d[i]) >= eps) return false;
    }
    return true;
  }

  /** Returns a copy of internal data as Float32Array (column-major). */
  toArray(): Float32Array {
    return this.data;
  }

  /** Returns the matrix as a 4x4 JS array in row-major order (for display). */
  toJSArray(): number[][] {
    return [
      [this.d[0], this.d[4], this.d[8], this.d[12]],
      [this.d[1], this.d[5], this.d[9], this.d[13]],
      [this.d[2], this.d[6], this.d[10], this.d[14]],
      [this.d[3], this.d[7], this.d[11], this.d[15]],
    ];
  }

  /** Human-readable string representation. */
  toString(): string {
    return `Mat4(\n  ${this.d[0]}, ${this.d[4]}, ${this.d[8]}, ${this.d[12]}\n  ${this.d[1]}, ${this.d[5]}, ${this.d[9]}, ${this.d[13]}\n  ${this.d[2]}, ${this.d[6]}, ${this.d[10]}, ${this.d[14]}\n  ${this.d[3]}, ${this.d[7]}, ${this.d[11]}, ${this.d[15]}\n)`;
  }

  /** Identity matrix: I₄ */
  static identity(): Mat4 {
    return new Mat4();
  }

  /** Zero matrix. */
  static zero(): Mat4 {
    const m = new Mat4();
    m.d.fill(0);
    return m;
  }

  /**
   * Creates a Mat4 from a flat array of 16 elements in **column-major** order.
   */
  static fromArray(arr: Float32Array | number[]): Mat4 {
    const m = new Mat4();
    for (let i = 0; i < 16; i++) m.d[i] = arr[i];
    return m;
  }

  /** Creates a Mat4 from four column vectors. */
  static fromColumns(col0: Vec4, col1: Vec4, col2: Vec4, col3: Vec4): Mat4 {
    const m = new Mat4();
    m.d[0] = col0.x; m.d[4] = col1.x; m.d[8] = col2.x; m.d[12] = col3.x;
    m.d[1] = col0.y; m.d[5] = col1.y; m.d[9] = col2.y; m.d[13] = col3.y;
    m.d[2] = col0.z; m.d[6] = col1.z; m.d[10] = col2.z; m.d[14] = col3.z;
    m.d[3] = col0.w; m.d[7] = col1.w; m.d[11] = col2.w; m.d[15] = col3.w;
    return m;
  }

  /** 3D translation matrix. */
  static translation(tx: number, ty: number, tz: number): Mat4 {
    const m = new Mat4();
    m.d[12] = tx;
    m.d[13] = ty;
    m.d[14] = tz;
    return m;
  }

  /** 3D rotation matrix about the X axis (angle in radians). */
  static rotationX(angle: number): Mat4 {
    const c = Math.cos(angle);
    const s = Math.sin(angle);
    const m = new Mat4();
    m.d[5] = c; m.d[9] = -s;
    m.d[6] = s; m.d[10] = c;
    return m;
  }

  /** 3D rotation matrix about the Y axis (angle in radians). */
  static rotationY(angle: number): Mat4 {
    const c = Math.cos(angle);
    const s = Math.sin(angle);
    const m = new Mat4();
    m.d[0] = c; m.d[8] = s;
    m.d[2] = -s; m.d[10] = c;
    return m;
  }

  /** 3D rotation matrix about the Z axis (angle in radians). */
  static rotationZ(angle: number): Mat4 {
    const c = Math.cos(angle);
    const s = Math.sin(angle);
    const m = new Mat4();
    m.d[0] = c; m.d[4] = -s;
    m.d[1] = s; m.d[5] = c;
    return m;
  }

  /** 3D scaling matrix. */
  static scale(sx: number, sy: number, sz: number): Mat4 {
    const m = new Mat4();
    m.d[0] = sx;
    m.d[5] = sy;
    m.d[10] = sz;
    return m;
  }

  /**
   * Frustum (perspective) projection matrix.
   * Maps a viewing frustum to the normalized device coordinate (NDC) cube.
   */
  static frustum(left: number, right: number, bottom: number, top: number, near: number, far: number): Mat4 {
    const rl = right - left;
    const tb = top - bottom;
    const fn = far - near;
    const m = new Mat4();
    m.d[0] = 2 * near / rl;
    m.d[5] = 2 * near / tb;
    m.d[8] = (right + left) / rl;
    m.d[9] = (top + bottom) / tb;
    m.d[10] = -(far + near) / fn;
    m.d[11] = -1;
    m.d[14] = -2 * far * near / fn;
    m.d[15] = 0;
    return m;
  }

  /**
   * Perspective projection matrix from vertical FOV.
   * @param fovY vertical field of view in radians
   * @param aspect width / height ratio
   * @param near distance to the near clipping plane
   * @param far distance to the far clipping plane
   */
  static perspective(fovY: number, aspect: number, near: number, far: number): Mat4 {
    const f = 1 / Math.tan(fovY / 2);
    const fn = far - near;
    const m = new Mat4();
    m.d[0] = f / aspect;
    m.d[5] = f;
    m.d[10] = -(far + near) / fn;
    m.d[11] = -1;
    m.d[14] = -2 * far * near / fn;
    m.d[15] = 0;
    return m;
  }

  /**
   * Orthographic projection matrix.
   * Maps a rectangular box to the NDC cube.
   */
  static orthographic(left: number, right: number, bottom: number, top: number, near: number, far: number): Mat4 {
    const rl = right - left;
    const tb = top - bottom;
    const fn = far - near;
    const m = new Mat4();
    m.d[0] = 2 / rl;
    m.d[5] = 2 / tb;
    m.d[10] = -2 / fn;
    m.d[12] = -(right + left) / rl;
    m.d[13] = -(top + bottom) / tb;
    m.d[14] = -(far + near) / fn;
    return m;
  }

  /**
   * View (look-at) matrix.
   * Creates a world-to-view transformation that looks from `eye` towards `center`.
   * @param eye camera position
   * @param center target position to look at
   * @param up upward direction vector (typically Vec3.unitY())
   */
  static lookAt(eye: Vec3, center: Vec3, up: Vec3): Mat4 {
    const f = center.sub(eye).normalize();
    const s = f.cross(up).normalize();
    const u = s.cross(f);
    const m = new Mat4();
    m.d[0] = s.x; m.d[4] = s.y; m.d[8] = s.z;
    m.d[1] = u.x; m.d[5] = u.y; m.d[9] = u.z;
    m.d[2] = -f.x; m.d[6] = -f.y; m.d[10] = -f.z;
    m.d[12] = -s.dot(eye);
    m.d[13] = -u.dot(eye);
    m.d[14] = f.dot(eye);
    return m;
  }
}
