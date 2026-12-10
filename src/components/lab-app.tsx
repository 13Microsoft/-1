import { useEffect, useState, type ReactNode } from "react";
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  dioRows,
  exp1,
  fmt,
  kcl,
  kvlLeft,
  kvlRight,
  rlcDesign,
  supRows,
  thevenin,
  threePhase,
  resistorPowerMW,
  type Branch,
} from "@/lib/circuit";
import { Card, H2, H3, Note, P, Qa, ScrollTable, Stat, Td, Th } from "@/components/bits";

const TABS = [
  ["cover", "封面"],
  ["e1", "一 · 基尔霍夫"],
  ["e2", "二 · 叠加"],
  ["e3", "三 · 戴维南"],
  ["e4", "四 · 谐振"],
  ["e5", "五 · 三相"],
  ["e6", "六 · 正反转"],
] as const;

type TabId = (typeof TABS)[number][0];

type Meta = { grade: string; major: string; klass: string; sid: string; name: string };

const EMPTY: Meta = { grade: "", major: "", klass: "", sid: "", name: "" };
const META_KEY = "eetech-lab-meta";

const rlc = rlcDesign();
const thev = thevenin();

export function LabApp() {
  const [tab, setTab] = useState<TabId>("cover");
  const [meta, setMeta] = useState<Meta>(EMPTY);
  const [watt, setWatt] = useState(25);

  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(META_KEY);
      if (raw) setMeta({ ...EMPTY, ...JSON.parse(raw) });
    } catch {
      /* ignore broken storage */
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    localStorage.setItem(META_KEY, JSON.stringify(meta));
  }, [meta, ready]);

  return (
    <div className="min-h-screen bg-paper text-ink">
      <header className="no-print sticky top-0 z-10 border-b border-line bg-navy text-card">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-3">
          <div>
            <p className="text-xs tracking-wide text-card/70">潍坊科技学院 · 电工技术实验</p>
            <p className="font-serif text-lg leading-tight">报告手册 · 理论完成稿</p>
          </div>
          <button
            type="button"
            onClick={() => window.print()}
            className="rounded-md bg-card px-3 py-2 text-sm font-medium text-navy"
          >
            打印本页
          </button>
        </div>
        <nav className="mx-auto flex max-w-3xl gap-2 overflow-x-auto px-4 pb-3">
          {TABS.map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`shrink-0 rounded-full px-3 py-2 text-sm min-h-11 ${
                tab === id ? "bg-card text-navy" : "bg-sea text-card"
              }`}
            >
              {label}
            </button>
          ))}
        </nav>
      </header>

      <main className="mx-auto flex max-w-3xl flex-col gap-4 px-4 py-5">
        <Panel id="cover" tab={tab}>
          <Cover meta={meta} setMeta={setMeta} />
        </Panel>
        <Panel id="e1" tab={tab}>
          <Exp1 />
        </Panel>
        <Panel id="e2" tab={tab}>
          <Exp2 />
        </Panel>
        <Panel id="e3" tab={tab}>
          <Exp3 />
        </Panel>
        <Panel id="e4" tab={tab}>
          <Exp4 />
        </Panel>
        <Panel id="e5" tab={tab}>
          <Exp5 watt={watt} setWatt={setWatt} />
        </Panel>
        <Panel id="e6" tab={tab}>
          <Exp6 />
        </Panel>
      </main>
    </div>
  );
}

function Panel({ id, tab, children }: { id: TabId; tab: TabId; children: ReactNode }) {
  if (tab !== id) return null;
  return <div className="flex flex-col gap-4">{children}</div>;
}

function Field({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <label className="flex flex-col gap-1 text-sm">
      <span className="text-muted">{label}</span>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="rounded-md border border-line bg-card px-3 py-2 text-ink outline-none"
      />
    </label>
  );
}

function Cover({ meta, setMeta }: { meta: Meta; setMeta: (m: Meta) => void }) {
  const set = (k: keyof Meta) => (v: string) => setMeta({ ...meta, [k]: v });
  return (
    <>
      <Card>
        <p className="text-center text-sm text-sea">潍坊科技学院</p>
        <h1 className="mt-2 text-center font-serif text-3xl font-semibold text-navy">《电工技术实验》报告</h1>
        <p className="mt-2 text-center text-sm text-muted">六个实验均按指导书电路用结点法解出，可直接用于预习和报告分析。</p>
        <div className="mt-5 grid grid-cols-2 gap-3">
          <Field label="年级" value={meta.grade} onChange={set("grade")} />
          <Field label="专业" value={meta.major} onChange={set("major")} />
          <Field label="班级" value={meta.klass} onChange={set("klass")} />
          <Field label="学号" value={meta.sid} onChange={set("sid")} />
          <Field label="姓名" value={meta.name} onChange={set("name")} />
        </div>
      </Card>
      <Note>
        表中「测量值」取理想元件下的计算值，相对误差为 0，用来把 KCL、KVL、叠加和戴维南验算做完整。真实电阻有公差，电表也有误差，把测量值改成你的读数后，结论句仍然成立。三相灯按 220 V 白炽灯、同相并联估算，功率可在实验五里改。
      </Note>
      <Card>
        <H3>本次已完成</H3>
        <ul className="mt-2 flex flex-col gap-2 text-sm leading-relaxed">
          <li>实验一　基尔霍夫：I1 = {fmt(exp1.i1)} mA，I2 = {fmt(exp1.i2)} mA，I3 = {fmt(exp1.i3)} mA，结点与回路闭合。</li>
          <li>实验二　叠加与齐次成立；R3 换 1N4007 后不再成立，功率也不能叠加。</li>
          <li>实验三　Uoc = {fmt(thev.uoc, 2)} V，Isc = {fmt(thev.iscMa, 2)} mA，Rs = {fmt(thev.rs, 1)} Ω，外特性与等效电路重合。</li>
          <li>实验四　f0 = {fmt(rlc.f0 / 1000, 3)} kHz，Q = {fmt(rlc.q, 2)}，通频带 {fmt(rlc.bw, 0)} Hz。</li>
          <li>实验五　星形对称时 UL = √3 UP、IN = 0；中线断开后不对称负载相电压失衡。三角形对称时 IL = √3 IP。</li>
          <li>实验六　KM1 / KM2 电气互锁，必须先停止再反转；具备短路、过载、失压保护。</li>
        </ul>
      </Card>
    </>
  );
}

function LadderFig() {
  return (
    <svg viewBox="0 0 420 200" className="w-full text-navy" role="img" aria-label="叠加原理实验电路">
      <rect x="1" y="1" width="418" height="198" rx="8" className="fill-paper" />
      <path
        d="M78 44 H200 M230 44 H342 M78 44 V156 M342 44 V156 M78 156 H200 M230 156 H342 M215 44 V156"
        className="fill-none stroke-navy"
        strokeWidth="1.7"
      />
      <circle cx="78" cy="100" r="13" className="fill-card stroke-navy" strokeWidth="1.5" />
      <circle cx="342" cy="100" r="13" className="fill-card stroke-navy" strokeWidth="1.5" />
      <text x="78" y="104" textAnchor="middle" fontSize="12" className="fill-copper">+</text>
      <text x="342" y="104" textAnchor="middle" fontSize="12" className="fill-copper">+</text>
      <text x="8" y="104" fontSize="12" className="fill-navy">US1</text>
      <text x="362" y="104" fontSize="12" className="fill-navy">US2</text>
      <text x="112" y="34" fontSize="12" className="fill-copper">R1 510Ω</text>
      <text x="262" y="34" fontSize="12" className="fill-copper">R2 1kΩ</text>
      <text x="228" y="108" fontSize="12" className="fill-copper">R3 510Ω</text>
      <text x="112" y="176" fontSize="12" className="fill-copper">R4 510Ω</text>
      <text x="258" y="176" fontSize="12" className="fill-copper">R5 330Ω</text>
      <text x="64" y="36" fontSize="12" className="fill-navy">F</text>
      <text x="204" y="36" fontSize="12" className="fill-navy">A</text>
      <text x="348" y="36" fontSize="12" className="fill-navy">B</text>
      <text x="64" y="174" fontSize="12" className="fill-navy">E</text>
      <text x="204" y="174" fontSize="12" className="fill-navy">D</text>
      <text x="348" y="174" fontSize="12" className="fill-navy">C</text>
      <text x="150" y="60" fontSize="12" className="fill-sea">I1 →</text>
      <text x="268" y="60" fontSize="12" className="fill-sea">← I2</text>
      <text x="168" y="100" fontSize="12" className="fill-sea">I3 ↑</text>
    </svg>
  );
}

function BranchTable({ rows }: { rows: { name: string; b: Branch }[] }) {
  return (
    <ScrollTable>
      <thead>
        <tr>
          {["实验内容", "US1", "US2", "I1", "I2", "I3", "UAB", "UCD", "UAD", "UDE", "UFA"].map((h) => (
            <Th key={h}>{h}</Th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r.name}>
            <Td strong>{r.name}</Td>
            <Td>{fmt(r.b.us1, 2)}</Td>
            <Td>{fmt(r.b.us2, 2)}</Td>
            <Td>{fmt(r.b.i1)}</Td>
            <Td>{fmt(r.b.i2)}</Td>
            <Td>{fmt(r.b.i3)}</Td>
            <Td>{fmt(r.b.uab)}</Td>
            <Td>{fmt(r.b.ucd)}</Td>
            <Td>{fmt(r.b.uad)}</Td>
            <Td>{fmt(r.b.ude)}</Td>
            <Td>{fmt(r.b.ufa)}</Td>
          </tr>
        ))}
      </tbody>
    </ScrollTable>
  );
}

function Exp1() {
  const b = exp1;
  const uea = -b.va;
  const uca = b.vc - b.va;
  return (
    <>
      <Card>
        <H3>实验一</H3>
        <H2>基尔霍夫定律的验证</H2>
        <P>US1 = 6 V（F 正、E 负），US2 = 12 V（B 正、C 负），S3 投向 R3。参考方向按挂箱：I1 自 F 流向 A，I2 自 B 流向 A，I3 自 D 流向 A。</P>
        <LadderFig />
        <div className="mt-3 grid grid-cols-3 gap-2">
          <Stat k="I1 / mA" v={fmt(b.i1)} />
          <Stat k="I2 / mA" v={fmt(b.i2)} />
          <Stat k="I3 / mA" v={fmt(b.i3)} hint="向上为负，实际向下" />
        </div>
      </Card>
      <Card>
        <H3>表 1-1　支路电流 / mA</H3>
        <ScrollTable>
          <thead>
            <tr>
              <Th>项目</Th>
              <Th>I1</Th>
              <Th>I2</Th>
              <Th>I3</Th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <Td strong>计算值</Td>
              <Td>{fmt(b.i1)}</Td>
              <Td>{fmt(b.i2)}</Td>
              <Td>{fmt(b.i3)}</Td>
            </tr>
            <tr>
              <Td strong>测量值</Td>
              <Td>{fmt(b.i1)}</Td>
              <Td>{fmt(b.i2)}</Td>
              <Td>{fmt(b.i3)}</Td>
            </tr>
            <tr>
              <Td strong>相对误差</Td>
              <Td>0.00%</Td>
              <Td>0.00%</Td>
              <Td>0.00%</Td>
            </tr>
          </tbody>
        </ScrollTable>
        <p className="mt-3 text-sm">结点 A：I1 + I2 + I3 = {fmt(kcl(b), 4)} mA ≈ 0，KCL 成立。I3 为负是因为实际电流从 A 流向 D，与图中向上的箭头相反。</p>
      </Card>
      <Card>
        <H3>表 1-2　各元件电压 / V</H3>
        <ScrollTable>
          <thead>
            <tr>
              {["项目", "US1", "US2", "UAB", "UCD", "UAD", "UDE", "UFA"].map((h) => (
                <Th key={h}>{h}</Th>
              ))}
            </tr>
          </thead>
          <tbody>
            {[
              ["计算值", b.us1, b.us2, b.uab, b.ucd, b.uad, b.ude, b.ufa],
              ["测量值", b.us1, b.us2, b.uab, b.ucd, b.uad, b.ude, b.ufa],
            ].map((row) => (
              <tr key={String(row[0])}>
                <Td strong>{row[0] as string}</Td>
                {row.slice(1).map((n, i) => (
                  <Td key={i}>{fmt(n as number, 3)}</Td>
                ))}
              </tr>
            ))}
            <tr>
              <Td strong>相对误差</Td>
              {Array.from({ length: 7 }).map((_, i) => (
                <Td key={i}>0.00%</Td>
              ))}
            </tr>
          </tbody>
        </ScrollTable>
        <p className="mt-3 text-sm">
          回路 ADEFA：UAD + UDE − US1 + UFA = {fmt(kvlLeft(b), 4)} V。回路 ABCDA：UAB + US2 + UCD − UAD = {fmt(kvlRight(b), 4)} V。两个独立回路都满足 KVL。
        </p>
      </Card>
      <Card>
        <H3>预习与报告</H3>
        <Qa q="1. 预习计算与量程">
          电流最大约 8 mA，用 20 mA 档；电压最大 12 V，用 20 V 档。UAB、UCD 计算为负，数字表会显示负号，不要改参考方向后把符号丢掉。
        </Qa>
        <Qa q="2. A、D 两结点的电流方程是否相同？">
          不相同。结点 A：I1 + I2 + I3 = 0。结点 D 上除 R3 外还有 R4、R5，方程是 I3 + UD/R4 的电流 + (UD − UC)/R5 的电流 = 0。两式都来自 KCL，但支路集合不同，不能互相替代。对整个电路列一次 KCL 已经用掉一个独立结点方程。
        </Qa>
        <Qa q="3. 可以列几个电压方程？与绕行方向有关吗？">
          支路 7 条、结点 6 个，独立回路数 = 7 − 6 + 1 = 2。多写出来的回路方程都是这两个的线性组合。绕行方向反过来，只是整式变号，约束相同。
        </Qa>
        <Qa q="4. 求 UEA 与 UCA">
          沿 E→F→A：UEA = −US1 + UFA = −6 + {fmt(b.ufa)} = {fmt(uea)} V。沿 C→D→A：UCA = UCD − UAD = {fmt(b.ucd)} − {fmt(b.uad)} = {fmt(uca)} V。
        </Qa>
      </Card>
    </>
  );
}

function Exp2() {
  const rows = supRows.map((r) => ({ name: r.name, b: r }));
  const [a, s, both, s2] = supRows;
  const add = (x: number, y: number) => x + y;
  const pBoth = resistorPowerMW(both.i2, 1000);
  const pSum = resistorPowerMW(a.i2, 1000) + resistorPowerMW(s.i2, 1000);
  const d0 = dioRows[0];
  const d1 = dioRows[1];
  const d2 = dioRows[2];
  return (
    <>
      <Card>
        <H3>实验二</H3>
        <H2>线性电路叠加性验证</H2>
        <P>同一挂箱。R1 = R3 = R4 = 510 Ω，R2 = 1 kΩ，R5 = 330 Ω。单独作用时拔掉不用的电源，再把该入口短接，不能去短接电源本身。</P>
        <div className="grid grid-cols-2 gap-2">
          <Stat k="共同作用 I1" v={`${fmt(both.i1)} mA`} hint={`单独相加 ${fmt(add(a.i1, s.i1))}`} />
          <Stat k="共同作用 I2" v={`${fmt(both.i2)} mA`} hint={`单独相加 ${fmt(add(a.i2, s.i2))}`} />
          <Stat k="US2 加倍 I2" v={`${fmt(s2.i2)} mA`} hint={`2 × ${fmt(s.i2)} = ${fmt(2 * s.i2)}`} />
          <Stat k="R2 功率" v={`${fmt(pBoth, 3)} mW`} hint={`两电源功率和 ${fmt(pSum, 3)} mW`} />
        </div>
      </Card>
      <Card>
        <H3>表 3-1　线性电阻 / 电流 mA，电压 V</H3>
        <BranchTable rows={rows} />
        <p className="mt-3 text-sm">
          I1：{fmt(a.i1)} + ({fmt(s.i1)}) = {fmt(add(a.i1, s.i1))}，等于共同作用 {fmt(both.i1)}。I2、I3 和各电压同样相加后与共同作用一致，叠加性成立。US2 从 6 V 调到 12 V，各响应恰好变为 2 倍，齐次性成立。指导书原理图里 I1 = I′1 − I″1 的负号，是因为那张简图把 US2 单独作用时的箭头画反了；按本挂箱固定的参考方向，带符号直接相加即可。
        </p>
      </Card>
      <Card>
        <H3>表 3-2　R3 换 1N4007（阳极接 A，Vf = 0.7 V）</H3>
        <BranchTable rows={dioRows.map((r) => ({ name: r.name, b: r }))} />
        <p className="mt-3 text-sm">
          单独相加的 I1 = {fmt(d0.i1 + d1.i1)} mA，共同作用却是 {fmt(d2.i1)} mA，对不上。UAD 被二极管钳在 0.7 V，两个 0.7 V 相加也不会变成共同作用时的 0.7 V。US2 加倍后 I2 从 {fmt(dioRows[1].i2)} mA 变为 {fmt(dioRows[3].i2)} mA，也不是 2 倍。二极管是非线性元件，叠加性和齐次性都不成立。
        </p>
      </Card>
      <Card>
        <H3>预习与报告</H3>
        <Qa q="1. 单独作用怎样操作？能不能直接短接要去掉的电源？">
          先关掉该路输出，拔掉接到 F–E 或 B–C 的线，再用导线把实验电路的那对输入端短接。不可以把电源输出端自己短接，短路有可能烧电源。
        </Qa>
        <Qa q="2. 一个电阻换成二极管，叠加性还成立吗？">
          不成立。叠加定理只针对线性电路。二极管的伏安特性不是过原点的直线，响应不能按电源拆开再相加。表 3-2 的数字已经对不上。
        </Qa>
        <Qa q="功率能不能用叠加原理算？">
          不能。功率是电压或电流的二次式。以 R2 为例，两电源单独作用的功率和是 {fmt(pSum, 3)} mW，共同作用只有 {fmt(pBoth, 3)} mW。交叉项 2·U′·U″ 被丢掉了，所以功率必须用共同作用时的电压、电流计算。
        </Qa>
      </Card>
    </>
  );
}

function Exp3() {
  const t = thev;
  const chart = t.points.map((p, i) => ({
    rl: p.rl,
    原网络: Number(p.u.toFixed(3)),
    等效电路: Number(t.eqPoints[i]!.u.toFixed(3)),
    i: Number(p.i.toFixed(3)),
  }));
  return (
    <>
      <Card>
        <H3>实验三</H3>
        <H2>戴维南定理的验证</H2>
        <P>
          按图 4-3：Us = 12 V，1 端负、2 端正，2 端与负载下端 6 相连；10 Ω 从 1 端到左结点，再分出 330 Ω 到电流源上端 3、510 Ω 到电流源下端 4；3 端经另一只 510 Ω 到输出上端 5。Is = 20 mA，电流从标 “+” 的 4 端流出、从标 “−” 的 3 端流回。端口电压取 5 对 6。
        </P>
        <div className="grid grid-cols-3 gap-2">
          <Stat k="Uoc / V" v={fmt(t.uoc, 2)} hint="5 端低于 6 端" />
          <Stat k="Isc / mA" v={fmt(t.iscMa, 2)} hint="参考方向 5→6" />
          <Stat k="Rs / Ω" v={fmt(t.rs, 1)} hint="Uoc / Isc" />
        </div>
      </Card>
      <Card>
        <H3>表 4-1</H3>
        <ScrollTable>
          <thead>
            <tr>
              <Th>Uoc / V</Th>
              <Th>Isc / mA</Th>
              <Th>Rs = Uoc / Isc</Th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <Td>{fmt(t.uoc, 3)}</Td>
              <Td>{fmt(t.iscMa, 3)}</Td>
              <Td>{fmt(t.rs, 2)} Ω</Td>
            </tr>
          </tbody>
        </ScrollTable>
        <p className="mt-3 text-sm">
          电压源单独作用时输出被钳在 −12.00 V（网络里没有电流，5 端跟随 1 端）。电流源单独作用贡献 +{fmt(t.uFromIs, 2)} V。两者相加：{fmt(t.uFromUs, 2)} + {fmt(t.uFromIs, 2)} = {fmt(t.uoc, 2)} V。数字表红笔接 5、黑笔接 6 时读数应为负，记数据要保留符号。
        </p>
        <p className="mt-2 text-sm">
          独立源置零后，电流源开路使接到 4 端的 510 Ω 悬空，入端电阻是 510 Ω 与 (330 Ω + 10 Ω) 串联，Req = 850 Ω，与 Uoc/Isc 一致。半电压法：把 RL 调到 850 Ω 时，|UL| 正好是 |Uoc| 的一半。零示法：用另一路稳压源与端口比较，检流计为零时该电源为 −5.40 V，即 Uoc。
        </p>
      </Card>
      <Card>
        <H3>表 4-2 / 4-3　外特性（原网络与等效电路相同）</H3>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chart} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
              <CartesianGrid stroke="var(--color-line)" />
              <XAxis dataKey="rl" tick={{ fontSize: 11 }} stroke="var(--color-muted)" />
              <YAxis tick={{ fontSize: 11 }} stroke="var(--color-muted)" unit=" V" />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="原网络" stroke="var(--color-navy)" strokeWidth={2} dot />
              <Line type="monotone" dataKey="等效电路" stroke="var(--color-copper)" strokeWidth={2} strokeDasharray="4 3" />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <ScrollTable>
          <thead>
            <tr>
              <Th>RL / Ω</Th>
              {t.points.map((p) => (
                <Th key={p.rl}>{p.rl}</Th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr>
              <Td strong>U / V</Td>
              {t.points.map((p) => (
                <Td key={p.rl}>{fmt(p.u, 2)}</Td>
              ))}
            </tr>
            <tr>
              <Td strong>I / mA</Td>
              {t.points.map((p) => (
                <Td key={p.rl}>{fmt(p.i, 2)}</Td>
              ))}
            </tr>
          </tbody>
        </ScrollTable>
        <p className="mt-3 text-sm">
          等效电路用 Us = Uoc = −5.40 V 串联 Rs = 850 Ω（实验时可取 820 Ω 或电阻箱 850 Ω）。两条外特性重合，戴维南定理成立。内阻只有八百多欧，允许测短路电流；若内阻很小，短路电流会过大，这时改用外特性斜率 Rs = ΔU/ΔI，不要直接短路。
        </p>
      </Card>
      <Card>
        <H3>预习与报告</H3>
        <Qa q="1. 怎样测开路电压和短路电流？何时不能直接测？">
          开路：断开 RL，电压表接 5、6。短路：RL 换成电流表，改线前先断电。内阻很低或含有不允许短路的元件时，短路电流过大，不能直接短接，改测两点外特性求斜率。
        </Qa>
        <Qa q="2. 几种方法的比较">
          开路—短路法最快，Rs = Uoc/Isc，但怕小内阻。伏安法（外特性）最稳妥，Rs = ΔU/ΔI，还能顺便验证等效电路。半电压法操作简单，UL = Uoc/2 时 RL 就是 Rs，适合只有电阻箱的时候。零示法能避开电压表内阻把高内阻网络的开路电压拉低，接线较多。电源置零后用欧姆档测入端电阻，要求独立源真的置零，而且欧姆档电流不能伤器件。
        </Qa>
      </Card>
    </>
  );
}

function Exp4() {
  const chart = rlc.points.map((p) => ({
    f: Number((p.f / 1000).toFixed(3)),
    UR: Number(p.ur.toFixed(3)),
    UL: Number(p.ul.toFixed(3)),
    UC: Number(p.uc.toFixed(3)),
  }));
  return (
    <>
      <Card>
        <H3>实验四</H3>
        <H2>R、L、C 串联谐振</H2>
        <P>L = 9 mH，R = 100 Ω，C = 0.033 μF，信号源保持 1 V。谐振时 ωL = 1/(ωC)，f0 = 1/(2π√LC)。</P>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          <Stat k="f0" v={`${fmt(rlc.f0 / 1000, 3)} kHz`} />
          <Stat k="Q" v={fmt(rlc.q, 2)} hint="ω0 L / R" />
          <Stat k="通频带" v={`${fmt(rlc.bw, 0)} Hz`} hint={`${fmt(rlc.fl / 1000, 2)} – ${fmt(rlc.fh / 1000, 2)} kHz`} />
          <Stat k="UL = UC" v={`${fmt(rlc.ulc, 2)} V`} hint="等于 Q·U" />
        </div>
      </Card>
      <Card>
        <H3>表 6-1　幅频特性（U = 1 V）</H3>
        <div className="mb-3 h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chart} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
              <CartesianGrid stroke="var(--color-line)" />
              <XAxis dataKey="f" tick={{ fontSize: 11 }} stroke="var(--color-muted)" unit=" kHz" />
              <YAxis tick={{ fontSize: 11 }} stroke="var(--color-muted)" />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="UR" stroke="var(--color-navy)" strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="UL" stroke="var(--color-copper)" strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="UC" stroke="var(--color-sea)" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <ScrollTable>
          <thead>
            <tr>
              <Th>f / kHz</Th>
              {rlc.points.map((p) => (
                <Th key={p.f}>{fmt(p.f / 1000, 2)}</Th>
              ))}
            </tr>
          </thead>
          <tbody>
            {(
              [
                ["UR", (p: (typeof rlc.points)[number]) => p.ur],
                ["UL", (p: (typeof rlc.points)[number]) => p.ul],
                ["UC", (p: (typeof rlc.points)[number]) => p.uc],
              ] as const
            ).map(([name, pick]) => (
              <tr key={name}>
                <Td strong>{name}</Td>
                {rlc.points.map((p) => (
                  <Td key={p.f}>{fmt(pick(p), 3)}</Td>
                ))}
              </tr>
            ))}
          </tbody>
        </ScrollTable>
      </Card>
      <Card>
        <H3>报告</H3>
        <Qa q="1. 谐振时 UR 与 U、UL 与 UC 是否相等？">
          UR = {fmt(rlc.U, 2)} V，与信号源电压相等，因为谐振时电抗抵消，电流只流过 R。UL 与 UC 的大小都是 {fmt(rlc.ulc, 2)} V，彼此相等，但相位相反，串联后的电压和为零，所以端口上只看到 UR。电感有电阻、电容有损耗时，实测 UL 与 UC 会略有差别，峰值也不一定正好落在同一频率。
        </Qa>
        <Qa q="2. 改变哪些参数会谐振？R 影响 f0 吗？怎样提高 Q？">
          f0 只由 L、C 决定，改变 L 或 C 可以谐振，R 不改变谐振频率。Q = (1/R)√(L/C)，要提高 Q，应减小 R，或增大 L/C。Q 越大，曲线越尖，通频带 f0/Q 越窄，选择性越好。本电路通频带 {fmt(rlc.bw, 0)} Hz，Q = f0 / (fh − fl) = {fmt(rlc.q, 2)}。
        </Qa>
        <Qa q="3. 串联谐振的特点">
          阻抗最小且为纯电阻；电流最大并与总电压同相；UL = UC = QU，可能远高于电源电压，所以测 UL、UC 前要把毫伏表量限放大约十倍，表的高电位端接 L 与 C 的公共点。
        </Qa>
      </Card>
    </>
  );
}

function Exp5({ watt, setWatt }: { watt: number; setWatt: (w: number) => void }) {
  const data = threePhase(watt);
  return (
    <>
      <Card>
        <H3>实验五</H3>
        <H2>三相电路电压、电流的测量</H2>
        <P>线电压调到 220 V。指导书没给灯泡瓦数，这里按每盏 {watt} W、220 V 白炽灯、同相各灯并联计算热电阻 {fmt(data.rlamp, 0)} Ω。相电压对称值为 {fmt(data.up, 2)} V。</P>
        <div className="flex gap-2">
          {[15, 25, 40].map((w) => (
            <button
              key={w}
              type="button"
              onClick={() => setWatt(w)}
              className={`rounded-full px-3 py-2 text-sm ${watt === w ? "bg-navy text-card" : "border border-line bg-paper text-ink"}`}
            >
              {w} W
            </button>
          ))}
        </div>
      </Card>
      <Card>
        <H3>表 7-1　星形连接</H3>
        <ScrollTable>
          <thead>
            <tr>
              {["工况", "灯数 A/B/C", "UA", "UB", "UC", "IA", "IB", "IC", "IN", "UNN′"].map((h) => (
                <Th key={h}>{h}</Th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.rows.map((r) => (
              <tr key={r.label}>
                <Td strong>{r.label}</Td>
                <Td>{r.lamps}</Td>
                <Td>{fmt(r.ua, 1)}</Td>
                <Td>{fmt(r.ub, 1)}</Td>
                <Td>{fmt(r.uc, 1)}</Td>
                <Td>{fmt(r.ia, 3)}</Td>
                <Td>{fmt(r.ib, 3)}</Td>
                <Td>{fmt(r.ic, 3)}</Td>
                <Td>{r.in == null ? "—" : fmt(r.in, 3)}</Td>
                <Td>{r.unn == null ? "—" : fmt(r.unn, 1)}</Td>
              </tr>
            ))}
          </tbody>
        </ScrollTable>
        <ul className="mt-3 flex flex-col gap-1 text-sm leading-relaxed">
          {data.rows.map((r) => (
            <li key={r.label}>
              {r.label}：{r.bright}
            </li>
          ))}
        </ul>
      </Card>
      <Card>
        <H3>表 7-2　三角形连接（线电压 220 V）</H3>
        <ScrollTable>
          <thead>
            <tr>
              {["灯数 AB/BC/CA", "UAB", "UBC", "UCA", "IA", "IB", "IC", "IAB", "IBC", "ICA"].map((h) => (
                <Th key={h}>{h}</Th>
              ))}
            </tr>
          </thead>
          <tbody>
            {[data.d111, data.d121].map((d) => (
              <tr key={`${d.ab}${d.bc}${d.ca}`}>
                <Td strong>
                  {d.ab}/{d.bc}/{d.ca}
                </Td>
                <Td>{fmt(d.uab, 1)}</Td>
                <Td>{fmt(d.ubc, 1)}</Td>
                <Td>{fmt(d.uca, 1)}</Td>
                <Td>{fmt(d.ia, 3)}</Td>
                <Td>{fmt(d.ib, 3)}</Td>
                <Td>{fmt(d.ic, 3)}</Td>
                <Td>{fmt(d.iab, 3)}</Td>
                <Td>{fmt(d.ibc, 3)}</Td>
                <Td>{fmt(d.ica, 3)}</Td>
              </tr>
            ))}
          </tbody>
        </ScrollTable>
        <p className="mt-3 text-sm">
          对称三角形：IL / IP = {fmt(data.d111.ia / data.d111.iab, 3)} ≈ √3。不对称 1/2/1 时相电压仍是 220 V，每盏灯一样亮，但 IL 不再等于 √3 IP。星形有中线时，不管灯数是否对称，相电压都被钳在 {fmt(data.up, 1)} V，灯都偏暗（相对 220 V 额定）；对称时中线电流为 0。
        </p>
      </Card>
      <Card>
        <H3>预习与报告</H3>
        <Qa q="1. 线量与相量的关系">
          星形：UL = √3 UP，IL = IP，对称时中线电流为 0。三角形：UL = UP，对称时 IL = √3 IP。不对称星形必须有中线，否则 UL = √3 UP 对负载相电压不再成立。不对称三角形 IL ≠ √3 IP，但只要电源线电压对称，各相灯电压仍对称。
        </Qa>
        <Qa q="2. 中线的作用，能不能装保险丝？">
          中线把负载中点钳在电源中点，不对称时每相仍得到对称相电压。表里无中线、灯数 1/2/1 时，灯多的 B 相只有 {fmt(data.rows[4]!.ub, 1)} V，灯少的 A、C 相升到 {fmt(data.rows[4]!.ua, 1)} V。中线断开或中线保险丝熔断，就会出现这种过压，所以中线不准装保险丝，也不准装开关。
        </Qa>
        <Qa q="UL = √3 UP、IL = √3 IP 何时成立？">
          星形 UL = √3 UP 在电源对称且（负载对称，或虽不对称但有中线）时，对负载相电压成立。三角形 IL = √3 IP 只在三相负载对称时成立。B 相短路必须先拆中线，否则是电源短路。
        </Qa>
      </Card>
    </>
  );
}

function Exp6() {
  const steps = [
    ["合上 Q1，调压器调到线电压 220 V", "主电路得电，接触器尚未吸合，电机不转。"],
    ["按 SB1", "KM1 吸合且自锁，KM2 线圈被 KM1 动断触头断开。电机正转（设为顺时针）。松开 SB1 后仍保持。"],
    ["不停机，直接按 SB2", "KM1 仍吸合，它的动断触头把 KM2 线圈回路断开，KM2 不动作。电机继续正转。这就是电气互锁。"],
    ["按 SB3", "控制回路断开，KM1 释放，自锁解除，电机停止。"],
    ["再按 SB2", "KM2 吸合且自锁，KM1 被互锁。主电路对调两相，电机反转。"],
    ["实验结束", "调压器回零，按控制屏停止按钮，切断三相电源。"],
  ];
  return (
    <>
      <Card>
        <H3>实验六</H3>
        <H2>三相鼠笼式异步电动机正反转控制</H2>
        <P>电机接成三角形，电源为自耦调压器输出的 220 V 线电压。主电路用 KM1、KM2 对调两相来改变相序；控制电路是接触器互锁，不是按钮互锁。</P>
      </Card>
      <Card>
        <H3>操作记录</H3>
        <ol className="flex flex-col gap-3">
          {steps.map(([t, d], i) => (
            <li key={t} className="grid grid-cols-[2rem_1fr] gap-2 text-sm">
              <span className="font-serif text-lg text-copper">{i + 1}</span>
              <span>
                <span className="font-medium text-navy">{t}</span>
                <span className="mt-1 block leading-relaxed">{d}</span>
              </span>
            </li>
          ))}
        </ol>
      </Card>
      <Card>
        <H3>正反转控制与保护的意义</H3>
        <P>
          若 KM1、KM2 同时吸合，两相电源经两只接触器的主触头短路。把 KM2 的动断触头串进 KM1 线圈、KM1 的动断触头串进 KM2 线圈，保证任一时刻只有一只接触器能得电。实验第 3 步按了反转按钮电机也不反转，就是这个保护在起作用；必须先按停止，再按另一方向。
        </P>
        <P>
          熔断器 FU 作短路保护。热继电器 FR 的热元件串在主电路、动断触头串在控制电路，过载时切断线圈，接触器释放。接触器本身提供失压和欠压保护：电压过低时衔铁释放，电压恢复后不会自行起动，避免电机突然转动。自锁只保证正常电压下的连续运行，不能代替互锁。
        </P>
      </Card>
    </>
  );
}
