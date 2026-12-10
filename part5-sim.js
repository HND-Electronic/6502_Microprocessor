(function () {
  const SCENARIOS = {
    reset: {
      mem: [
        { addr: "$0100", val: "$XX", desc: "Page 1 Stack Dummy Read 1" },
        { addr: "$01FF", val: "$XX", desc: "Page 1 Stack Dummy Read 2" },
        { addr: "$01FE", val: "$XX", desc: "Page 1 Stack Dummy Read 3" },
        { addr: "$FFFC", val: "$00", desc: "Reset Vector Low Byte (PCL)" },
        { addr: "$FFFD", val: "$E0", desc: "Reset Vector High Byte (PCH)" },
        { addr: "$E000", val: "$A2", desc: "Boot Firmware Entry Point" }
      ],
      cycles: [
        {
          title: "Cycle 1 of 7: /RES Asserted — Internal Reset Initialization",
          desc: "/RES goes LOW. Internal PLA resets state counters. R/W is forced HIGH (Read) to protect RAM from spurious writes.",
          regs: { PC: "$00FF", A: "$00", X: "$00", Y: "$00", SP: "$00", IR: "$00", DL: "--", AB: "$00FF", DB: "--" },
          flags: [0,0,1,0,0,0,0,0],
          viaB: 0x00,
          activeMem: "",
          latchState: "",
          aluActive: false,
          paths: [
            { d: "M 135 200 L 135 280", color: "#0284c7", label: "PC -> AB" },
            { d: "M 135 350 L 135 420 L 260 420", color: "#0f2942", label: "AB = $00FF" }
          ],
          la: { phi1: 1, phi2: 1, sync: 0, rw: 1, res: 0, csVia: 1, ab: "$00FF", db: "HI-Z" }
        },
        {
          title: "Cycle 2 of 7: Internal Startup & Vector Pointer Setup",
          desc: "Internal timing logic prepares the Page 1 Stack Pointer ($00) and queues the $FFFC vector sequence while R/W stays HIGH.",
          regs: { PC: "$0100", A: "$00", X: "$00", Y: "$00", SP: "$00", IR: "$00", DL: "--", AB: "$0100", DB: "--" },
          flags: [0,0,1,0,0,0,0,0],
          viaB: 0x00,
          activeMem: "",
          latchState: "",
          aluActive: false,
          paths: [
            { d: "M 135 200 L 135 280", color: "#0284c7" },
            { d: "M 135 350 L 135 420 L 260 420", color: "#0f2942" }
          ],
          la: { phi1: 1, phi2: 1, sync: 0, rw: 1, res: 1, csVia: 1, ab: "$0100", db: "HI-Z" }
        },
        {
          title: "Cycle 3 of 7: Dummy Stack Read 1 ($0100) & ALU Decrement SP",
          desc: "CPU performs a dummy read at $0100 (R/W=1 instead of writing PCH). V-notched ALU decrements SP from $00 to $FF.",
          regs: { PC: "$0100", A: "$00", X: "$00", Y: "$00", SP: "$FF", IR: "$00", DL: "$XX", AB: "$0100", DB: "$XX" },
          flags: [0,0,1,0,0,0,0,0],
          viaB: 0x00,
          activeMem: "$0100",
          latchState: "DUMMY READ",
          aluActive: true,
          paths: [
            { d: "M 340 265 L 240 265 L 240 315 L 210 315", color: "#d97706" },
            { d: "M 340 250 L 340 62 L 510 62 L 510 140", color: "#d97706" },
            { d: "M 560 285 L 560 325 L 420 325 L 420 70 L 365 70 L 365 235", color: "#0284c7" },
            { d: "M 135 350 L 135 420 L 260 420", color: "#0f2942" },
            { d: "M 640 420 L 780 420 L 780 350", color: "#be123c" }
          ],
          la: { phi1: 1, phi2: 1, sync: 0, rw: 1, res: 1, csVia: 1, ab: "$0100", db: "$XX" }
        },
        {
          title: "Cycle 4 of 7: Dummy Stack Read 2 ($01FF) & ALU Decrement SP",
          desc: "Second dummy stack read at $01FF (R/W=1). V-notched ALU decrements SP from $FF to $FE.",
          regs: { PC: "$0100", A: "$00", X: "$00", Y: "$00", SP: "$FE", IR: "$00", DL: "$XX", AB: "$01FF", DB: "$XX" },
          flags: [0,0,1,0,0,0,0,0],
          viaB: 0x00,
          activeMem: "$01FF",
          latchState: "DUMMY READ",
          aluActive: true,
          paths: [
            { d: "M 340 265 L 240 265 L 240 315 L 210 315", color: "#d97706" },
            { d: "M 340 250 L 340 62 L 510 62 L 510 140", color: "#d97706" },
            { d: "M 560 285 L 560 325 L 420 325 L 420 70 L 365 70 L 365 235", color: "#0284c7" },
            { d: "M 135 350 L 135 420 L 260 420", color: "#0f2942" },
            { d: "M 640 420 L 780 420 L 780 350", color: "#be123c" }
          ],
          la: { phi1: 1, phi2: 1, sync: 0, rw: 1, res: 1, csVia: 1, ab: "$01FF", db: "$XX" }
        },
        {
          title: "Cycle 5 of 7: Dummy Stack Read 3 ($01FE), SP=$FD & Set I=1",
          desc: "Third dummy stack read at $01FE. SP settles at $FD and Interrupt Disable flag (I) is forced to 1.",
          regs: { PC: "$0100", A: "$00", X: "$00", Y: "$00", SP: "$FD", IR: "$00", DL: "$XX", AB: "$01FE", DB: "$XX" },
          flags: [0,0,1,0,0,1,0,0],
          viaB: 0x00,
          activeMem: "$01FE",
          latchState: "DUMMY READ",
          aluActive: true,
          paths: [
            { d: "M 340 265 L 240 265 L 240 315 L 210 315", color: "#d97706" },
            { d: "M 560 285 L 560 325 L 420 325 L 420 70 L 365 70 L 365 235", color: "#0284c7" },
            { d: "M 135 350 L 135 420 L 260 420", color: "#0f2942" },
            { d: "M 640 420 L 780 420 L 780 350", color: "#be123c" }
          ],
          la: { phi1: 1, phi2: 1, sync: 0, rw: 1, res: 1, csVia: 1, ab: "$01FE", db: "$XX" }
        },
        {
          title: "Cycle 6 of 7: Fetch Reset Vector Low Byte from $FFFC",
          desc: "Address Bus drives $FFFC. ROM outputs $00 onto DB0–DB7, which latches into DB Latch (DL) at falling Phi 2.",
          regs: { PC: "$0100", A: "$00", X: "$00", Y: "$00", SP: "$FD", IR: "$00", DL: "$00", AB: "$FFFC", DB: "$00" },
          flags: [0,0,1,0,0,1,0,0],
          viaB: 0x00,
          activeMem: "$FFFC",
          latchState: "LATCHING IN",
          aluActive: false,
          paths: [
            { d: "M 135 350 L 135 420 L 260 420", color: "#0f2942" },
            { d: "M 640 420 L 780 420 L 780 350", color: "#be123c" }
          ],
          la: { phi1: 1, phi2: 1, sync: 0, rw: 1, res: 1, csVia: 1, ab: "$FFFC", db: "$00" }
        },
        {
          title: "Cycle 7 of 7: Fetch Vector High ($FFFD) & Load PC = $E000",
          desc: "DL ($00) transfers via orthogonal IDB lane to PCL while $FFFD ($E0) loads into PCH. PC is now $E000 ready for cold boot.",
          regs: { PC: "$E000", A: "$00", X: "$00", Y: "$00", SP: "$FD", IR: "$00", DL: "$E0", AB: "$FFFD", DB: "$E0" },
          flags: [0,0,1,0,0,1,0,0],
          viaB: 0x00,
          activeMem: "$FFFD",
          latchState: "LATCHING IN",
          aluActive: false,
          paths: [
            { d: "M 740 285 L 740 78 L 165 78 L 165 130", color: "#0284c7" },
            { d: "M 135 350 L 135 420 L 260 420", color: "#0f2942" },
            { d: "M 640 420 L 780 420 L 780 350", color: "#be123c" }
          ],
          la: { phi1: 1, phi2: 1, sync: 0, rw: 1, res: 1, csVia: 1, ab: "$FFFD", db: "$E0" }
        }
      ]
    },
    io_read: {
      mem: [
        { addr: "$E000", val: "$AD", desc: "Opcode: LDA Absolute ($AD)" },
        { addr: "$E001", val: "$01", desc: "Target Address Low Byte (ADL)" },
        { addr: "$E002", val: "$80", desc: "Target Address High Byte (ADH)" },
        { addr: "$8001", val: "$A5", desc: "6522 VIA Port A Switches (10100101b)" }
      ],
      cycles: [
        {
          title: "Cycle 1 of 4: Fetch Opcode $AD (LDA Absolute) from $E000",
          desc: "SYNC goes HIGH. PC ($E000) is placed on AB0–AB15. Opcode $AD is read into DB Latch and routed to Instruction Register (IR).",
          regs: { PC: "$E001", A: "$00", X: "$00", Y: "$00", SP: "$FD", IR: "$AD", DL: "$AD", AB: "$E000", DB: "$AD" },
          flags: [0,0,1,0,0,1,0,0],
          viaB: 0x00,
          activeMem: "$E000",
          latchState: "LATCHING IN",
          aluActive: false,
          paths: [
            { d: "M 135 200 L 135 280", color: "#0284c7" },
            { d: "M 135 350 L 135 420 L 260 420", color: "#0f2942" },
            { d: "M 640 420 L 780 420 L 780 350", color: "#be123c" },
            { d: "M 740 285 L 740 86 L 680 86 L 680 130", color: "#0284c7" }
          ],
          la: { phi1: 1, phi2: 1, sync: 1, rw: 1, res: 1, csVia: 1, ab: "$E000", db: "$AD" }
        },
        {
          title: "Cycle 2 of 4: Fetch Address Low Byte (ADL = $01) from $E001",
          desc: "Decoder identifies 3-byte Absolute instruction. Low byte $01 is read from $E001 into DB Latch; PC increments to $E002.",
          regs: { PC: "$E002", A: "$00", X: "$00", Y: "$00", SP: "$FD", IR: "$AD", DL: "$01", AB: "$E001", DB: "$01" },
          flags: [0,0,1,0,0,1,0,0],
          viaB: 0x00,
          activeMem: "$E001",
          latchState: "LATCHING IN",
          aluActive: false,
          paths: [
            { d: "M 135 200 L 135 280", color: "#0284c7" },
            { d: "M 135 350 L 135 420 L 260 420", color: "#0f2942" },
            { d: "M 640 420 L 780 420 L 780 350", color: "#be123c" }
          ],
          la: { phi1: 1, phi2: 1, sync: 0, rw: 1, res: 1, csVia: 1, ab: "$E001", db: "$01" }
        },
        {
          title: "Cycle 3 of 4: Fetch Address High Byte (ADH = $80) from $E002",
          desc: "High byte $80 is fetched from $E002 while latched $01 moves to ABL. PC increments to $E003.",
          regs: { PC: "$E003", A: "$00", X: "$00", Y: "$00", SP: "$FD", IR: "$AD", DL: "$80", AB: "$E002", DB: "$80" },
          flags: [0,0,1,0,0,1,0,0],
          viaB: 0x00,
          activeMem: "$E002",
          latchState: "LATCHING IN",
          aluActive: false,
          paths: [
            { d: "M 740 285 L 740 62 L 220 62 L 220 315 L 210 315", color: "#0284c7" },
            { d: "M 135 350 L 135 420 L 260 420", color: "#0f2942" },
            { d: "M 640 420 L 780 420 L 780 350", color: "#be123c" }
          ],
          la: { phi1: 1, phi2: 1, sync: 0, rw: 1, res: 1, csVia: 1, ab: "$E002", db: "$80" }
        },
        {
          title: "Cycle 4 of 4: Decode $8001 (/CS_VIA=0) & Latch $A5 into A",
          desc: "A15=1 asserts /CS_VIA LOW. 6522 VIA places switch byte $A5 onto DB0–DB7; DB Latch transfers $A5 to Accumulator (A) and sets N=1.",
          regs: { PC: "$E003", A: "$A5", X: "$00", Y: "$00", SP: "$FD", IR: "$AD", DL: "$A5", AB: "$8001", DB: "$A5" },
          flags: [1,0,1,0,0,1,0,0],
          viaB: 0x00,
          activeMem: "$8001",
          latchState: "LATCHING IN",
          aluActive: false,
          paths: [
            { d: "M 135 350 L 135 420 L 820 420 L 820 385", color: "#0f2942" },
            { d: "M 850 385 L 850 432 L 780 432 L 780 350", color: "#be123c" },
            { d: "M 740 285 L 740 70 L 340 70 L 340 130", color: "#0284c7" }
          ],
          la: { phi1: 1, phi2: 1, sync: 0, rw: 1, res: 1, csVia: 0, ab: "$8001", db: "$A5" }
        }
      ]
    },
    io_write: {
      mem: [
        { addr: "$E003", val: "$8D", desc: "Opcode: STA Absolute ($8D)" },
        { addr: "$E004", val: "$00", desc: "Target Address Low Byte (ADL)" },
        { addr: "$E005", val: "$80", desc: "Target Address High Byte (ADH)" },
        { addr: "$8000", val: "$55", desc: "6522 VIA Port B Output LEDs (01010101b)" }
      ],
      cycles: [
        {
          title: "Cycle 1 of 4: Fetch Opcode $8D (STA Absolute) from $E003",
          desc: "SYNC goes HIGH. PC ($E003) is driven onto AB0–AB15. Opcode $8D is latched into DB Latch and routed to Instruction Register (IR).",
          regs: { PC: "$E004", A: "$55", X: "$00", Y: "$00", SP: "$FD", IR: "$8D", DL: "$8D", AB: "$E003", DB: "$8D" },
          flags: [0,0,1,0,0,1,0,0],
          viaB: 0x00,
          activeMem: "$E003",
          latchState: "LATCHING IN",
          aluActive: false,
          paths: [
            { d: "M 135 200 L 135 280", color: "#0284c7" },
            { d: "M 135 350 L 135 420 L 260 420", color: "#0f2942" },
            { d: "M 640 420 L 780 420 L 780 350", color: "#be123c" },
            { d: "M 740 285 L 740 86 L 680 86 L 680 130", color: "#0284c7" }
          ],
          la: { phi1: 1, phi2: 1, sync: 1, rw: 1, res: 1, csVia: 1, ab: "$E003", db: "$8D" }
        },
        {
          title: "Cycle 2 of 4: Fetch Address Low Byte (ADL = $00) from $E004",
          desc: "Low byte $00 is fetched from $E004 into DB Latch; PC increments to $E005.",
          regs: { PC: "$E005", A: "$55", X: "$00", Y: "$00", SP: "$FD", IR: "$8D", DL: "$00", AB: "$E004", DB: "$00" },
          flags: [0,0,1,0,0,1,0,0],
          viaB: 0x00,
          activeMem: "$E004",
          latchState: "LATCHING IN",
          aluActive: false,
          paths: [
            { d: "M 135 200 L 135 280", color: "#0284c7" },
            { d: "M 135 350 L 135 420 L 260 420", color: "#0f2942" },
            { d: "M 640 420 L 780 420 L 780 350", color: "#be123c" }
          ],
          la: { phi1: 1, phi2: 1, sync: 0, rw: 1, res: 1, csVia: 1, ab: "$E004", db: "$00" }
        },
        {
          title: "Cycle 3 of 4: Fetch Address High Byte (ADH = $80) from $E005",
          desc: "High byte $80 is fetched from $E005 while latched $00 moves into ABL. PC increments to $E006.",
          regs: { PC: "$E006", A: "$55", X: "$00", Y: "$00", SP: "$FD", IR: "$8D", DL: "$80", AB: "$E005", DB: "$80" },
          flags: [0,0,1,0,0,1,0,0],
          viaB: 0x00,
          activeMem: "$E005",
          latchState: "LATCHING IN",
          aluActive: false,
          paths: [
            { d: "M 740 285 L 740 62 L 220 62 L 220 315 L 210 315", color: "#0284c7" },
            { d: "M 135 350 L 135 420 L 260 420", color: "#0f2942" },
            { d: "M 640 420 L 780 420 L 780 350", color: "#be123c" }
          ],
          la: { phi1: 1, phi2: 1, sync: 0, rw: 1, res: 1, csVia: 1, ab: "$E005", db: "$80" }
        },
        {
          title: "Cycle 4 of 4: Assert R/W=0, /CS_VIA=0 & Drive $55 to VIA LEDs",
          desc: "Address Bus outputs $8000 (/CS_VIA=0) and R/W drops LOW (Write). Accumulator ($55) routes through DOR onto DB0–DB7, lighting alternating VIA Port B LEDs!",
          regs: { PC: "$E006", A: "$55", X: "$00", Y: "$00", SP: "$FD", IR: "$8D", DL: "$55", AB: "$8000", DB: "$55" },
          flags: [0,0,1,0,0,1,0,0],
          viaB: 0x55,
          activeMem: "$8000",
          latchState: "DRIVING OUT",
          aluActive: false,
          paths: [
            { d: "M 135 350 L 135 420 L 820 420 L 820 385", color: "#0f2942" },
            { d: "M 340 130 L 340 70 L 740 70 L 740 285", color: "#0284c7" },
            { d: "M 780 350 L 780 432 L 850 432 L 850 385", color: "#be123c" }
          ],
          la: { phi1: 1, phi2: 1, sync: 0, rw: 0, res: 1, csVia: 0, ab: "$8000", db: "$55" }
        }
      ]
    }
  };

  let currentKey = "reset";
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
      <svg viewBox="0 0 920 460" width="100%" height="auto" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <marker id="arr" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#0284c7" />
          </marker>
        </defs>
        <rect x="6" y="6" width="908" height="448" rx="8" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.5" />
        <text x="20" y="30" font-family="sans-serif" font-size="13" font-weight="bold" fill="#0f2942">MOS 6502 ORTHOGONAL DATA PATH &amp; 6522 VIA INTERFACE</text>

        <!-- Static Parallel Internal Data Bus Lanes (y=62, 70, 78, 86) -->
        <line x1="60" y1="62" x2="760" y2="62" stroke="#e2e8f0" stroke-width="2" />
        <line x1="60" y1="70" x2="760" y2="70" stroke="#e2e8f0" stroke-width="2" />
        <line x1="60" y1="78" x2="760" y2="78" stroke="#e2e8f0" stroke-width="2" />
        <line x1="60" y1="86" x2="760" y2="86" stroke="#e2e8f0" stroke-width="2" />
        <text x="410" y="52" font-family="sans-serif" font-size="11" font-weight="bold" text-anchor="middle" fill="#0284c7">INTERNAL 8-BIT DATA BUS (4 PARALLEL ORTHOGONAL LANES)</text>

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
        <text x="555" y="236" font-family="sans-serif" font-size="10" text-anchor="middle" fill="#78350f">${step.aluActive ? "SP - 1 ACTIVE" : "IDLE"}</text>

        <!-- Instruction Register -->
        <rect x="655" y="130" width="120" height="65" rx="6" fill="#f8fafc" stroke="#0f2942" stroke-width="2" />
        <text x="715" y="154" font-family="sans-serif" font-size="12" font-weight="bold" text-anchor="middle" fill="#0f2942">IR / Decode</text>
        <text x="715" y="178" font-family="monospace" font-size="14" font-weight="bold" text-anchor="middle" fill="#0369a1">IR = ${r.IR}</text>

        <!-- DB Latch / DOR (Separate Box — No Paths Pass Through) -->
        <rect x="705" y="285" width="145" height="65" rx="6" fill="${dlFill}" stroke="${dlStroke}" stroke-width="2.5" />
        <text x="777" y="308" font-family="sans-serif" font-size="12" font-weight="bold" text-anchor="middle" fill="#be123c">DB Latch (DL/DOR)</text>
        <text x="777" y="328" font-family="monospace" font-size="13" font-weight="bold" text-anchor="middle" fill="#1e293b">Val: ${r.DL}</text>
        <text x="777" y="343" font-family="sans-serif" font-size="9" font-weight="bold" text-anchor="middle" fill="#be123c">${step.latchState}</text>

        <!-- 6522 VIA Peripheral Box -->
        <rect x="800" y="285" width="100" height="100" rx="6" fill="#f0fdf4" stroke="#15803d" stroke-width="2" />
        <text x="850" y="312" font-family="sans-serif" font-size="12" font-weight="bold" text-anchor="middle" fill="#15803d">6522 VIA</text>
        <text x="850" y="332" font-family="monospace" font-size="11" text-anchor="middle" fill="#166534">$8000–$800F</text>
        <text x="850" y="352" font-family="monospace" font-size="10" font-weight="bold" text-anchor="middle" fill="${step.la.csVia === 0 ? "#dc2626" : "#64748b"}">/CS_VIA = ${step.la.csVia}</text>

        <!-- Static External Buses -->
        <line x1="135" y1="420" x2="820" y2="420" stroke="#cbd5e1" stroke-width="3" />
        <text x="410" y="413" font-family="sans-serif" font-size="10" font-weight="bold" text-anchor="middle" fill="#0f2942">EXTERNAL ADDRESS BUS (AB0–AB15): ${r.AB}</text>

        <line x1="640" y1="432" x2="850" y2="432" stroke="#fecdd3" stroke-width="3" />
        <text x="745" y="447" font-family="sans-serif" font-size="10" font-weight="bold" text-anchor="middle" fill="#be123c">EXTERNAL DATA BUS (DB0–DB7): ${r.DB}</text>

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
      { key: "rw", name: "R/W", color: "#4ade80" },
      { key: "res", name: "/RES", color: "#f87171" },
      { key: "csVia", name: "/CS_VIA", color: "#fbbf24" }
    ];

    let rowsSvg = "";
    channels.forEach((ch, idx) => {
      const yBase = 48 + idx * 36;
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

    // Address & Data Bus value boxes
    let busSvg = "";
    cycles.forEach((c, ci) => {
      const x0 = startX + ci * colW;
      const cx = x0 + colW / 2;
      const isCur = ci === activeIdx;
      busSvg += `
        <rect x="${x0}" y="22" width="${colW}" height="285" fill="${isCur ? "rgba(56,189,248,0.14)" : "transparent"}" stroke="#334155" stroke-width="1" />
        <text x="${cx}" y="16" font-family="sans-serif" font-size="11" font-weight="bold" text-anchor="middle" fill="${isCur ? "#38bdf8" : "#94a3b8"}">Cycle ${ci + 1}</text>
        <rect x="${x0 + 6}" y="254" width="${colW - 12}" height="20" rx="3" fill="#1e293b" stroke="#38bdf8" stroke-width="1" />
        <text x="${cx}" y="268" font-family="monospace" font-size="11" text-anchor="middle" fill="#e0f2fe">${c.la.ab}</text>
        <rect x="${x0 + 6}" y="280" width="${colW - 12}" height="20" rx="3" fill="#1e293b" stroke="#fb7185" stroke-width="1" />
        <text x="${cx}" y="294" font-family="monospace" font-size="11" text-anchor="middle" fill="#ffe4e6">${c.la.db}</text>
      `;
    });

    document.getElementById("laContainer").innerHTML = `
      <svg viewBox="0 0 ${totalW} 312" width="100%" height="auto" xmlns="http://www.w3.org/2000/svg">
        ${busSvg}
        ${rowsSvg}
        <text x="12" y="268" font-family="monospace" font-size="12" font-weight="bold" fill="#38bdf8">AB0–AB15</text>
        <text x="12" y="294" font-family="monospace" font-size="12" font-weight="bold" fill="#fb7185">DB0–DB7</text>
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

    // Status Register (N V - B D I Z C)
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

    // VIA Port B LEDs
    let ledsHtml = "";
    for (let b = 7; b >= 0; b--) {
      const isOn = ((step.viaB >> b) & 1) === 1;
      ledsHtml += `
        <div class="led-item">
          <div class="led-bulb ${isOn ? "on" : ""}"></div>
          <div>PB${b}</div>
        </div>`;
    }
    document.getElementById("viaLeds").innerHTML = ledsHtml;

    // Memory Map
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
