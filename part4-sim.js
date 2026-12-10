(function () {
  const SCENARIOS = {
    idx_same: {
      mem: [
        { addr: "$0200", val: "$BD", desc: "Opcode: LDA Absolute,X ($BD)" },
        { addr: "$0201", val: "$50", desc: "Base Address Low (BAL = $50)" },
        { addr: "$0202", val: "$10", desc: "Base Address High (BAH = $10)" },
        { addr: "$1055", val: "$42", desc: "Effective Address ($1050 + $05)" }
      ],
      cycles: [
        {
          title: "Cycle 1 of 4: Fetch Opcode $BD (LDA abs,X) from $0200",
          desc: "SYNC goes HIGH. Opcode $BD is read from $0200 into DB Latch and routed to IR. PC increments to $0201.",
          regs: { PC: "$0201", A: "$00", X: "$05", Y: "$00", SP: "$FF", IR: "$BD", DL: "$BD", AB: "$0200", DB: "$BD" },
          flags: [0,0,1,0,0,0,1,0],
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
          la: { phi1: 1, phi2: 1, sync: 1, rw: 1, ab: "$0200", db: "$BD" }
        },
        {
          title: "Cycle 2 of 4: Fetch Base Address Low ($50) from $0201",
          desc: "Base low byte $50 is latched into DB Latch; PC increments to $0202.",
          regs: { PC: "$0202", A: "$00", X: "$05", Y: "$00", SP: "$FF", IR: "$BD", DL: "$50", AB: "$0201", DB: "$50" },
          flags: [0,0,1,0,0,0,1,0],
          activeMem: "$0201",
          latchState: "LATCHING IN",
          aluActive: false,
          aluLabel: "IDLE",
          paths: [
            { d: "M 135 200 L 135 280", color: "#0284c7" },
            { d: "M 135 350 L 135 420 L 410 420", color: "#0f2942" },
            { d: "M 640 432 L 772 432 L 772 350", color: "#be123c" }
          ],
          la: { phi1: 1, phi2: 1, sync: 0, rw: 1, ab: "$0201", db: "$50" }
        },
        {
          title: "Cycle 3 of 4: Fetch BAH ($10) & ALU Computes BAL + X ($50 + $05 = $55, C=0)",
          desc: "While reading BAH ($10) from $0202, V-notched ALU adds BAL ($50) + X ($05) = $55 with NO carry (C=0), forming valid address $1055 immediately!",
          regs: { PC: "$0203", A: "$00", X: "$05", Y: "$00", SP: "$FF", IR: "$BD", DL: "$10", AB: "$0202", DB: "$10" },
          flags: [0,0,1,0,0,0,1,0],
          activeMem: "$0202",
          latchState: "LATCHING IN",
          aluActive: true,
          aluLabel: "$50+$05=$55 (C=0)",
          paths: [
            { d: "M 135 200 L 135 280", color: "#0284c7" },
            { d: "M 135 350 L 135 420 L 410 420", color: "#0f2942" },
            { d: "M 640 432 L 772 432 L 772 350", color: "#be123c" },
            { d: "M 340 130 L 340 62 L 510 62 L 510 140", color: "#d97706" },
            { d: "M 740 285 L 740 70 L 600 70 L 600 140", color: "#be123c" },
            { d: "M 555 285 L 555 325 L 235 325 L 235 315 L 210 315", color: "#0284c7" }
          ],
          la: { phi1: 1, phi2: 1, sync: 0, rw: 1, ab: "$0202", db: "$10" }
        },
        {
          title: "Cycle 4 of 4: Read Effective Address $1055 ($42) into Accumulator (A)",
          desc: "No page crossing occurred, so $1055 is read directly in Cycle 4! Data $42 enters DB Latch and transfers to Accumulator (A = $42, Z=0, N=0).",
          regs: { PC: "$0203", A: "$42", X: "$05", Y: "$00", SP: "$FF", IR: "$BD", DL: "$42", AB: "$1055", DB: "$42" },
          flags: [0,0,1,0,0,0,0,0],
          activeMem: "$1055",
          latchState: "LATCHING IN",
          aluActive: false,
          aluLabel: "IDLE",
          paths: [
            { d: "M 135 350 L 135 420 L 410 420", color: "#0f2942" },
            { d: "M 640 432 L 772 432 L 772 350", color: "#be123c" },
            { d: "M 740 285 L 740 78 L 340 78 L 340 130", color: "#0284c7" }
          ],
          la: { phi1: 1, phi2: 1, sync: 0, rw: 1, ab: "$1055", db: "$42" }
        }
      ]
    },
    idx_cross: {
      mem: [
        { addr: "$0200", val: "$BD", desc: "Opcode: LDA Absolute,X ($BD)" },
        { addr: "$0201", val: "$F0", desc: "Base Address Low (BAL = $F0)" },
        { addr: "$0202", val: "$10", desc: "Base Address High (BAH = $10)" },
        { addr: "$1010", val: "$XX", desc: "Unadjusted Page $10 (Dummy Read!)" },
        { addr: "$1110", val: "$89", desc: "True Effective Addr ($10F0 + $20)" }
      ],
      cycles: [
        {
          title: "Cycle 1 of 5: Fetch Opcode $BD (LDA abs,X) from $0200",
          desc: "SYNC goes HIGH. Opcode $BD latches into DB Latch and routes to IR. PC increments to $0201.",
          regs: { PC: "$0201", A: "$00", X: "$20", Y: "$00", SP: "$FF", IR: "$BD", DL: "$BD", AB: "$0200", DB: "$BD" },
          flags: [0,0,1,0,0,0,1,0],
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
          la: { phi1: 1, phi2: 1, sync: 1, rw: 1, ab: "$0200", db: "$BD" }
        },
        {
          title: "Cycle 2 of 5: Fetch Base Address Low ($F0) from $0201",
          desc: "Base low byte $F0 is latched into DB Latch; PC increments to $0202.",
          regs: { PC: "$0202", A: "$00", X: "$20", Y: "$00", SP: "$FF", IR: "$BD", DL: "$F0", AB: "$0201", DB: "$F0" },
          flags: [0,0,1,0,0,0,1,0],
          activeMem: "$0201",
          latchState: "LATCHING IN",
          aluActive: false,
          aluLabel: "IDLE",
          paths: [
            { d: "M 135 200 L 135 280", color: "#0284c7" },
            { d: "M 135 350 L 135 420 L 410 420", color: "#0f2942" },
            { d: "M 640 432 L 772 432 L 772 350", color: "#be123c" }
          ],
          la: { phi1: 1, phi2: 1, sync: 0, rw: 1, ab: "$0201", db: "$F0" }
        },
        {
          title: "Cycle 3 of 5: Fetch BAH ($10) & ALU Adds $F0 + $20 = $10 (Carry = 1!)",
          desc: "ALU adds BAL ($F0) + X ($20) = $110 (low byte $10 with Carry = 1). Address Buffer temporarily holds unadjusted $1010.",
          regs: { PC: "$0203", A: "$00", X: "$20", Y: "$00", SP: "$FF", IR: "$BD", DL: "$10", AB: "$0202", DB: "$10" },
          flags: [0,0,1,0,0,0,1,0],
          activeMem: "$0202",
          latchState: "LATCHING IN",
          aluActive: true,
          aluLabel: "$F0+$20=$10 (C=1)",
          paths: [
            { d: "M 135 200 L 135 280", color: "#0284c7" },
            { d: "M 135 350 L 135 420 L 410 420", color: "#0f2942" },
            { d: "M 640 432 L 772 432 L 772 350", color: "#be123c" },
            { d: "M 340 130 L 340 62 L 510 62 L 510 140", color: "#d97706" },
            { d: "M 740 285 L 740 70 L 600 70 L 600 140", color: "#be123c" },
            { d: "M 555 285 L 555 325 L 235 325 L 235 315 L 210 315", color: "#0284c7" }
          ],
          la: { phi1: 1, phi2: 1, sync: 0, rw: 1, ab: "$0202", db: "$10" }
        },
        {
          title: "Cycle 4 of 5: Page-Cross Penalty — Dummy Read at $1010 & ALU Fixes BAH ($10+1=$11)",
          desc: "Because Carry=1, CPU spends Cycle 4 performing a dummy read at unadjusted $1010 while the V-notched ALU increments BAH ($10 + 1 = $11) to fix the high byte!",
          regs: { PC: "$0203", A: "$00", X: "$20", Y: "$00", SP: "$FF", IR: "$BD", DL: "$XX", AB: "$1010", DB: "$XX" },
          flags: [0,0,1,0,0,0,1,0],
          activeMem: "$1010",
          latchState: "DUMMY READ",
          aluActive: true,
          aluLabel: "BAH + 1 -> $11",
          paths: [
            { d: "M 135 350 L 135 420 L 410 420", color: "#0f2942" },
            { d: "M 640 432 L 772 432 L 772 350", color: "#be123c" },
            { d: "M 555 285 L 555 325 L 235 325 L 235 315 L 210 315", color: "#d97706" }
          ],
          la: { phi1: 1, phi2: 1, sync: 0, rw: 1, ab: "$1010", db: "$XX" }
        },
        {
          title: "Cycle 5 of 5: Read True Effective Address $1110 ($89) into Accumulator (A)",
          desc: "Corrected address $1110 is driven onto AB0–AB15. Byte $89 latches into DB Latch and transfers to A ($89, N=1, Z=0).",
          regs: { PC: "$0203", A: "$89", X: "$20", Y: "$00", SP: "$FF", IR: "$BD", DL: "$89", AB: "$1110", DB: "$89" },
          flags: [1,0,1,0,0,0,0,0],
          activeMem: "$1110",
          latchState: "LATCHING IN",
          aluActive: false,
          aluLabel: "IDLE",
          paths: [
            { d: "M 135 350 L 135 420 L 410 420", color: "#0f2942" },
            { d: "M 640 432 L 772 432 L 772 350", color: "#be123c" },
            { d: "M 740 285 L 740 78 L 340 78 L 340 130", color: "#0284c7" }
          ],
          la: { phi1: 1, phi2: 1, sync: 0, rw: 1, ab: "$1110", db: "$89" }
        }
      ]
    },
    bne_not: {
      mem: [
        { addr: "$0200", val: "$D0", desc: "Opcode: BNE Relative ($D0)" },
        { addr: "$0201", val: "$06", desc: "Signed Offset (+6)" },
        { addr: "$0202", val: "$EA", desc: "Next Sequential Instruction (Z=1)" }
      ],
      cycles: [
        {
          title: "Cycle 1 of 2: Fetch Opcode $D0 (BNE) from $0200 (Zero Flag Z = 1)",
          desc: "SYNC goes HIGH. Opcode $D0 latches into IR. PC increments to $0201.",
          regs: { PC: "$0201", A: "$00", X: "$00", Y: "$00", SP: "$FF", IR: "$D0", DL: "$D0", AB: "$0200", DB: "$D0" },
          flags: [0,0,1,0,0,0,1,0],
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
          la: { phi1: 1, phi2: 1, sync: 1, rw: 1, ab: "$0200", db: "$D0" }
        },
        {
          title: "Cycle 2 of 2: Fetch Offset ($06), Test Z=1 -> Branch Not Taken (PC = $0202)",
          desc: "Offset $06 is read from $0201 and PC increments to $0202. PLA checks Z=1 (condition false), so the branch is aborted immediately—finishing in 2 cycles!",
          regs: { PC: "$0202", A: "$00", X: "$00", Y: "$00", SP: "$FF", IR: "$D0", DL: "$06", AB: "$0201", DB: "$06" },
          flags: [0,0,1,0,0,0,1,0],
          activeMem: "$0201",
          latchState: "LATCHING IN",
          aluActive: false,
          aluLabel: "Z=1 (FALSE)",
          paths: [
            { d: "M 135 200 L 135 280", color: "#0284c7" },
            { d: "M 135 350 L 135 420 L 410 420", color: "#0f2942" },
            { d: "M 640 432 L 772 432 L 772 350", color: "#be123c" }
          ],
          la: { phi1: 1, phi2: 1, sync: 0, rw: 1, ab: "$0201", db: "$06" }
        }
      ]
    },
    bne_same: {
      mem: [
        { addr: "$0200", val: "$D0", desc: "Opcode: BNE Relative ($D0)" },
        { addr: "$0201", val: "$06", desc: "Signed Offset (+6)" },
        { addr: "$0202", val: "$EA", desc: "Fall-Through Addr (Dummy Read)" },
        { addr: "$0208", val: "$A9", desc: "Branch Target ($0202 + $06)" }
      ],
      cycles: [
        {
          title: "Cycle 1 of 3: Fetch Opcode $D0 (BNE) from $0200 (Zero Flag Z = 0)",
          desc: "SYNC goes HIGH. Opcode $D0 latches into IR. PC increments to $0201.",
          regs: { PC: "$0201", A: "$05", X: "$00", Y: "$00", SP: "$FF", IR: "$D0", DL: "$D0", AB: "$0200", DB: "$D0" },
          flags: [0,0,1,0,0,0,0,0],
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
          la: { phi1: 1, phi2: 1, sync: 1, rw: 1, ab: "$0200", db: "$D0" }
        },
        {
          title: "Cycle 2 of 3: Fetch Offset ($06) from $0201 & Test Z=0 (Condition True)",
          desc: "Offset $06 is read into DB Latch; PC increments to $0202. Since Z=0, PLA schedules the branch addition for Cycle 3.",
          regs: { PC: "$0202", A: "$05", X: "$00", Y: "$00", SP: "$FF", IR: "$D0", DL: "$06", AB: "$0201", DB: "$06" },
          flags: [0,0,1,0,0,0,0,0],
          activeMem: "$0201",
          latchState: "LATCHING IN",
          aluActive: false,
          aluLabel: "Z=0 (TRUE)",
          paths: [
            { d: "M 135 200 L 135 280", color: "#0284c7" },
            { d: "M 135 350 L 135 420 L 410 420", color: "#0f2942" },
            { d: "M 640 432 L 772 432 L 772 350", color: "#be123c" }
          ],
          la: { phi1: 1, phi2: 1, sync: 0, rw: 1, ab: "$0201", db: "$06" }
        },
        {
          title: "Cycle 3 of 3: Dummy Read at $0202 & ALU Adds PCL + Offset ($02 + $06 = $08)",
          desc: "CPU performs a dummy read at $0202 while the V-notched ALU adds PCL ($02) + Offset ($06) = $08 with NO page carry. PC becomes $0208!",
          regs: { PC: "$0208", A: "$05", X: "$00", Y: "$00", SP: "$FF", IR: "$D0", DL: "$EA", AB: "$0202", DB: "$EA" },
          flags: [0,0,1,0,0,0,0,0],
          activeMem: "$0202",
          latchState: "DUMMY READ",
          aluActive: true,
          aluLabel: "$02+$06=$08 (Same Pg)",
          paths: [
            { d: "M 135 130 L 135 62 L 510 62 L 510 140", color: "#0284c7" },
            { d: "M 740 285 L 740 70 L 600 70 L 600 140", color: "#be123c" },
            { d: "M 555 285 L 555 325 L 430 325 L 430 78 L 165 78 L 165 130", color: "#d97706" },
            { d: "M 135 350 L 135 420 L 410 420", color: "#0f2942" }
          ],
          la: { phi1: 1, phi2: 1, sync: 0, rw: 1, ab: "$0202", db: "$EA" }
        }
      ]
    },
    bne_cross: {
      mem: [
        { addr: "$0200", val: "$D0", desc: "Opcode: BNE Relative ($D0)" },
        { addr: "$0201", val: "$F4", desc: "Signed Offset ($F4 = -12)" },
        { addr: "$0202", val: "$EA", desc: "Dummy Read #1 (PC)" },
        { addr: "$02F6", val: "$XX", desc: "Dummy Read #2 (Unadjusted Page $02)" },
        { addr: "$01F6", val: "$CA", desc: "True Backward Target ($0202 - 12)" }
      ],
      cycles: [
        {
          title: "Cycle 1 of 4: Fetch Opcode $D0 (BNE) from $0200 (Zero Flag Z = 0)",
          desc: "SYNC goes HIGH. Opcode $D0 latches into IR. PC increments to $0201.",
          regs: { PC: "$0201", A: "$05", X: "$00", Y: "$00", SP: "$FF", IR: "$D0", DL: "$D0", AB: "$0200", DB: "$D0" },
          flags: [0,0,1,0,0,0,0,0],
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
          la: { phi1: 1, phi2: 1, sync: 1, rw: 1, ab: "$0200", db: "$D0" }
        },
        {
          title: "Cycle 2 of 4: Fetch Two's-Complement Offset $F4 (-12) from $0201",
          desc: "Signed offset $F4 (-12) is read into DB Latch; PC increments to $0202. Z=0 confirms branch will be taken.",
          regs: { PC: "$0202", A: "$05", X: "$00", Y: "$00", SP: "$FF", IR: "$D0", DL: "$F4", AB: "$0201", DB: "$F4" },
          flags: [0,0,1,0,0,0,0,0],
          activeMem: "$0201",
          latchState: "LATCHING IN",
          aluActive: false,
          aluLabel: "Z=0 (TRUE)",
          paths: [
            { d: "M 135 200 L 135 280", color: "#0284c7" },
            { d: "M 135 350 L 135 420 L 410 420", color: "#0f2942" },
            { d: "M 640 432 L 772 432 L 772 350", color: "#be123c" }
          ],
          la: { phi1: 1, phi2: 1, sync: 0, rw: 1, ab: "$0201", db: "$F4" }
        },
        {
          title: "Cycle 3 of 4: Dummy Read #1 at $0202 & ALU Adds $02 + $F4 = $F6 (Page Underflow!)",
          desc: "ALU adds PCL ($02) + Offset ($F4) = $F6, detecting a negative borrow across the page boundary ($02 -> $01). PCL updates to $F6 while PCH remains $02 ($02F6).",
          regs: { PC: "$02F6", A: "$05", X: "$00", Y: "$00", SP: "$FF", IR: "$D0", DL: "$EA", AB: "$0202", DB: "$EA" },
          flags: [0,0,1,0,0,0,0,0],
          activeMem: "$0202",
          latchState: "DUMMY READ",
          aluActive: true,
          aluLabel: "$02+$F4=$F6 (Borrow)",
          paths: [
            { d: "M 135 130 L 135 62 L 510 62 L 510 140", color: "#0284c7" },
            { d: "M 740 285 L 740 70 L 600 70 L 600 140", color: "#be123c" },
            { d: "M 555 285 L 555 325 L 430 325 L 430 78 L 165 78 L 165 130", color: "#d97706" },
            { d: "M 135 350 L 135 420 L 410 420", color: "#0f2942" }
          ],
          la: { phi1: 1, phi2: 1, sync: 0, rw: 1, ab: "$0202", db: "$EA" }
        },
        {
          title: "Cycle 4 of 4: Dummy Read #2 at Unadjusted $02F6 & ALU Fixes PCH ($02 - 1 = $01)",
          desc: "CPU performs a second dummy read at unadjusted $02F6 while the V-notched ALU decrements PCH ($02 - 1 = $01), settling PC on true target $01F6!",
          regs: { PC: "$01F6", A: "$05", X: "$00", Y: "$00", SP: "$FF", IR: "$D0", DL: "$XX", AB: "$02F6", DB: "$XX" },
          flags: [0,0,1,0,0,0,0,0],
          activeMem: "$02F6",
          latchState: "DUMMY READ",
          aluActive: true,
          aluLabel: "PCH - 1 -> $01",
          paths: [
            { d: "M 135 130 L 135 62 L 510 62 L 510 140", color: "#d97706" },
            { d: "M 555 285 L 555 325 L 430 325 L 430 78 L 165 78 L 165 130", color: "#0284c7" },
            { d: "M 135 350 L 135 420 L 410 420", color: "#0f2942" }
          ],
          la: { phi1: 1, phi2: 1, sync: 0, rw: 1, ab: "$02F6", db: "$XX" }
        }
      ]
    }
  };

  let currentKey = "idx_same";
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
        <text x="20" y="30" font-family="sans-serif" font-size="13" font-weight="bold" fill="#0f2942">MOS 6502 ORTHOGONAL DATA PATH — INDEXED ADDRESSING &amp; CONDITIONAL BRANCHES</text>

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
    const colW = 125;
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
