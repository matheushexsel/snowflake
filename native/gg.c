// Gravner–Griffeath snow-crystal growth ("Modeling snow crystal growth II", 2008),
// 2-D mesoscopic model on a hexagonal lattice. Freestanding C → WebAssembly.
//
// Each site holds: a (attached to the crystal?), b (quasi-liquid boundary mass),
// c (ice mass), d (vapour mass). One step = diffusion, freezing, attachment, melting.
//
// The crystal is exactly 12-fold symmetric, so only one 30° wedge (q >= r >= 0
// in axial coordinates) is simulated; cells just outside the wedge are "ghosts"
// refreshed from their mirror images.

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
static int *qmax;         // per wedge row: last q inside the circular domain
static int *gi, *gs, ng;  // ghost index ← source index
static int *list, nlist;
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
  t = alloc(4UL * N); a = alloc(N);
  for (int i = 0; i < N; i++) { d[i] = d2[i] = rho; b[i] = c[i] = 0; a[i] = 0; t[i] = -1; }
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
  list = alloc(4UL * (N / 8 + 64));
  int o = IDX(0, 0);
  a[o] = 1; c[o] = 1; d[o] = 0; t[o] = 0;
  for (int j = 0; j < ng; j++) { a[gi[j]] = a[gs[j]]; d[gi[j]] = d[gs[j]]; }
  stepCount = 0; rad2 = 0;
}

static void ghosts(void) { for (int j = 0; j < ng; j++) { a[gi[j]] = a[gs[j]]; d[gi[j]] = d[gs[j]]; } }

/** Run until the crystal's radius reaches `target` cells or `maxSteps` more steps pass. Returns steps done. */
__attribute__((export_name("run")))
int run(int maxSteps, float target, float beta, float alpha, float theta, float kappa, float mu, float gamma) {
  float target2 = target * target;
  int done = 0;
  for (; done < maxSteps && rad2 < target2; done++) {
    // (i) diffusion, reflecting off the crystal
    for (int r = 0; r <= rmax; r++) {
      int base = IDX(0, r);
      for (int i = base + r, e = base + qmax[r]; i <= e; i++) {
        if (a[i]) { d2[i] = 0; continue; }
        float x = d[i], s = x;
        for (int k = 0; k < 6; k++) { int j = i + off[k]; s += a[j] ? x : d[j]; }
        d2[i] = s * (1.0f / 7.0f);
      }
    }
    { float *tmp = d; d = d2; d2 = tmp; }
    ghosts();

    // the boundary lives within the crystal's radius + 2
    int lim = 3; while ((float)lim * lim < rad2) lim++; lim += 3;
    int rl = lim < rmax ? lim : rmax;
    // (ii) freezing
    for (int r = 0; r <= rl; r++) {
      int base = IDX(0, r), qe = qmax[r] < lim ? qmax[r] : lim;
      for (int i = base + r, e = base + qe; i <= e; i++) {
        if (a[i]) continue;
        if (!(a[i + off[0]] | a[i + off[1]] | a[i + off[2]] | a[i + off[3]] | a[i + off[4]] | a[i + off[5]])) continue;
        b[i] += (1 - kappa) * d[i]; c[i] += kappa * d[i]; d[i] = 0;
      }
    }
    ghosts();
    // (iii) attachment (decided simultaneously), (iv) melting
    nlist = 0;
    for (int r = 0; r <= rl; r++) {
      int base = IDX(0, r), qe = qmax[r] < lim ? qmax[r] : lim;
      for (int i = base + r, e = base + qe; i <= e; i++) {
        if (a[i]) continue;
        int n = a[i + off[0]] + a[i + off[1]] + a[i + off[2]] + a[i + off[3]] + a[i + off[4]] + a[i + off[5]];
        if (!n) continue;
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
    }
    for (int r = 0; r <= rl; r++) {
      int base = IDX(0, r), qe = qmax[r] < lim ? qmax[r] : lim;
      for (int i = base + r, e = base + qe; i <= e; i++) {
        if (a[i]) continue;
        if (!(a[i + off[0]] | a[i + off[1]] | a[i + off[2]] | a[i + off[3]] | a[i + off[4]] | a[i + off[5]])) continue;
        // sites about to attach keep their mass
        d[i] += mu * b[i] + gamma * c[i]; b[i] -= mu * b[i]; c[i] -= gamma * c[i];
      }
    }
    stepCount++;
    for (int j = 0; j < nlist; j++) {
      int i = list[j];
      // undo this step's melting for the attaching site is negligible; lock the mass in
      a[i] = 1; c[i] += b[i] + d[i]; b[i] = 0; d[i] = 0; t[i] = stepCount;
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
