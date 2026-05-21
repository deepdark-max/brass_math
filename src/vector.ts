/**
 * A 2-dimensional vector backed by Float32Array.
 * Compatible with WebGPU buffer uploads via the `data` getter.
 */
export class Vec2 {
  /** @internal 内部存储，Float32Array 长度为 2 */
  private d: Float32Array;

  constructor(x = 0, y = 0) {
    this.d = new Float32Array([x, y]);
  }

  get x(): number { return this.d[0]; }
  set x(v: number) { this.d[0] = v; }
  get y(): number { return this.d[1]; }
  set y(v: number) { this.d[1] = v; }

  /**
   * Returns a copy of the underlying Float32Array.
   * Suitable for direct upload to WebGPU buffers.
   */
  get data(): Float32Array {
    return new Float32Array(this.d);
  }

  /** Creates a deep copy of this vector. */
  clone(): Vec2 {
    return new Vec2(this.x, this.y);
  }

  /** Component-wise addition: this + v */
  add(v: Vec2): Vec2 {
    return new Vec2(this.x + v.x, this.y + v.y);
  }

  /** Component-wise subtraction: this - v */
  sub(v: Vec2): Vec2 {
    return new Vec2(this.x - v.x, this.y - v.y);
  }

  /** Uniform scaling: this * s */
  scale(s: number): Vec2 {
    return new Vec2(this.x * s, this.y * s);
  }

  /** Dot product */
  dot(v: Vec2): number {
    return this.x * v.x + this.y * v.y;
  }

  /** Squared length (avoids sqrt). */
  lengthSq(): number {
    return this.dot(this);
  }

  /** Euclidean length */
  length(): number {
    return Math.sqrt(this.lengthSq());
  }

  /** Returns a unit-length vector. Returns zero vector if length is zero. */
  normalize(): Vec2 {
    const len = this.length();
    if (len === 0) return new Vec2();
    return this.scale(1 / len);
  }

  /** Negation: -this */
  negate(): Vec2 {
    return this.scale(-1);
  }

  /** Linear interpolation towards v by factor t (clamped implicitly). */
  lerp(v: Vec2, t: number): Vec2 {
    return new Vec2(
      this.x + (v.x - this.x) * t,
      this.y + (v.y - this.y) * t,
    );
  }

  /** Checks approximate equality with an optional epsilon. */
  equals(v: Vec2, eps = 1e-6): boolean {
    return Math.abs(this.x - v.x) < eps && Math.abs(this.y - v.y) < eps;
  }

  /** Returns a copy of internal data as Float32Array. */
  toArray(): Float32Array {
    return this.data;
  }

  /** Returns components as a plain JS tuple. */
  toJSArray(): [number, number] {
    return [this.x, this.y];
  }

  /** Human-readable string representation. */
  toString(): string {
    return `Vec2(${this.x}, ${this.y})`;
  }

  /** Creates a Vec2 from an array-like of [x, y]. */
  static fromArray(arr: Float32Array | number[]): Vec2 {
    return new Vec2(arr[0], arr[1]);
  }

  /** Zero vector (0, 0) */
  static zero(): Vec2 {
    return new Vec2();
  }

  /** Vector of all ones (1, 1) */
  static one(): Vec2 {
    return new Vec2(1, 1);
  }

  /** Unit vector along the X axis (1, 0) */
  static unitX(): Vec2 {
    return new Vec2(1, 0);
  }

  /** Unit vector along the Y axis (0, 1) */
  static unitY(): Vec2 {
    return new Vec2(0, 1);
  }
}

/**
 * A 3-dimensional vector backed by Float32Array.
 * Commonly used for positions, directions, and colors in 3D graphics.
 */
export class Vec3 {
  /** @internal 内部存储，Float32Array 长度为 3 */
  private d: Float32Array;

  constructor(x = 0, y = 0, z = 0) {
    this.d = new Float32Array([x, y, z]);
  }

  get x(): number { return this.d[0]; }
  set x(v: number) { this.d[0] = v; }
  get y(): number { return this.d[1]; }
  set y(v: number) { this.d[1] = v; }
  get z(): number { return this.d[2]; }
  set z(v: number) { this.d[2] = v; }

  /**
   * Returns a copy of the underlying Float32Array.
   * Suitable for direct upload to WebGPU buffers.
   */
  get data(): Float32Array {
    return new Float32Array(this.d);
  }

  /** Creates a deep copy of this vector. */
  clone(): Vec3 {
    return new Vec3(this.x, this.y, this.z);
  }

  /** Component-wise addition: this + v */
  add(v: Vec3): Vec3 {
    return new Vec3(this.x + v.x, this.y + v.y, this.z + v.z);
  }

  /** Component-wise subtraction: this - v */
  sub(v: Vec3): Vec3 {
    return new Vec3(this.x - v.x, this.y - v.y, this.z - v.z);
  }

  /** Uniform scaling: this * s */
  scale(s: number): Vec3 {
    return new Vec3(this.x * s, this.y * s, this.z * s);
  }

  /** Dot product */
  dot(v: Vec3): number {
    return this.x * v.x + this.y * v.y + this.z * v.z;
  }

  /** Cross product: this x v */
  cross(v: Vec3): Vec3 {
    return new Vec3(
      this.y * v.z - this.z * v.y,
      this.z * v.x - this.x * v.z,
      this.x * v.y - this.y * v.x,
    );
  }

  /** Squared length (avoids sqrt). */
  lengthSq(): number {
    return this.dot(this);
  }

  /** Euclidean length */
  length(): number {
    return Math.sqrt(this.lengthSq());
  }

  /** Returns a unit-length vector. Returns zero vector if length is zero. */
  normalize(): Vec3 {
    const len = this.length();
    if (len === 0) return new Vec3();
    return this.scale(1 / len);
  }

  /** Negation: -this */
  negate(): Vec3 {
    return this.scale(-1);
  }

  /** Linear interpolation towards v by factor t. */
  lerp(v: Vec3, t: number): Vec3 {
    return new Vec3(
      this.x + (v.x - this.x) * t,
      this.y + (v.y - this.y) * t,
      this.z + (v.z - this.z) * t,
    );
  }

  /** Reflects this vector about the given normal. */
  reflect(normal: Vec3): Vec3 {
    return this.sub(normal.scale(2 * this.dot(normal)));
  }

  /** Checks approximate equality with an optional epsilon. */
  equals(v: Vec3, eps = 1e-6): boolean {
    return Math.abs(this.x - v.x) < eps && Math.abs(this.y - v.y) < eps &&
      Math.abs(this.z - v.z) < eps;
  }

  /** Returns a copy of internal data as Float32Array. */
  toArray(): Float32Array {
    return this.data;
  }

  /** Returns components as a plain JS tuple. */
  toJSArray(): [number, number, number] {
    return [this.x, this.y, this.z];
  }

  /** Human-readable string representation. */
  toString(): string {
    return `Vec3(${this.x}, ${this.y}, ${this.z})`;
  }

  /** Creates a Vec3 from an array-like of [x, y, z]. */
  static fromArray(arr: Float32Array | number[]): Vec3 {
    return new Vec3(arr[0], arr[1], arr[2]);
  }

  /** Zero vector (0, 0, 0) */
  static zero(): Vec3 {
    return new Vec3();
  }

  /** Vector of all ones (1, 1, 1) */
  static one(): Vec3 {
    return new Vec3(1, 1, 1);
  }

  /** Unit vector along the X axis (1, 0, 0) */
  static unitX(): Vec3 {
    return new Vec3(1, 0, 0);
  }

  /** Unit vector along the Y axis (0, 1, 0) */
  static unitY(): Vec3 {
    return new Vec3(0, 1, 0);
  }

  /** Unit vector along the Z axis (0, 0, 1) */
  static unitZ(): Vec3 {
    return new Vec3(0, 0, 1);
  }
}

/**
 * A 4-dimensional vector backed by Float32Array.
 * Commonly used for homogeneous coordinates (positions with w) and RGBA colors.
 */
export class Vec4 {
  /** @internal 内部存储，Float32Array 长度为 4 */
  private d: Float32Array;

  constructor(x = 0, y = 0, z = 0, w = 0) {
    this.d = new Float32Array([x, y, z, w]);
  }

  get x(): number { return this.d[0]; }
  set x(v: number) { this.d[0] = v; }
  get y(): number { return this.d[1]; }
  set y(v: number) { this.d[1] = v; }
  get z(): number { return this.d[2]; }
  set z(v: number) { this.d[2] = v; }
  get w(): number { return this.d[3]; }
  set w(v: number) { this.d[3] = v; }

  /**
   * Returns a copy of the underlying Float32Array.
   * Suitable for direct upload to WebGPU buffers.
   */
  get data(): Float32Array {
    return new Float32Array(this.d);
  }

  /** Creates a deep copy of this vector. */
  clone(): Vec4 {
    return new Vec4(this.x, this.y, this.z, this.w);
  }

  /** Component-wise addition: this + v */
  add(v: Vec4): Vec4 {
    return new Vec4(this.x + v.x, this.y + v.y, this.z + v.z, this.w + v.w);
  }

  /** Component-wise subtraction: this - v */
  sub(v: Vec4): Vec4 {
    return new Vec4(this.x - v.x, this.y - v.y, this.z - v.z, this.w - v.w);
  }

  /** Uniform scaling: this * s */
  scale(s: number): Vec4 {
    return new Vec4(this.x * s, this.y * s, this.z * s, this.w * s);
  }

  /** Dot product */
  dot(v: Vec4): number {
    return this.x * v.x + this.y * v.y + this.z * v.z + this.w * v.w;
  }

  /** Squared length (avoids sqrt). */
  lengthSq(): number {
    return this.dot(this);
  }

  /** Euclidean length */
  length(): number {
    return Math.sqrt(this.lengthSq());
  }

  /** Returns a unit-length vector. Returns zero vector if length is zero. */
  normalize(): Vec4 {
    const len = this.length();
    if (len === 0) return new Vec4();
    return this.scale(1 / len);
  }

  /** Negation: -this */
  negate(): Vec4 {
    return this.scale(-1);
  }

  /** Linear interpolation towards v by factor t. */
  lerp(v: Vec4, t: number): Vec4 {
    return new Vec4(
      this.x + (v.x - this.x) * t,
      this.y + (v.y - this.y) * t,
      this.z + (v.z - this.z) * t,
      this.w + (v.w - this.w) * t,
    );
  }

  /** Checks approximate equality with an optional epsilon. */
  equals(v: Vec4, eps = 1e-6): boolean {
    return Math.abs(this.x - v.x) < eps && Math.abs(this.y - v.y) < eps &&
      Math.abs(this.z - v.z) < eps && Math.abs(this.w - v.w) < eps;
  }

  /** Returns a copy of internal data as Float32Array. */
  toArray(): Float32Array {
    return this.data;
  }

  /** Returns components as a plain JS tuple. */
  toJSArray(): [number, number, number, number] {
    return [this.x, this.y, this.z, this.w];
  }

  /** Human-readable string representation. */
  toString(): string {
    return `Vec4(${this.x}, ${this.y}, ${this.z}, ${this.w})`;
  }

  /** Creates a Vec4 from an array-like of [x, y, z, w]. */
  static fromArray(arr: Float32Array | number[]): Vec4 {
    return new Vec4(arr[0], arr[1], arr[2], arr[3]);
  }

  /** Zero vector (0, 0, 0, 0) */
  static zero(): Vec4 {
    return new Vec4();
  }

  /** Vector of all ones (1, 1, 1, 1) */
  static one(): Vec4 {
    return new Vec4(1, 1, 1, 1);
  }

  /** Unit vector along the X axis (1, 0, 0, 0) */
  static unitX(): Vec4 {
    return new Vec4(1, 0, 0, 0);
  }

  /** Unit vector along the Y axis (0, 1, 0, 0) */
  static unitY(): Vec4 {
    return new Vec4(0, 1, 0, 0);
  }

  /** Unit vector along the Z axis (0, 0, 1, 0) */
  static unitZ(): Vec4 {
    return new Vec4(0, 0, 1, 0);
  }

  /** Unit vector along the W axis (0, 0, 0, 1) */
  static unitW(): Vec4 {
    return new Vec4(0, 0, 0, 1);
  }
}
