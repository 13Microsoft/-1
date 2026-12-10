/** Ideal-element solutions for the six labs in the Weifang lab manual. */

export function fmt(n: number, digits = 3): string {
  if (!Number.isFinite(n)) return "—";
  const v = Object.is(n, -0) ? 0 : n;
  return v.toFixed(digits);
}

export function pct(meas: number, calc: number): string {
  if (!Number.isFinite(calc) || Math.abs(calc) < 1e-12) return "—";
  return fmt(((meas - calc) / calc) * 100, 2) + "%";
}

function solveLinear(A: number[][], b: number[]): number[] {
  const n = b.length;
  const M = A.map((row, i) => [...row, b[i]!]);
  for (let c = 0; c < n; c++) {
    let piv = c;
    for (let r = c + 1; r < n; r++) {
      if (Math.abs(M[r]![c]!) > Math.abs(M[piv]![c]!)) piv = r;
    }
    const tmp = M[c]!;
    M[c] = M[piv]!;
    M[piv] = tmp;
    const div = M[c]![c]!;
    if (Math.abs(div) < 1e-14) throw new Error("singular");
    for (let j = c; j <= n; j++) M[c]![j]! /= div;
    for (let r = 0; r < n; r++) {
      if (r === c) continue;
      const f = M[r]![c]!;
      for (let j = c; j <= n; j++) M[r]![j]! -= f * M[c]![j]!;
    }
  }
  return M.map((row) => row[n]!);
}

export const R = { r1: 510, r2: 1000, r3: 510, r4: 510, r5: 330 };

export type Branch = {
  us1: number;
  us2: number;
  i1: number;
  i2: number;
  i3: number;
  ufa: number;
  uab: number;
  uad: number;
  ude: number;
  ucd: number;
  va: number;
  vb: number;
  vc: number;
  vd: number;
};

/** Currents in mA, voltages in V.
 *  I1: F→A, I2: B→A, I3: D→A (arrows on the board, all into node A).
 *  Uxy = φx − φy.
 */
export function ladder(us1: number, us2: number): Branch {
  const { r1, r2, r3, r4, r5 } = R;
  const A = [
    [1 / r1 + 1 / r2 + 1 / r3, -1 / r2, -1 / r3],
    [-1 / r3, -1 / r5, 1 / r3 + 1 / r4 + 1 / r5],
    [-1 / r2, 1 / r2 + 1 / r5, -1 / r5],
  ];
  const b = [us1 / r1 + us2 / r2, 0, -us2 / r2];
  const [va, vc, vd] = solveLinear(A, b);
  const vb = vc! + us2;
  const i1 = ((us1 - va!) / r1) * 1000;
  const i2 = ((vb - va!) / r2) * 1000;
  const i3 = ((vd! - va!) / r3) * 1000;
  return {
    us1,
    us2,
    i1,
    i2,
    i3,
    ufa: us1 - va!,
    uab: va! - vb,
    uad: va! - vd!,
    ude: vd!,
    ucd: vc! - vd!,
    va: va!,
    vb,
    vc: vc!,
    vd: vd!,
  };
}

/** 1N4007 replaces R3. Anode at A, cathode at D, Vf = 0.7 V when forward. */
export function ladderDiode(us1: number, us2: number, vf = 0.7): Branch {
  const { r1, r2, r4, r5 } = R;
  const M = [
    [1 / r1 + 1 / r2, -1 / r2, 0, 1],
    [0, -1 / r5, 1 / r4 + 1 / r5, -1],
    [-1 / r2, 1 / r2 + 1 / r5, -1 / r5, 0],
    [1, 0, -1, 0],
  ];
  const b = [us1 / r1 + us2 / r2, 0, -us2 / r2, vf];
  const [va, vc, vd, id] = solveLinear(M, b);
  const vb = vc! + us2;
  const i1 = ((us1 - va!) / r1) * 1000;
  const i2 = ((vb - va!) / r2) * 1000;
  const i3 = -id! * 1000;
  return {
    us1,
    us2,
    i1,
    i2,
    i3,
    ufa: us1 - va!,
    uab: va! - vb,
    uad: va! - vd!,
    ude: vd!,
    ucd: vc! - vd!,
    va: va!,
    vb,
    vc: vc!,
    vd: vd!,
  };
}

export function kcl(b: Branch): number {
  return b.i1 + b.i2 + b.i3;
}

/** Loop A-D-E-F-A: UAD + UDE − US1 + UFA */
export function kvlLeft(b: Branch): number {
  return b.uad + b.ude - b.us1 + b.ufa;
}

/** Loop A-B-C-D-A: UAB + US2 + UCD − UAD */
export function kvlRight(b: Branch): number {
  return b.uab + b.us2 + b.ucd - b.uad;
}

export function resistorPowerMW(iMilli: number, ohms: number): number {
  const i = iMilli / 1000;
  return i * i * ohms * 1000;
}

export type ThevPoint = { rl: number; u: number; i: number };

export type ThevResult = {
  uoc: number;
  iscMa: number;
  rs: number;
  uFromUs: number;
  uFromIs: number;
  points: ThevPoint[];
  eqPoints: ThevPoint[];
};

function thevPort(us: number, isAmp: number, mode: "oc" | "sc" | number): { u: number; iMa: number } {
  const M = [
    [1 / 10 + 1 / 330 + 1 / 510, -1 / 330, -1 / 510, 0],
    [-1 / 330, 1 / 330 + 1 / 510, 0, -1 / 510],
    [-1 / 510, 0, 1 / 510, 0],
    [0, 0, 0, 0],
  ];
  const v1 = -us;
  const rhs = [v1 / 10, isAmp, -isAmp, 0];
  if (mode === "oc") {
    M[3] = [0, -1, 0, 1];
  } else if (mode === "sc") {
    M[3] = [0, 0, 0, 1];
  } else {
    M[3] = [0, -1 / 510, 0, 1 / 510 + 1 / mode];
  }
  const [, v3, , vp] = solveLinear(M, rhs);
  if (mode === "oc") return { u: vp!, iMa: 0 };
  if (mode === "sc") return { u: 0, iMa: ((v3! - vp!) / 510) * 1000 };
  return { u: vp!, iMa: (vp! / mode) * 1000 };
}

export const LOAD_OHMS = [990, 900, 800, 700, 600, 500, 400, 300, 200, 100];

export function thevenin(us = 12, isMa = 20): ThevResult {
  const isAmp = isMa / 1000;
  const oc = thevPort(us, isAmp, "oc");
  const sc = thevPort(us, isAmp, "sc");
  const rs = oc.u / (sc.iMa / 1000);
  const points = LOAD_OHMS.map((rl) => {
    const p = thevPort(us, isAmp, rl);
    return { rl, u: p.u, i: p.iMa };
  });
  const eqPoints = LOAD_OHMS.map((rl) => {
    const u = (oc.u * rl) / (rl + rs);
    const i = (oc.u / (rl + rs)) * 1000;
    return { rl, u, i };
  });
  return {
    uoc: oc.u,
    iscMa: sc.iMa,
    rs,
    uFromUs: thevPort(us, 0, "oc").u,
    uFromIs: thevPort(0, isAmp, "oc").u,
    points,
    eqPoints,
  };
}

export type RlcPoint = { f: number; ur: number; ul: number; uc: number };

export function rlcDesign(L = 9e-3, C = 0.033e-6, Rser = 100, U = 1) {
  const f0 = 1 / (2 * Math.PI * Math.sqrt(L * C));
  const q = (2 * Math.PI * f0 * L) / Rser;
  const fl = f0 * (Math.sqrt(1 + 1 / (4 * q * q)) - 1 / (2 * q));
  const fh = f0 * (Math.sqrt(1 + 1 / (4 * q * q)) + 1 / (2 * q));
  const points: RlcPoint[] = [];
  for (let k = -7; k <= 7; k++) {
    const f = f0 + k * 500;
    const w = 2 * Math.PI * f;
    const x = w * L - 1 / (w * C);
    const z = Math.hypot(Rser, x);
    const i = U / z;
    points.push({ f, ur: i * Rser, ul: i * w * L, uc: i / (w * C) });
  }
  return { f0, q, fl, fh, bw: fh - fl, ulc: q * U, points, U, L, C, Rser };
}

type Cx = { re: number; im: number };
const c = (re: number, im = 0): Cx => ({ re, im });
const cadd = (a: Cx, b: Cx) => c(a.re + b.re, a.im + b.im);
const csub = (a: Cx, b: Cx) => c(a.re - b.re, a.im - b.im);
const cabs = (a: Cx) => Math.hypot(a.re, a.im);
const cscale = (a: Cx, k: number) => c(a.re * k, a.im * k);

export type PhaseRow = {
  label: string;
  neutral: boolean;
  lamps: string;
  ua: number;
  ub: number;
  uc: number;
  ia: number;
  ib: number;
  ic: number;
  in: number | null;
  unn: number | null;
  bright: string;
};

function brightness(volts: number, open: boolean): string {
  if (open || volts < 1) return "不亮";
  if (volts < 90) return "很暗";
  if (volts < 150) return "偏暗";
  if (volts < 190) return "较亮";
  return "正常明亮";
}

export function threePhase(watt = 25, bulbVolt = 220) {
  const rlamp = (bulbVolt * bulbVolt) / watt;
  const up = 220 / Math.sqrt(3);
  const van = c(up, 0);
  const vbn = c(up * Math.cos((-2 * Math.PI) / 3), up * Math.sin((-2 * Math.PI) / 3));
  const vcn = c(up * Math.cos((2 * Math.PI) / 3), up * Math.sin((2 * Math.PI) / 3));
  const src = { A: van, B: vbn, C: vcn };

  function star(
    label: string,
    counts: { A: number | null; B: number | null; C: number | null },
    neutral: boolean,
    short: "A" | "B" | "C" | null,
  ): PhaseRow {
    const rad: Record<"A" | "B" | "C", number | null> = { A: null, B: null, C: null };
    (["A", "B", "C"] as const).forEach((p) => {
      const n = counts[p];
      if (short === p) rad[p] = 0;
      else if (n == null) rad[p] = null;
      else rad[p] = rlamp / n;
    });
    let vn = c(0, 0);
    if (neutral && !short) {
      vn = c(0, 0);
    } else if (short) {
      vn = src[short];
    } else {
      let num = c(0, 0);
      let den = 0;
      (["A", "B", "C"] as const).forEach((p) => {
        const r = rad[p];
        if (r == null || r === 0) return;
        num = cadd(num, cscale(src[p], 1 / r));
        den += 1 / r;
      });
      vn = cscale(num, 1 / den);
    }
    const I: Record<"A" | "B" | "C", Cx> = { A: c(0), B: c(0), C: c(0) };
    const U: Record<"A" | "B" | "C", number> = { A: 0, B: 0, C: 0 };
    (["A", "B", "C"] as const).forEach((p) => {
      const uv = csub(src[p], vn);
      U[p] = short === p ? 0 : cabs(uv);
      const r = rad[p];
      if (short === p) I[p] = c(0);
      else if (r == null) I[p] = c(0);
      else I[p] = cscale(uv, 1 / r);
    });
    if (short) {
      let others = c(0, 0);
      (["A", "B", "C"] as const).forEach((p) => {
        if (p !== short) others = cadd(others, I[p]);
      });
      I[short] = cscale(others, -1);
    }
    let inAmp: number | null = null;
    if (neutral && !short) {
      inAmp = cabs(cadd(cadd(I.A, I.B), I.C));
    }
    const open = {
      A: counts.A == null && short !== "A",
      B: counts.B == null && short !== "B",
      C: counts.C == null && short !== "C",
    };
    const bright = (["A", "B", "C"] as const)
      .map((p) => {
        if (short === p) return `${p}相短路不亮`;
        return `${p}${brightness(U[p], open[p])}`;
      })
      .join("，");
    const lampText = (["A", "B", "C"] as const)
      .map((p) => (short === p ? "短路" : counts[p] == null ? "断开" : String(counts[p])))
      .join(" / ");
    return {
      label,
      neutral,
      lamps: lampText,
      ua: U.A,
      ub: U.B,
      uc: U.C,
      ia: cabs(I.A),
      ib: cabs(I.B),
      ic: cabs(I.C),
      in: inAmp,
      unn: neutral && !short ? 0 : cabs(vn),
      bright,
    };
  }

  const rows: PhaseRow[] = [
    star("有中线 · 对称", { A: 1, B: 1, C: 1 }, true, null),
    star("有中线 · 不对称", { A: 1, B: 2, C: 1 }, true, null),
    star("有中线 · B 断开", { A: 1, B: null, C: 2 }, true, null),
    star("无中线 · B 断开", { A: 1, B: null, C: 2 }, false, null),
    star("无中线 · 不对称", { A: 1, B: 2, C: 1 }, false, null),
    star("无中线 · 对称", { A: 1, B: 1, C: 1 }, false, null),
    star("无中线 · B 短路", { A: 1, B: 1, C: 3 }, false, "B"),
  ];

  function delta(ab: number, bc: number, ca: number) {
    const uab = csub(van, vbn);
    const ubc = csub(vbn, vcn);
    const uca = csub(vcn, van);
    const iab = cscale(uab, ab / rlamp);
    const ibc = cscale(ubc, bc / rlamp);
    const ica = cscale(uca, ca / rlamp);
    const ia = csub(iab, ica);
    const ib = csub(ibc, iab);
    const ic = csub(ica, ibc);
    return {
      ab,
      bc,
      ca,
      uab: cabs(uab),
      ubc: cabs(ubc),
      uca: cabs(uca),
      ia: cabs(ia),
      ib: cabs(ib),
      ic: cabs(ic),
      iab: cabs(iab),
      ibc: cabs(ibc),
      ica: cabs(ica),
    };
  }

  return { rlamp, up, rows, d111: delta(1, 1, 1), d121: delta(1, 2, 1), watt, bulbVolt };
}

export const exp1 = ladder(6, 12);
export const supRows = [
  { name: "US1 单独作用", ...ladder(12, 0) },
  { name: "US2 单独作用", ...ladder(0, 6) },
  { name: "US1、US2 共同作用", ...ladder(12, 6) },
  { name: "US2 单独作用（齐次）", ...ladder(0, 12) },
];
export const dioRows = [
  { name: "US1 单独作用", ...ladderDiode(12, 0) },
  { name: "US2 单独作用", ...ladderDiode(0, 6) },
  { name: "US1、US2 共同作用", ...ladderDiode(12, 6) },
  { name: "US2 单独作用（齐次）", ...ladderDiode(0, 12) },
];
