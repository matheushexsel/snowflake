// Gravner–Griffeath snow-crystal growth ("Modeling snow crystal growth II", 2008),
// 2-D mesoscopic model on a hexagonal lattice. Freestanding C → WebAssembly.
//
// Each site holds: a (attached to the crystal?), b (quasi-liquid boundary mass),
// c (ice mass), d (vapour mass). One step = diffusion, freezing, attachment, melting.
//
// The crystal is exactly 12-fold symmetric, so only one 30° wedge (q >= r >= 0
// in axial coordinates) is simulated; cells just outside the wedge are "ghosts"
// refreshed from their mirror images.

#include <wasm_simd128.h>
typedef unsigned char u8;
extern unsigned char __heap_base;
static unsigned long heap_top;
static void *alloc(unsigned long n) {
  if (!heap_top) heap_top = (unsigned long)&__heap_base;
  unsigned long p = (heap_top + 15) & ~15UL;
  heap_top = p + n;
  unsigned long pages = __builtin_wasm_memory_size(0);
  if (heap_top > pages * 65536UL) __builtin_wasm_memory_grow(0, (heap_top - pages * 65536UL + 65535) / 65536);
  return (void *)p;
}

static int R, W, N, rmax;
static float *d, *d2, *b, *c;
static int *t;            // step at which the site attached (-1 = never)
static u8 *a;
static int *am;           // a as a lane mask (0 / -1), for the vector code
static int *qmax;         // per wedge row: last q inside the circular domain
static int *gi, *gs, ng;  // ghost index ← source index
static int *list, nlist;
static int *bl, nbl;      // this step's boundary sites (not attached, next to the crystal)
static int off[6];
static int stepCount;
static float rad2;        // max squared radius reached (cells²)
static float rho;

static int inWedge(int q, int r) { return r >= 0 && q >= r; }
static void canon(int q, int r, int *cq, int *cr) {
  for (int k = 0; k < 6; k++) {
    if (inWedge(q, r)) { *cq = q; *cr = r; return; }
    if (inWedge(r, q)) { *cq = r; *cr = q; return; }
    int nq = -r, nr = q + r; q = nq; r = nr; // rotate 60°
  }
  *cq = 0; *cr = 0;
}
#define IDX(q, r) (((r) + R) * W + (q) + R)

__attribute__((export_name("init")))
void init(int radius, float rho_) {
  heap_top = 0;
  R = radius; W = 2 * R + 1; N = W * W; rho = rho_;
  d = alloc(4UL * N); d2 = alloc(4UL * N); b = alloc(4UL * N); c = alloc(4UL * N);
  t = alloc(4UL * N); a = alloc(N); am = alloc(4UL * N);
  for (int i = 0; i < N; i++) { d[i] = d2[i] = rho; b[i] = c[i] = 0; a[i] = 0; am[i] = 0; t[i] = -1; }
  off[0] = 1; off[1] = -1; off[2] = W; off[3] = -W; off[4] = W - 1; off[5] = -(W - 1);
  int Rd = R - 3; long Rd2 = (long)Rd * Rd;
  rmax = 0; while (3L * (rmax + 1) * (rmax + 1) < Rd2) rmax++;
  qmax = alloc(4UL * (rmax + 1));
  for (int r = 0; r <= rmax; r++) { int q = r; while ((long)(q + 1) * (q + 1) + (long)(q + 1) * r + (long)r * r < Rd2) q++; qmax[r] = q; }
  // ghosts: neighbours of wedge cells that are outside the wedge
  gi = alloc(4UL * 8 * (R + 4)); gs = alloc(4UL * 8 * (R + 4)); ng = 0;
  static const int dq[6] = {1, -1, 0, 0, -1, 1}, dr[6] = {0, 0, 1, -1, 1, -1};
  for (int r = 0; r <= rmax; r++)
    for (int q = r; q <= qmax[r]; q++) {
      if (r > 1 && q > r + 1) { q = qmax[r]; if (q <= r + 1) q = r + 1; continue; } // only edges of the wedge have ghosts
      for (int k = 0; k < 6; k++) {
        int nq = q + dq[k], nr = r + dr[k];
        if (inWedge(nq, nr)) continue;
        int cq, cr; canon(nq, nr, &cq, &cr);
        int g = IDX(nq, nr), dup = 0;
        for (int j = ng - 1; j >= 0 && j > ng - 12; j--) if (gi[j] == g) dup = 1;
        if (!dup) { gi[ng] = g; gs[ng] = IDX(cq, cr); ng++; }
      }
    }
  list = alloc(4UL * (N / 8 + 64)); bl = alloc(4UL * (N / 8 + 64));
  int o = IDX(0, 0);
  a[o] = 1; am[o] = -1; c[o] = 1; d[o] = 0; t[o] = 0;
  for (int j = 0; j < ng; j++) { a[gi[j]] = a[gs[j]]; am[gi[j]] = am[gs[j]]; d[gi[j]] = d[gs[j]]; }
  stepCount = 0; rad2 = 0;
}

static void ghosts(void) { for (int j = 0; j < ng; j++) { a[gi[j]] = a[gs[j]]; am[gi[j]] = am[gs[j]]; d[gi[j]] = d[gs[j]]; } }

/** Run until the crystal's radius reaches `target` cells or `maxSteps` more steps pass. Returns steps done. */
__attribute__((export_name("run")))
int run(int maxSteps, float target, float beta, float alpha, float theta, float kappa, float mu, float gamma) {
  float target2 = target * target;
  int done = 0;
  for (; done < maxSteps && rad2 < target2; done++) {
    // (i) diffusion, reflecting off the crystal. Four sites at a time; each site's sum is
    // added in the same order as the scalar code, so the result is bit-identical.
    // (an attached neighbour always holds d = 0, so "a ? x : d" is selected, never blended)
    {
      const v128_t seventh = wasm_f32x4_splat(1.0f / 7.0f), zero = wasm_i32x4_splat(0);
      const int o0 = off[0], o1 = off[1], o2 = off[2], o3 = off[3], o4 = off[4], o5 = off[5];
// an attached neighbour holds d = +0, so OR-ing in the masked x picks one or the other exactly
#define TERM(o) s = wasm_f32x4_add(s, wasm_v128_or(wasm_v128_load(d + i + (o)), wasm_v128_and(x, wasm_v128_load(am + i + (o)))))
      // sites further out than the crystal's radius have no attached neighbour: plain average there
      int far = 3; while ((float)far * far < rad2) far++; far += 3;
#define FREE(o) s = wasm_f32x4_add(s, wasm_v128_load(d + i + (o)))
      for (int r = 0; r <= rmax; r++) {
        int base = IDX(0, r), i = base + r, e = base + qmax[r];
        int near = base + far;                      // last site of this row that may touch the crystal
        if (near > e) near = e;
        for (; i <= near && i + 3 <= e; i += 4) {
          v128_t m = wasm_v128_load(am + i);
          if (wasm_i32x4_all_true(m)) { wasm_v128_store(d2 + i, zero); continue; }   // inside the crystal
          v128_t x = wasm_v128_load(d + i), s = x;
          TERM(o0); TERM(o1); TERM(o2); TERM(o3); TERM(o4); TERM(o5);
          wasm_v128_store(d2 + i, wasm_v128_andnot(wasm_f32x4_mul(s, seventh), m));
        }
        for (; i + 3 <= e; i += 4) {
          v128_t s = wasm_v128_load(d + i);
          FREE(o0); FREE(o1); FREE(o2); FREE(o3); FREE(o4); FREE(o5);
          wasm_v128_store(d2 + i, wasm_f32x4_mul(s, seventh));
        }
        for (; i <= e; i++) {
          if (a[i]) { d2[i] = 0; continue; }
          float x = d[i], s = x;
          for (int k = 0; k < 6; k++) { int j = i + off[k]; s += a[j] ? x : d[j]; }
          d2[i] = s * (1.0f / 7.0f);
        }
      }
    }
    { float *tmp = d; d = d2; d2 = tmp; }
    ghosts();

    // the boundary lives within the crystal's radius + 2
    int lim = 3; while ((float)lim * lim < rad2) lim++; lim += 3;
    int rl = lim < rmax ? lim : rmax;
    // the boundary sites, found once per step (nothing attaches until the end of the step)
    nbl = 0;
    for (int r = 0; r <= rl; r++) {
      int base = IDX(0, r), qe = qmax[r] < lim ? qmax[r] : lim;
      int i = base + r, e = base + qe;
      for (; i + 15 <= e; i += 16) {               // sixteen sites at a time
        v128_t A = wasm_v128_load(a + i);
        if (wasm_i8x16_all_true(A)) continue;      // inside the crystal
        v128_t Nb = wasm_v128_or(wasm_v128_or(wasm_v128_or(wasm_v128_load(a + i + off[0]), wasm_v128_load(a + i + off[1])), wasm_v128_or(wasm_v128_load(a + i + off[2]), wasm_v128_load(a + i + off[3]))), wasm_v128_or(wasm_v128_load(a + i + off[4]), wasm_v128_load(a + i + off[5])));
        unsigned m = wasm_i8x16_bitmask(wasm_v128_andnot(wasm_i8x16_ne(Nb, wasm_i8x16_splat(0)), wasm_i8x16_ne(A, wasm_i8x16_splat(0))));
        while (m) { bl[nbl++] = i + __builtin_ctz(m); m &= m - 1; }
      }
      for (; i <= e; i++) {
        if (a[i]) continue;
        if (!(a[i + off[0]] | a[i + off[1]] | a[i + off[2]] | a[i + off[3]] | a[i + off[4]] | a[i + off[5]])) continue;
        bl[nbl++] = i;
      }
    }
    // (ii) freezing
    for (int j = 0; j < nbl; j++) { int i = bl[j]; b[i] += (1 - kappa) * d[i]; c[i] += kappa * d[i]; d[i] = 0; }
    ghosts();
    // (iii) attachment (decided simultaneously), (iv) melting
    nlist = 0;
    for (int j = 0; j < nbl; j++) {
      int i = bl[j];
      int n = a[i + off[0]] + a[i + off[1]] + a[i + off[2]] + a[i + off[3]] + a[i + off[4]] + a[i + off[5]];
      int att = 0;
      if (n <= 2) att = b[i] >= beta;
      else if (n == 3) {
        if (b[i] >= 1) att = 1;
        else if (b[i] >= alpha) {
          float s = d[i]; for (int k = 0; k < 6; k++) s += d[i + off[k]];
          att = s < theta;
        }
      } else att = 1;
      if (att) list[nlist++] = i;
    }
    for (int j = 0; j < nbl; j++) { int i = bl[j]; d[i] += mu * b[i] + gamma * c[i]; b[i] -= mu * b[i]; c[i] -= gamma * c[i]; }
    stepCount++;
    for (int j = 0; j < nlist; j++) {
      int i = list[j];
      // undo this step's melting for the attaching site is negligible; lock the mass in
      a[i] = 1; am[i] = -1; c[i] += b[i] + d[i]; b[i] = 0; d[i] = 0; t[i] = stepCount;
      int q = i % W - R, r = i / W - R;
      float r2 = (float)q * q + (float)q * r + (float)r * r;
      if (r2 > rad2) rad2 = r2;
    }
    ghosts();
  }
  return done;
}

/** Vapour pulse: a sudden change in the humidity of the surrounding air. */
__attribute__((export_name("pulse")))
void pulse(float factor) {
  for (int r = 0; r <= rmax; r++) { int base = IDX(0, r); for (int i = base + r, e = base + qmax[r]; i <= e; i++) if (!a[i]) d[i] *= factor; }
  ghosts();
}

__attribute__((export_name("radius2"))) float radius2(void) { return rad2; }
__attribute__((export_name("steps"))) int steps(void) { return stepCount; }
__attribute__((export_name("ptrC"))) float *ptrC(void) { return c; }
__attribute__((export_name("ptrA"))) u8 *ptrA(void) { return a; }
__attribute__((export_name("ptrT"))) int *ptrT(void) { return t; }
