import { Mat2, Mat3, Mat4, Vec2, Vec3, Vec4 } from "../mod.ts";

/* ============================================================
 *  Mat2 benchmarks
 * ============================================================ */

const a2 = new Mat2(1, 2, 3, 4);
const b2 = new Mat2(5, 6, 7, 8);
const v2 = new Vec2(3, 4);

Deno.bench("Mat2.mul", () => {
  a2.mul(b2);
});

Deno.bench("Mat2.mulVec2", () => {
  a2.mulVec2(v2);
});

Deno.bench("Mat2.determinant", () => {
  a2.determinant();
});

Deno.bench("Mat2.inverse", () => {
  a2.inverse();
});

Deno.bench("Mat2.transpose", () => {
  a2.transpose();
});

/* ============================================================
 *  Mat3 benchmarks
 * ============================================================ */

const a3 = new Mat3(1, 2, 0, 0, 5, 6, 7, 0, 9);
const b3 = new Mat3(9, 0, 7, 6, 5, 0, 3, 2, 1);
const v3 = new Vec3(3, 4, 5);

Deno.bench("Mat3.mul", () => {
  a3.mul(b3);
});

Deno.bench("Mat3.mulVec3", () => {
  a3.mulVec3(v3);
});

Deno.bench("Mat3.determinant", () => {
  a3.determinant();
});

Deno.bench("Mat3.inverse", () => {
  a3.inverse();
});

Deno.bench("Mat3.transpose", () => {
  a3.transpose();
});

Deno.bench("Mat3.rotationX", () => {
  Mat3.rotationX(0.5);
});

/* ============================================================
 *  Mat4 benchmarks — core operations
 * ============================================================ */

const a4 = new Mat4(
  1, 2, 3, 1,
  5, 0, 7, 2,
  9, 10, 0, 3,
  2, 5, 1, 1,
);
const b4 = new Mat4(
  4, 3, 2, 0,
  7, 0, 5, 1,
  2, 1, 6, 0,
  3, 2, 1, 1,
);
const v4 = new Vec4(3, 4, 5, 6);

Deno.bench("Mat4.mul", () => {
  a4.mul(b4);
});

Deno.bench("Mat4.mulVec4", () => {
  a4.mulVec4(v4);
});

Deno.bench("Mat4.mulVec3", () => {
  a4.mulVec3(v3, 1);
});

Deno.bench("Mat4.determinant", () => {
  a4.determinant();
});

Deno.bench("Mat4.inverse", () => {
  a4.inverse();
});

Deno.bench("Mat4.transpose", () => {
  a4.transpose();
});

/* ============================================================
 *  Mat4 benchmarks — construction & transformation
 * ============================================================ */

const eye = new Vec3(0, 2, 5);
const center = Vec3.zero();
const up = Vec3.unitY();

Deno.bench("Mat4.identity", () => {
  Mat4.identity();
});

Deno.bench("Mat4.translation", () => {
  Mat4.translation(1, 2, 3);
});

Deno.bench("Mat4.rotationX", () => {
  Mat4.rotationX(0.5);
});

Deno.bench("Mat4.rotationY", () => {
  Mat4.rotationY(0.5);
});

Deno.bench("Mat4.rotationZ", () => {
  Mat4.rotationZ(0.5);
});

Deno.bench("Mat4.scale", () => {
  Mat4.scale(1, 2, 3);
});

Deno.bench("Mat4.perspective", () => {
  Mat4.perspective(Math.PI / 4, 16 / 9, 0.1, 100);
});

Deno.bench("Mat4.orthographic", () => {
  Mat4.orthographic(-1, 1, -1, 1, -1, 1);
});

Deno.bench("Mat4.frustum", () => {
  Mat4.frustum(-1, 1, -1, 1, 0.1, 100);
});

Deno.bench("Mat4.lookAt", () => {
  Mat4.lookAt(eye, center, up);
});

/* ============================================================
 *  Mat4 benchmarks — chained / real-world use case
 * ============================================================ */

Deno.bench("Mat4 MVP chain: perspective * lookAt * scale", () => {
  const proj = Mat4.perspective(Math.PI / 4, 16 / 9, 0.1, 100);
  const view = Mat4.lookAt(eye, center, up);
  const model = Mat4.scale(2, 2, 2);
  const mvp = proj.mul(view).mul(model);
  mvp.determinant();
});
