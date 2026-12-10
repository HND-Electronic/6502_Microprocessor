(function () {
  const SCENARIOS = {
    brk: {
      mem: [
        { addr: "$0200", val: "$00", desc: "Opcode: BRK ($00)" },
        { addr: "$0201", val: "$EA", desc: "Padding / Signature Byte (Skipped)" },
        { addr: "$01FF", val: "$02", desc: "Stack: Pushed Return PCH ($02)" },
        { addr: "$01FE", val: "$02", desc: "Stack: Pushed Return PCL ($02)" },
        { addr: "$01FD", val: "$34", desc: "Stack: Pushed Status P (B=1, I=1)" },
        { addr: "$FFFE", val: "$00", desc: "IRQ/BRK Vector Low Byte (PCL)" },
        { addr: "$FFFF", val: "$04", desc: "IRQ/BRK Vector High Byte (PCH)" },
        { addr: "$0400", val: "$48", desc: "Interrupt Service Routine (ISR)" }
      ],
      cycles: [
        {
          title: "Cycle 1 of 7: Fetch Opcode $00 (BRK) from $0200",
          desc: "SYNC goes HIGH. PC ($0200) is driven onto AB0–AB15. Opcode $00 latches into DB Latch and routes to IR. PC increments to $0201.",
          regs: { PC: "$0201", A: "$10", X: "$00", Y: "$00", SP: "$FF", IR: "$00", DL: "$00", AB: "$0200", DB: "$00" },
          flags: [0,0,1,0,0,1,0,0],
          activeMem: "$0200",
          latchState: "LATCHING IN",
          aluActive: false,
          aluLabel: "IDLE",
          paths: [
            { d: "M 135 200 L 135 280", color: "#0284c7" },
            { d: "M 135 350 L 135 420 L 410 420", color: "#0f2942" },
            { d: "M 640 432 L 772 432 L 772 350", color: "#be123c" },
            { d: "M 740 285 L 740 86 L 732 86 L 732 130", color: "#0284c7" }
          ],
          la: { phi1: 1, phi2: 1, sync: 1, rw: 1, ab: "$0200", db: "$00" }
        },
        {
          title: "Cycle 2 of 7: Read Padding Byte at $0201 & Increment PC -> $0202",
          desc: "BRK is treated as a 2-byte instruction! CPU reads and discards the signature byte at $0201 while incrementing PC to $0202.",
          regs: { PC: "$0202", A: "$10", X: "$00", Y: "$00", SP: "$FF", IR: "$00", DL: "$EA", AB: "$0201", DB: "$EA" },
          flags: [0,0,1,0,0,1,0,0],
          activeMem: "$0201",
          latchState: "DUMMY READ",
          aluActive: false,
          aluLabel: "PC + 1 -> $0202",
          paths: [
            { d: "M 135 200 L 135 280", color: "#0284c7" },
            { d: "M 135 350 L 135 420 L 410 420", color: "#0f2942" },
            { d: "M 640 432 L 772 432 L 772 350", color: "#be123c" }
          ],
          la: { phi1: 1, phi2: 1, sync: 0, rw: 1, ab: "$0201", db: "$EA" }
        },
        {
          title: "Cycle 3 of 7: Push PCH ($02) onto Stack at $01FF (R/W=0) & SP -> $FE",
          desc: "R/W drops LOW (Write). High byte of PC ($02) writes to $01FF via DOR. V-notched ALU decrements SP ($FF -> $FE).",
          regs: { PC: "$0202", A: "$10", X: "$00", Y: "$00", SP: "$FE", IR: "$00", DL: "$02", AB: "$01FF", DB: "$02" },
          flags: [0,0,1,0,0,1,0,0],
          activeMem: "$01FF",
          latchState: "DRIVING OUT",
          aluActive: true,
          aluLabel: "SP - 1 -> $FE",
          paths: [
            { d: "M 135 130 L 135 62 L 740 62 L 740 285", color: "#0284c7" },
            { d: "M 772 350 L 772 432 L 640 432", color: "#be123c" },
            { d: "M 135 350 L 135 420 L 410 420", color: "#0f2942" },
            { d: "M 365 232 L 365 70 L 510 70 L 510 140", color: "#d97706" },
            { d: "M 555 285 L 555 325 L 430 325 L 430 78 L 385 78 L 385 232", color: "#0284c7" }
          ],
          la: { phi1: 1, phi2: 1, sync: 0, rw: 0, ab: "$01FF", db: "$02" }
        },
        {
          title: "Cycle 4 of 7: Push PCL ($02) onto Stack at $01FE (R/W=0) & SP -> $FD",
          desc: "R/W remains LOW (Write). Low byte of PC ($02) writes to $01FE via DOR. V-notched ALU decrements SP ($FE -> $FD).",
          regs: { PC: "$0202", A: "$10", X: "$00", Y: "$00", SP: "$FD", IR: "$00", DL: "$02", AB: "$01FE", DB: "$02" },
          flags: [0,0,1,0,0,1,0,0],
          activeMem: "$01FE",
          latchState: "DRIVING OUT",
          aluActive: true,
          aluLabel: "SP - 1 -> $FD",
          paths: [
            { d: "M 135 130 L 135 62 L 740 62 L 740 285", color: "#0284c7" },
            { d: "M 772 350 L 772 432 L 640 432", color: "#be123c" },
            { d: "M 135 350 L 135 420 L 410 420", color: "#0f2942" },
            { d: "M 365 232 L 365 70 L 510 70 L 510 140", color: "#d97706" },
            { d: "M 555 285 L 555 325 L 430 325 L 430 78 L 385 78 L 385 232", color: "#0284c7" }
          ],
          la: { phi1: 1, phi2: 1, sync: 0, rw: 0, ab: "$01FE", db: "$02" }
        },
        {
          title: "Cycle 5 of 7: Push Status P ($34 with B=1 Synthesized) to $01FD & SP -> $FC",
          desc: "Status Register P is pushed to $01FD with Break flag (bit 4, B=1) synthesized on the data bus ($34). ALU decrements SP ($FD -> $FC) and sets I=1.",
          regs: { PC: "$0202", A: "$10", X: "$00", Y: "$00", SP: "$FC", IR: "$00", DL: "$34", AB: "$01FD", DB: "$34" },
          flags: [0,0,1,1,0,1,0,0],
          activeMem: "$01FD",
          latchState: "DRIVING OUT",
          aluActive: true,
          aluLabel: "SP - 1 -> $FC",
          paths: [
            { d: "M 405 180 L 445 180 L 445 62 L 740 62 L 740 285", color: "#be123c" },
            { d: "M 772 350 L 772 432 L 640 432", color: "#be123c" },
            { d: "M 135 350 L 135 420 L 410 420", color: "#0f2942" },
            { d: "M 365 232 L 365 70 L 510 70 L 510 140", color: "#d97706" },
            { d: "M 555 285 L 555 325 L 430 325 L 430 78 L 385 78 L 385 232", color: "#0284c7" }
          ],
          la: { phi1: 1, phi2: 1, sync: 0, rw: 0, ab: "$01FD", db: "$34" }
        },
        {
          title: "Cycle 6 of 7: Fetch IRQ/BRK Vector Low Byte ($00) from $FFFE",
          desc: "R/W returns HIGH (Read). Address Bus drives $FFFE; vector low byte $00 latches into DB Latch.",
          regs: { PC: "$0202", A: "$10", X: "$00", Y: "$00", SP: "$FC", IR: "$00", DL: "$00", AB: "$FFFE", DB: "$00" },
          flags: [0,0,1,0,0,1,0,0],
          activeMem: "$FFFE",
          latchState: "LATCHING IN",
          aluActive: false,
          aluLabel: "IDLE",
          paths: [
            { d: "M 135 350 L 135 420 L 410 420", color: "#0f2942" },
            { d: "M 640 432 L 772 432 L 772 350", color: "#be123c" }
          ],
          la: { phi1: 1, phi2: 1, sync: 0, rw: 1, ab: "$FFFE", db: "$00" }
        },
        {
          title: "Cycle 7 of 7: Fetch Vector High ($04) from $FFFF & Jump to ISR ($0400)",
          desc: "Address Bus drives $FFFF; vector high byte $04 is read while $00 loads into PCL, jumping PC to the Interrupt Service Routine at $0400.",
          regs: { PC: "$0400", A: "$10", X: "$00", Y: "$00", SP: "$FC", IR: "$00", DL: "$04", AB: "$FFFF", DB: "$04" },
          flags: [0,0,1,0,0,1,0,0],
          activeMem: "$FFFF",
          latchState: "LATCHING IN",
          aluActive: false,
          aluLabel: "IDLE",
          paths: [
            { d: "M 135 350 L 135 420 L 410 420", color: "#0f2942" },
            { d: "M 640 432 L 772 432 L 772 350", color: "#be123c" },
            { d: "M 740 285 L 740 78 L 165 78 L 165 130", color: "#0284c7" }
          ],
          la: { phi1: 1, phi2: 1, sync: 0, rw: 1, ab: "$FFFF", db: "$04" }
        }
      ]
    },
    rti: {
      mem: [
        { addr: "$040A", val: "$40", desc: "Opcode: RTI ($40)" },
        { addr: "$040B", val: "$EA", desc: "Next Byte (Dummy Read)" },
        { addr: "$01FC", val: "$XX", desc: "Empty Stack Slot (Dummy Read)" },
        { addr: "$01FD", val: "$30", desc: "Stack: Saved Status Register P ($30)" },
        { addr: "$01FE", val: "$02", desc: "Stack: Saved Return PCL ($02)" },
        { addr: "$01FF", val: "$02", desc: "Stack: Saved Return PCH ($02)" }
      ],
      cycles: [
        {
          title: "Cycle 1 of 6: Fetch Opcode $40 (RTI) from $040A",
          desc: "SYNC goes HIGH. PC ($040A) is placed on AB0–AB15. Opcode $40 latches into DB Latch and routes to IR. PC increments to $040B.",
          regs: { PC: "$040B", A: "$10", X: "$00", Y: "$00", SP: "$FC", IR: "$40", DL: "$40", AB: "$040A", DB: "$40" },
          flags: [0,0,1,0,0,1,0,0],
          activeMem: "$040A",
          latchState: "LATCHING IN",
          aluActive: false,
          aluLabel: "IDLE",
          paths: [
            { d: "M 135 200 L 135 280", color: "#0284c7" },
            { d: "M 135 350 L 135 420 L 410 420", color: "#0f2942" },
            { d: "M 640 432 L 772 432 L 772 350", color: "#be123c" },
            { d: "M 740 285 L 740 86 L 732 86 L 732 130", color: "#0284c7" }
          ],
          la: { phi1: 1, phi2: 1, sync: 1, rw: 1, ab: "$040A", db: "$40" }
        },
        {
          title: "Cycle 2 of 6: Dummy Read at $040B & Load $01FC into Address Buffer",
          desc: "CPU performs a dummy read at $040B while loading Page 1 ($01) and SP ($FC) into the Address Buffer ($01FC).",
          regs: { PC: "$040B", A: "$10", X: "$00", Y: "$00", SP: "$FC", IR: "$40", DL: "$EA", AB: "$01FC", DB: "$EA" },
          flags: [0,0,1,0,0,1,0,0],
          activeMem: "$040B",
          latchState: "DUMMY READ",
          aluActive: false,
          aluLabel: "IDLE",
          paths: [
            { d: "M 275 252 L 235 252 L 235 315 L 210 315", color: "#d97706" },
            { d: "M 135 350 L 135 420 L 410 420", color: "#0f2942" },
            { d: "M 640 432 L 772 432 L 772 350", color: "#be123c" }
          ],
          la: { phi1: 1, phi2: 1, sync: 0, rw: 1, ab: "$040B", db: "$EA" }
        },
        {
          title: "Cycle 3 of 6: Dummy Read at Empty Slot $01FC & Pre-Increment SP -> $FD",
          desc: "Empty-descending stack pre-increment: ALU increments SP ($FC -> $FD) while performing a dummy read at $01FC.",
          regs: { PC: "$040B", A: "$10", X: "$00", Y: "$00", SP: "$FD", IR: "$40", DL: "$XX", AB: "$01FC", DB: "$XX" },
          flags: [0,0,1,0,0,1,0,0],
          activeMem: "$01FC",
          latchState: "DUMMY READ",
          aluActive: true,
          aluLabel: "SP + 1 -> $FD",
          paths: [
            { d: "M 365 232 L 365 62 L 510 62 L 510 140", color: "#d97706" },
            { d: "M 555 285 L 555 325 L 430 325 L 430 70 L 385 70 L 385 232", color: "#0284c7" },
            { d: "M 135 350 L 135 420 L 410 420", color: "#0f2942" }
          ],
          la: { phi1: 1, phi2: 1, sync: 0, rw: 1, ab: "$01FC", db: "$XX" }
        },
        {
          title: "Cycle 4 of 6: Pull Status Register P ($30) from $01FD & SP -> $FE",
          desc: "Saved Status byte ($30) is read from $01FD into DB Latch and restored into Status Register P (clearing I=0, B ignored). ALU increments SP ($FD -> $FE).",
          regs: { PC: "$040B", A: "$10", X: "$00", Y: "$00", SP: "$FE", IR: "$40", DL: "$30", AB: "$01FD", DB: "$30" },
          flags: [0,0,1,0,0,0,0,0],
          activeMem: "$01FD",
          latchState: "LATCHING IN",
          aluActive: true,
          aluLabel: "SP + 1 -> $FE",
          paths: [
            { d: "M 135 350 L 135 420 L 410 420", color: "#0f2942" },
            { d: "M 640 432 L 772 432 L 772 350", color: "#be123c" },
            { d: "M 740 285 L 740 78 L 445 78 L 445 180 L 405 180", color: "#be123c" },
            { d: "M 365 232 L 365 62 L 510 62 L 510 140", color: "#d97706" },
            { d: "M 555 285 L 555 325 L 430 325 L 430 70 L 385 70 L 385 232", color: "#0284c7" }
          ],
          la: { phi1: 1, phi2: 1, sync: 0, rw: 1, ab: "$01FD", db: "$30" }
        },
        {
          title: "Cycle 5 of 6: Pull Return PCL ($02) from $01FE & SP -> $FF",
          desc: "Saved PCL ($02) is read from $01FE into DB Latch and loaded into PCL while ALU increments SP ($FE -> $FF).",
          regs: { PC: "$0402", A: "$10", X: "$00", Y: "$00", SP: "$FF", IR: "$40", DL: "$02", AB: "$01FE", DB: "$02" },
          flags: [0,0,1,0,0,0,0,0],
          activeMem: "$01FE",
          latchState: "LATCHING IN",
          aluActive: true,
          aluLabel: "SP + 1 -> $FF",
          paths: [
            { d: "M 135 350 L 135 420 L 410 420", color: "#0f2942" },
            { d: "M 640 432 L 772 432 L 772 350", color: "#be123c" },
            { d: "M 740 285 L 740 78 L 165 78 L 165 130", color: "#0284c7" },
            { d: "M 365 232 L 365 62 L 510 62 L 510 140", color: "#d97706" },
            { d: "M 555 285 L 555 325 L 430 325 L 430 70 L 385 70 L 385 232", color: "#0284c7" }
          ],
          la: { phi1: 1, phi2: 1, sync: 0, rw: 1, ab: "$01FE", db: "$02" }
        },
        {
          title: "Cycle 6 of 6: Pull Return PCH ($02) from $01FF -> Exact PC = $0202",
          desc: "Saved PCH ($02) is read from $01FF into PCH. Unlike RTS, RTI does NOT add +1—PC is already exact at $0202!",
          regs: { PC: "$0202", A: "$10", X: "$00", Y: "$00", SP: "$FF", IR: "$40", DL: "$02", AB: "$01FF", DB: "$02" },
          flags: [0,0,1,0,0,0,0,0],
          activeMem: "$01FF",
          latchState: "LATCHING IN",
          aluActive: false,
          aluLabel: "EXACT PC",
          paths: [
            { d: "M 135 350 L 135 420 L 410 420", color: "#0f2942" },
            { d: "M 640 432 L 772 432 L 772 350", color: "#be123c" },
            { d: "M 740 285 L 740 78 L 165 78 L 165 130", color: "#0284c7" }
          ],
          la: { phi1: 1, phi2: 1, sync: 0, rw: 1, ab: "$01FF", db: "$02" }
        }
      ]
    }
  };

  let currentKey = "brk";
  let stepIndex = 0;
  let timer = null;

  const sel = document.getElementById("scenarioSelect");
  const btnPrev = document.getElementById("btnPrev");
  const btnNext = document.getElementById("btnNext");
  const btnAuto = document.getElementById("btnAuto");
  const btnReset = document.getElementById("btnReset");

  function renderArchSVG(step) {
    const r = step.regs;
    const aluStroke = step.aluActive ? "#d97706" : "#64748b";
    const aluFill = step.aluActive ? "#fef3c7" : "#f8fafc";
    const dlStroke = step.latchState ? "#be123c" : "#64748b";
    const dlFill = step.latchState ? "#ffe4e6" : "#f8fafc";

    const animPaths = step.paths
      .map(
        (p) =>
          `<path d="${p.d}" fill="none" stroke="${p.color}" stroke-width="3.5" stroke-dasharray="8,5" marker-end="url(#arr)">
             <animate attributeName="stroke-dashoffset" from="26" to="0" dur="0.75s" repeatCount="indefinite" />
           </path>`
      )
      .join("");

    document.getElementById("archContainer").innerHTML = `
      <svg viewBox="0 0 880 460" width="100%" height="auto" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <marker id="arr" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#0284c7" />
          </marker>
        </defs>
        <rect x="6" y="6" width="868" height="448" rx="8" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.5" />
        <text x="20" y="30" font-family="sans-serif" font-size="13" font-weight="bold" fill="#0f2942">MOS 6502 ORTHOGONAL DATA PATH — INTERRUPTS (BRK / RTI) &amp; VECTORING</text>

        <!-- Static Parallel Internal Data Bus Lanes (y=62, 70, 78, 86) -->
        <line x1="60" y1="62" x2="775" y2="62" stroke="#e2e8f0" stroke-width="2" />
        <line x1="60" y1="70" x2="775" y2="70" stroke="#e2e8f0" stroke-width="2" />
        <line x1="60" y1="78" x2="775" y2="78" stroke="#e2e8f0" stroke-width="2" />
        <line x1="60" y1="86" x2="775" y2="86" stroke="#e2e8f0" stroke-width="2" />
        <text x="415" y="52" font-family="sans-serif" font-size="11" font-weight="bold" text-anchor="middle" fill="#0284c7">INTERNAL 8-BIT DATA BUS (4 PARALLEL ORTHOGONAL LANES)</text>

        <!-- Program Counter -->
        <rect x="60" y="130" width="150" height="70" rx="6" fill="#f8fafc" stroke="#0f2942" stroke-width="2" />
        <text x="135" y="154" font-family="sans-serif" font-size="12" font-weight="bold" text-anchor="middle" fill="#0f2942">Program Counter</text>
        <text x="135" y="182" font-family="monospace" font-size="15" font-weight="bold" text-anchor="middle" fill="#0284c7">PC = ${r.PC}</text>

        <!-- Address Buffer -->
        <rect x="60" y="280" width="150" height="70" rx="6" fill="#f8fafc" stroke="#0f2942" stroke-width="2" />
        <text x="135" y="304" font-family="sans-serif" font-size="12" font-weight="bold" text-anchor="middle" fill="#0f2942">Address Buffer</text>
        <text x="135" y="330" font-family="monospace" font-size="14" font-weight="bold" text-anchor="middle" fill="#0f2942">ABH:ABL = ${r.AB}</text>

        <!-- Registers A, X, Y, SP -->
        <rect x="275" y="130" width="130" height="150" rx="6" fill="#f8fafc" stroke="#0f2942" stroke-width="2" />
        <text x="340" y="152" font-family="sans-serif" font-size="12" font-weight="bold" text-anchor="middle" fill="#0f2942">Registers</text>
        <text x="340" y="178" font-family="monospace" font-size="13" font-weight="bold" text-anchor="middle" fill="#1e293b">A  = ${r.A}</text>
        <text x="340" y="202" font-family="monospace" font-size="13" font-weight="bold" text-anchor="middle" fill="#1e293b">X  = ${r.X} | Y = ${r.Y}</text>
        <rect x="285" y="232" width="110" height="38" rx="4" fill="#fef3c7" stroke="#d97706" stroke-width="1.5" />
        <text x="340" y="255" font-family="monospace" font-size="13" font-weight="bold" text-anchor="middle" fill="#92400e">SP = ${r.SP}</text>

        <!-- Classic V-Notched ALU -->
        <polygon points="480,140 538,140 555,172 572,140 630,140 602,285 508,285" fill="${aluFill}" stroke="${aluStroke}" stroke-width="2.5" />
        <text x="555" y="218" font-family="sans-serif" font-size="13" font-weight="bold" text-anchor="middle" fill="#92400e">8-BIT ALU</text>
        <text x="555" y="236" font-family="sans-serif" font-size="10" font-weight="bold" text-anchor="middle" fill="#78350f">${step.aluLabel}</text>

        <!-- Instruction Register -->
        <rect x="665" y="130" width="135" height="65" rx="6" fill="#f8fafc" stroke="#0f2942" stroke-width="2" />
        <text x="732" y="154" font-family="sans-serif" font-size="12" font-weight="bold" text-anchor="middle" fill="#0f2942">IR / PLA Decode</text>
        <text x="732" y="178" font-family="monospace" font-size="14" font-weight="bold" text-anchor="middle" fill="#0369a1">IR = ${r.IR}</text>

        <!-- DB Latch / DOR (Separate Box — No Paths Pass Through) -->
        <rect x="695" y="285" width="155" height="65" rx="6" fill="${dlFill}" stroke="${dlStroke}" stroke-width="2.5" />
        <text x="772" y="308" font-family="sans-serif" font-size="12" font-weight="bold" text-anchor="middle" fill="#be123c">DB Latch (DL/DOR)</text>
        <text x="772" y="328" font-family="monospace" font-size="13" font-weight="bold" text-anchor="middle" fill="#1e293b">Val: ${r.DL}</text>
        <text x="772" y="343" font-family="sans-serif" font-size="9" font-weight="bold" text-anchor="middle" fill="#be123c">${step.latchState}</text>

        <!-- Static External Buses -->
        <line x1="135" y1="420" x2="460" y2="420" stroke="#cbd5e1" stroke-width="3" />
        <text x="295" y="412" font-family="sans-serif" font-size="10" font-weight="bold" text-anchor="middle" fill="#0f2942">EXTERNAL ADDRESS BUS (AB0–AB15): ${r.AB}</text>

        <line x1="560" y1="432" x2="830" y2="432" stroke="#fecdd3" stroke-width="3" />
        <text x="695" y="447" font-family="sans-serif" font-size="10" font-weight="bold" text-anchor="middle" fill="#be123c">EXTERNAL DATA BUS (DB0–DB7): ${r.DB}</text>

        <!-- Animated Orthogonal Data Paths -->
        ${animPaths}
      </svg>
    `;
  }

  function renderLogicAnalyzer(cycles, activeIdx) {
    const colW = 105;
    const startX = 110;
    const totalW = startX + cycles.length * colW + 20;

    const channels = [
      { key: "phi1", name: "PHI 1", color: "#38bdf8", isClock: true, phase: 1 },
      { key: "phi2", name: "PHI 2", color: "#22d3ee", isClock: true, phase: 2 },
      { key: "sync", name: "SYNC", color: "#a78bfa" },
      { key: "rw", name: "R/W", color: "#4ade80" }
    ];

    let rowsSvg = "";
    channels.forEach((ch, idx) => {
      const yBase = 48 + idx * 38;
      const yHi = yBase - 14;
      const yLo = yBase + 4;
      let d = "";

      cycles.forEach((c, ci) => {
        const x0 = startX + ci * colW;
        const xm = x0 + colW * 0.5;
        const x1 = x0 + colW;
        if (ch.isClock) {
          if (ch.phase === 1) {
            d += `${ci === 0 ? `M ${x0} ${yLo}` : ""} L ${x0} ${yHi} L ${xm} ${yHi} L ${xm} ${yLo} L ${x1} ${yLo}`;
          } else {
            d += `${ci === 0 ? `M ${x0} ${yLo}` : ""} L ${xm} ${yLo} L ${xm} ${yHi} L ${x1} ${yHi} L ${x1} ${yLo}`;
          }
        } else {
          const val = c.la[ch.key];
          const y = val ? yHi : yLo;
          d += `${ci === 0 ? `M ${x0} ${y}` : ` L ${x0} ${y}`} L ${x1} ${y}`;
        }
      });

      rowsSvg += `
        <text x="12" y="${yBase - 2}" font-family="monospace" font-size="12" font-weight="bold" fill="${ch.color}">${ch.name}</text>
        <path d="${d}" fill="none" stroke="${ch.color}" stroke-width="2.2" />
      `;
    });

    let busSvg = "";
    cycles.forEach((c, ci) => {
      const x0 = startX + ci * colW;
      const cx = x0 + colW / 2;
      const isCur = ci === activeIdx;
      busSvg += `
        <rect x="${x0}" y="22" width="${colW}" height="225" fill="${isCur ? "rgba(56,189,248,0.14)" : "transparent"}" stroke="#334155" stroke-width="1" />
        <text x="${cx}" y="16" font-family="sans-serif" font-size="11" font-weight="bold" text-anchor="middle" fill="${isCur ? "#38bdf8" : "#94a3b8"}">Cycle ${ci + 1}</text>
        <rect x="${x0 + 8}" y="190" width="${colW - 16}" height="20" rx="3" fill="#1e293b" stroke="#38bdf8" stroke-width="1" />
        <text x="${cx}" y="204" font-family="monospace" font-size="11" text-anchor="middle" fill="#e0f2fe">${c.la.ab}</text>
        <rect x="${x0 + 8}" y="218" width="${colW - 16}" height="20" rx="3" fill="#1e293b" stroke="#fb7185" stroke-width="1" />
        <text x="${cx}" y="232" font-family="monospace" font-size="11" text-anchor="middle" fill="#ffe4e6">${c.la.db}</text>
      `;
    });

    document.getElementById("laContainer").innerHTML = `
      <svg viewBox="0 0 ${totalW} 254" width="100%" height="auto" xmlns="http://www.w3.org/2000/svg">
        ${busSvg}
        ${rowsSvg}
        <text x="12" y="204" font-family="monospace" font-size="12" font-weight="bold" fill="#38bdf8">AB0–AB15</text>
        <text x="12" y="232" font-family="monospace" font-size="12" font-weight="bold" fill="#fb7185">DB0–DB7</text>
      </svg>
    `;
  }

  function updateUI() {
    const scen = SCENARIOS[currentKey];
    const step = scen.cycles[stepIndex];

    document.getElementById("cycleTitle").textContent = step.title;
    document.getElementById("cycleDesc").textContent = step.desc;

    btnPrev.disabled = stepIndex === 0;
    btnNext.disabled = stepIndex === scen.cycles.length - 1;

    const flagNames = ["N", "V", "-", "B", "D", "I", "Z", "C"];
    document.getElementById("statusGrid").innerHTML = step.flags
      .map(
        (bit, i) => `
        <div class="status-cell ${bit === 1 && i !== 2 ? "active" : ""}">
          <div class="status-bit">${bit}</div>
          <div class="status-lbl">${flagNames[i]}</div>
        </div>`
      )
      .join("");

    document.getElementById("memBody").innerHTML = scen.mem
      .map(
        (m) => `
        <tr class="${m.addr === step.activeMem ? "mem-active" : ""}">
          <td>${m.addr}</td>
          <td>${m.val}</td>
          <td>${m.desc}</td>
        </tr>`
      )
      .join("");

    renderArchSVG(step);
    renderLogicAnalyzer(scen.cycles, stepIndex);
  }

  sel.addEventListener("change", () => {
    stopAuto();
    currentKey = sel.value;
    stepIndex = 0;
    updateUI();
  });

  btnPrev.addEventListener("click", () => {
    stopAuto();
    if (stepIndex > 0) {
      stepIndex--;
      updateUI();
    }
  });

  btnNext.addEventListener("click", () => {
    stopAuto();
    if (stepIndex < SCENARIOS[currentKey].cycles.length - 1) {
      stepIndex++;
      updateUI();
    }
  });

  btnReset.addEventListener("click", () => {
    stopAuto();
    stepIndex = 0;
    updateUI();
  });

  function stopAuto() {
    if (timer) {
      clearInterval(timer);
      timer = null;
      btnAuto.textContent = "Auto Play";
    }
  }

  btnAuto.addEventListener("click", () => {
    if (timer) {
      stopAuto();
      return;
    }
    btnAuto.textContent = "Pause";
    timer = setInterval(() => {
      if (stepIndex < SCENARIOS[currentKey].cycles.length - 1) {
        stepIndex++;
        updateUI();
      } else {
        stopAuto();
      }
    }, 1500);
  });

  updateUI();
})();
