// MOS 6502 Part 5 Simulator Engine — Clean Non-Overlapping Layout & Interactive DIP Switches
(function () {
  let switchByte = 0x55; // Default 01010101b (alternating LED pattern)
  let currentScenario = "res";
  let currentStep = 0;
  let timer = null;

  function hex2(val) {
    return "$" + (val & 0xff).toString(16).toUpperCase().padStart(2, "0");
  }
  function bin8(val) {
    return (val & 0xff).toString(2).padStart(8, "0") + "b";
  }

  function buildScenarios(swVal) {
    const swHex = hex2(swVal);
    const swBin = bin8(swVal);
    const nFlag = (swVal & 0x80) ? 1 : 0;
    const zFlag = (swVal & 0xff) === 0 ? 1 : 0;

    return {
      res: {
        name: "/RES Cold-Boot Reset (7 Cycles)",
        steps: [
          {
            title: "Cycle 1 of 7: /RES Asserted LOW — Internal State Machine Reset",
            desc: "/RES goes LOW (0). The 6502 aborts current execution, drives R/W HIGH (1) to protect RAM, and initializes internal control latches.",
            regs: { PC: "$00FF", A: "$00", X: "$00", Y: "$00", SP: "$00", IR: "$00 (BRK/RES)", DL: "—" },
            flags: { N: 0, V: 0, U: 1, B: 0, D: 0, I: 0, Z: 0, C: 0 },
            leds: 0x00,
            activeBlocks: ["pla"],
            latchState: "",
            paths: [],
            memHighlight: null,
            la: { phi1: 1, phi2: 1, sync: 0, rw: 1, res: 0, csVia: 1, ab: "$00FF", db: "$XX" }
          },
          {
            title: "Cycle 2 of 7: /RES Released HIGH — Internal Startup Cycle",
            desc: "/RES returns HIGH (1). The PLA begins the 7-cycle reset sequence while keeping R/W = 1 (Read).",
            regs: { PC: "$00FF", A: "$00", X: "$00", Y: "$00", SP: "$00", IR: "$00 (RES)", DL: "—" },
            flags: { N: 0, V: 0, U: 1, B: 0, D: 0, I: 0, Z: 0, C: 0 },
            leds: 0x00,
            activeBlocks: ["pla", "pc"],
            latchState: "",
            paths: [],
            memHighlight: null,
            la: { phi1: 1, phi2: 1, sync: 0, rw: 1, res: 1, csVia: 1, ab: "$00FF", db: "$XX" }
          },
          {
            title: "Cycle 3 of 7: Dummy Stack Cycle 1 ($0100) — SP Decrements via V-Notched ALU",
            desc: "6502 reuses its interrupt state machine: places $0100 on AB0–15 with R/W = 1 (suppressing writes so RAM is untouched) while the V-notched ALU computes SP - 1 ($00 -> $FF).",
            regs: { PC: "$00FF", A: "$00", X: "$00", Y: "$00", SP: "$FF", IR: "$00 (RES)", DL: "—" },
            flags: { N: 0, V: 0, U: 1, B: 0, D: 0, I: 0, Z: 0, C: 0 },
            leds: 0x00,
            activeBlocks: ["sp", "alu", "abuf"],
            latchState: "",
            paths: [
              { d: "M 320 232 L 320 82 L 485 82 L 485 118", color: "#d97706" },
              { d: "M 270 254 L 135 254 L 135 275", color: "#0f2942" },
              { d: "M 135 347 L 135 416 L 395 416", color: "#0f2942" }
            ],
            memHighlight: null,
            la: { phi1: 1, phi2: 1, sync: 0, rw: 1, res: 1, csVia: 1, ab: "$0100", db: "$XX" }
          },
          {
            title: "Cycle 4 of 7: Dummy Stack Cycle 2 ($01FF) — SP Decrements ($FF -> $FE)",
            desc: "Second dummy read at $01FF (R/W = 1). V-notched ALU decrements Stack Pointer from $FF to $FE.",
            regs: { PC: "$00FF", A: "$00", X: "$00", Y: "$00", SP: "$FE", IR: "$00 (RES)", DL: "—" },
            flags: { N: 0, V: 0, U: 1, B: 0, D: 0, I: 0, Z: 0, C: 0 },
            leds: 0x00,
            activeBlocks: ["sp", "alu", "abuf"],
            latchState: "",
            paths: [
              { d: "M 320 232 L 320 82 L 485 82 L 485 118", color: "#d97706" },
              { d: "M 270 254 L 135 254 L 135 275", color: "#0f2942" },
              { d: "M 135 347 L 135 416 L 395 416", color: "#0f2942" }
            ],
            memHighlight: null,
            la: { phi1: 1, phi2: 1, sync: 0, rw: 1, res: 1, csVia: 1, ab: "$01FF", db: "$XX" }
          },
          {
            title: "Cycle 5 of 7: Dummy Stack Cycle 3 ($01FE) — SP = $FD & Interrupt Disable I = 1",
            desc: "Third dummy read at $01FE (R/W = 1). SP settles at $FD and the CPU sets Interrupt Disable (I = 1) so boot code runs uninterrupted.",
            regs: { PC: "$00FF", A: "$00", X: "$00", Y: "$00", SP: "$FD", IR: "$00 (RES)", DL: "—" },
            flags: { N: 0, V: 0, U: 1, B: 0, D: 0, I: 1, Z: 0, C: 0 },
            leds: 0x00,
            activeBlocks: ["sp", "alu", "abuf", "p"],
            latchState: "",
            paths: [
              { d: "M 320 232 L 320 82 L 485 82 L 485 118", color: "#d97706" },
              { d: "M 270 254 L 135 254 L 135 275", color: "#0f2942" },
              { d: "M 135 347 L 135 416 L 395 416", color: "#0f2942" }
            ],
            memHighlight: null,
            la: { phi1: 1, phi2: 1, sync: 0, rw: 1, res: 1, csVia: 1, ab: "$01FE", db: "$XX" }
          },
          {
            title: "Cycle 6 of 7: Fetch Reset Vector Low Byte ($FFFC -> PCL = $00)",
            desc: "CPU places $FFFC on AB0–15 (74LS138 asserts /CS_ROM). ROM drives $00 onto DB0–7; DB Latch captures $00 and routes it to PCL.",
            regs: { PC: "$0000", A: "$00", X: "$00", Y: "$00", SP: "$FD", IR: "$00 (RES)", DL: "$00" },
            flags: { N: 0, V: 0, U: 1, B: 0, D: 0, I: 1, Z: 0, C: 0 },
            leds: 0x00,
            activeBlocks: ["abuf", "dl", "pc"],
            latchState: "LATCHING $00",
            paths: [
              { d: "M 135 347 L 135 416 L 395 416", color: "#0f2942" },
              { d: "M 465 416 L 690 416 L 690 347", color: "#be123c" },
              { d: "M 690 280 L 690 66 L 172 66 L 172 118", color: "#0284c7" }
            ],
            memHighlight: { addr: "$FFFC", mode: "read" },
            la: { phi1: 1, phi2: 1, sync: 0, rw: 1, res: 1, csVia: 1, ab: "$FFFC", db: "$00" }
          },
          {
            title: "Cycle 7 of 7: Fetch Reset Vector High Byte ($FFFD -> PCH = $E0) — Boot Ready!",
            desc: "CPU reads $FFFD from ROM ($E0) via DB Latch into PCH. Program Counter is now $E000, ready to fetch the first boot instruction on the next cycle.",
            regs: { PC: "$E000", A: "$00", X: "$00", Y: "$00", SP: "$FD", IR: "$00 (RES)", DL: "$E0" },
            flags: { N: 0, V: 0, U: 1, B: 0, D: 0, I: 1, Z: 0, C: 0 },
            leds: 0x00,
            activeBlocks: ["abuf", "dl", "pc"],
            latchState: "LATCHING $E0",
            paths: [
              { d: "M 135 347 L 135 416 L 395 416", color: "#0f2942" },
              { d: "M 465 416 L 690 416 L 690 347", color: "#be123c" },
              { d: "M 690 280 L 690 66 L 98 66 L 98 118", color: "#0284c7" }
            ],
            memHighlight: { addr: "$FFFD", mode: "read" },
            la: { phi1: 1, phi2: 1, sync: 0, rw: 1, res: 1, csVia: 1, ab: "$FFFD", db: "$E0" }
          }
        ]
      },

      lda: {
        name: "LDA $8001 (Read DIP Switches, 4 Cycles)",
        steps: [
          {
            title: "Cycle 1 of 4: Fetch Opcode $AD (LDA Absolute) from $E000 (SYNC = 1)",
            desc: "PC ($E000) is driven onto AB0–15. ROM returns opcode $AD via DB Latch into the Instruction Register (IR). PC increments to $E001.",
            regs: { PC: "$E001", A: "$00", X: "$00", Y: "$00", SP: "$FD", IR: "$AD (LDA abs)", DL: "$AD" },
            flags: { N: 0, V: 0, U: 1, B: 0, D: 0, I: 1, Z: 0, C: 0 },
            leds: 0x00,
            activeBlocks: ["pc", "abuf", "dl", "ir", "pla"],
            latchState: "LATCHING $AD",
            paths: [
              { d: "M 135 200 L 135 275", color: "#0f2942" },
              { d: "M 135 347 L 135 416 L 395 416", color: "#0f2942" },
              { d: "M 465 416 L 690 416 L 690 347", color: "#be123c" },
              { d: "M 690 280 L 690 66 L 690 118", color: "#0284c7" }
            ],
            memHighlight: { addr: "$E000", mode: "read" },
            la: { phi1: 1, phi2: 1, sync: 1, rw: 1, res: 1, csVia: 1, ab: "$E000", db: "$AD" }
          },
          {
            title: "Cycle 2 of 4: Fetch Address Low Byte ADL ($01) from $E001",
            desc: "PC ($E001) reads low address byte $01 from ROM into DB Latch / ABL buffer. PC increments to $E002.",
            regs: { PC: "$E002", A: "$00", X: "$00", Y: "$00", SP: "$FD", IR: "$AD (LDA abs)", DL: "$01" },
            flags: { N: 0, V: 0, U: 1, B: 0, D: 0, I: 1, Z: 0, C: 0 },
            leds: 0x00,
            activeBlocks: ["pc", "abuf", "dl"],
            latchState: "LATCHING $01",
            paths: [
              { d: "M 135 200 L 135 275", color: "#0f2942" },
              { d: "M 135 347 L 135 416 L 395 416", color: "#0f2942" },
              { d: "M 465 416 L 690 416 L 690 347", color: "#be123c" },
              { d: "M 690 280 L 690 74 L 180 74 L 180 275", color: "#0284c7" }
            ],
            memHighlight: { addr: "$E001", mode: "read" },
            la: { phi1: 1, phi2: 1, sync: 0, rw: 1, res: 1, csVia: 1, ab: "$E001", db: "$01" }
          },
          {
            title: "Cycle 3 of 4: Fetch Address High Byte ADH ($80) from $E002",
            desc: "PC ($E002) reads high address byte $80 from ROM into DB Latch / ABH buffer. PC increments to $E003.",
            regs: { PC: "$E003", A: "$00", X: "$00", Y: "$00", SP: "$FD", IR: "$AD (LDA abs)", DL: "$80" },
            flags: { N: 0, V: 0, U: 1, B: 0, D: 0, I: 1, Z: 0, C: 0 },
            leds: 0x00,
            activeBlocks: ["pc", "abuf", "dl"],
            latchState: "LATCHING $80",
            paths: [
              { d: "M 135 200 L 135 275", color: "#0f2942" },
              { d: "M 135 347 L 135 416 L 395 416", color: "#0f2942" },
              { d: "M 465 416 L 690 416 L 690 347", color: "#be123c" },
              { d: "M 690 280 L 690 74 L 90 74 L 90 275", color: "#0284c7" }
            ],
            memHighlight: { addr: "$E002", mode: "read" },
            la: { phi1: 1, phi2: 1, sync: 0, rw: 1, res: 1, csVia: 1, ab: "$E002", db: "$80" }
          },
          {
            title: `Cycle 4 of 4: Assert /CS_VIA=0 & Read DIP Switches (${swHex}) from $8001 into A`,
            desc: `Address $8001 (A15:A13=100) asserts /CS_VIA LOW during Phi-2. The 6522 VIA drives DIP switch byte ${swHex} (${swBin}) onto DB0–7, latching into DB Latch and loading Accumulator A (N=${nFlag}, Z=${zFlag}).`,
            regs: { PC: "$E003", A: swHex, X: "$00", Y: "$00", SP: "$FD", IR: "$AD (LDA abs)", DL: swHex },
            flags: { N: nFlag, V: 0, U: 1, B: 0, D: 0, I: 1, Z: zFlag, C: 0 },
            leds: 0x00,
            activeBlocks: ["abuf", "via", "dl", "acc", "p"],
            latchState: `LATCHING ${swHex}`,
            paths: [
              { d: "M 135 347 L 135 416 L 810 416 L 810 347", color: "#0f2942" },
              { d: "M 775 347 L 775 385 L 690 385 L 690 347", color: "#be123c" },
              { d: "M 690 280 L 690 66 L 347 66 L 347 118", color: "#0284c7" }
            ],
            memHighlight: { addr: "$8001", mode: "read" },
            la: { phi1: 1, phi2: 1, sync: 0, rw: 1, res: 1, csVia: 0, ab: "$8001", db: swHex }
          }
        ]
      },

      sta: {
        name: "STA $8000 (Write DIP Pattern to LEDs, 4 Cycles)",
        steps: [
          {
            title: "Cycle 1 of 4: Fetch Opcode $8D (STA Absolute) from $E003 (SYNC = 1)",
            desc: `Accumulator A holds ${swHex} (from your DIP switches). PC ($E003) fetches opcode $8D into IR. PC increments to $E004.`,
            regs: { PC: "$E004", A: swHex, X: "$00", Y: "$00", SP: "$FD", IR: "$8D (STA abs)", DL: "$8D" },
            flags: { N: nFlag, V: 0, U: 1, B: 0, D: 0, I: 1, Z: zFlag, C: 0 },
            leds: 0x00,
            activeBlocks: ["pc", "abuf", "dl", "ir", "pla"],
            latchState: "LATCHING $8D",
            paths: [
              { d: "M 135 200 L 135 275", color: "#0f2942" },
              { d: "M 135 347 L 135 416 L 395 416", color: "#0f2942" },
              { d: "M 465 416 L 690 416 L 690 347", color: "#be123c" },
              { d: "M 690 280 L 690 66 L 690 118", color: "#0284c7" }
            ],
            memHighlight: { addr: "$E003", mode: "read" },
            la: { phi1: 1, phi2: 1, sync: 1, rw: 1, res: 1, csVia: 1, ab: "$E003", db: "$8D" }
          },
          {
            title: "Cycle 2 of 4: Fetch Address Low Byte ADL ($00) from $E004",
            desc: "PC ($E004) reads low address byte $00 from ROM into DB Latch / ABL buffer. PC increments to $E005.",
            regs: { PC: "$E005", A: swHex, X: "$00", Y: "$00", SP: "$FD", IR: "$8D (STA abs)", DL: "$00" },
            flags: { N: nFlag, V: 0, U: 1, B: 0, D: 0, I: 1, Z: zFlag, C: 0 },
            leds: 0x00,
            activeBlocks: ["pc", "abuf", "dl"],
            latchState: "LATCHING $00",
            paths: [
              { d: "M 135 200 L 135 275", color: "#0f2942" },
              { d: "M 135 347 L 135 416 L 395 416", color: "#0f2942" },
              { d: "M 465 416 L 690 416 L 690 347", color: "#be123c" },
              { d: "M 690 280 L 690 74 L 180 74 L 180 275", color: "#0284c7" }
            ],
            memHighlight: { addr: "$E004", mode: "read" },
            la: { phi1: 1, phi2: 1, sync: 0, rw: 1, res: 1, csVia: 1, ab: "$E004", db: "$00" }
          },
          {
            title: "Cycle 3 of 4: Fetch Address High Byte ADH ($80) from $E005",
            desc: "PC ($E005) reads high address byte $80 from ROM into DB Latch / ABH buffer. PC increments to $E006.",
            regs: { PC: "$E006", A: swHex, X: "$00", Y: "$00", SP: "$FD", IR: "$8D (STA abs)", DL: "$80" },
            flags: { N: nFlag, V: 0, U: 1, B: 0, D: 0, I: 1, Z: zFlag, C: 0 },
            leds: 0x00,
            activeBlocks: ["pc", "abuf", "dl"],
            latchState: "LATCHING $80",
            paths: [
              { d: "M 135 200 L 135 275", color: "#0f2942" },
              { d: "M 135 347 L 135 416 L 395 416", color: "#0f2942" },
              { d: "M 465 416 L 690 416 L 690 347", color: "#be123c" },
              { d: "M 690 280 L 690 74 L 90 74 L 90 275", color: "#0284c7" }
            ],
            memHighlight: { addr: "$E005", mode: "read" },
            la: { phi1: 1, phi2: 1, sync: 0, rw: 1, res: 1, csVia: 1, ab: "$E005", db: "$80" }
          },
          {
            title: `Cycle 4 of 4: Write ${swHex} to $8000 (R/W = 0, /CS_VIA = 0) — Latch Port B LEDs!`,
            desc: `Address $8000 asserts /CS_VIA LOW with R/W = 0 (Write). Accumulator A (${swHex}) routes through DB Latch onto DB0–7 and latches into 6522 VIA Output Register B on falling Phi-2, updating LEDs PB7–PB0!`,
            regs: { PC: "$E006", A: swHex, X: "$00", Y: "$00", SP: "$FD", IR: "$8D (STA abs)", DL: swHex },
            flags: { N: nFlag, V: 0, U: 1, B: 0, D: 0, I: 1, Z: zFlag, C: 0 },
            leds: swVal,
            activeBlocks: ["abuf", "acc", "dl", "via"],
            latchState: `DRIVING ${swHex}`,
            paths: [
              { d: "M 135 347 L 135 416 L 810 416 L 810 347", color: "#0f2942" },
              { d: "M 347 118 L 347 66 L 690 66 L 690 280", color: "#0284c7" },
              { d: "M 690 347 L 690 385 L 775 385 L 775 347", color: "#be123c" }
            ],
            memHighlight: { addr: "$8000", mode: "write" },
            la: { phi1: 1, phi2: 1, sync: 0, rw: 0, res: 1, csVia: 0, ab: "$8000", db: swHex }
          }
        ]
      }
    };
  }

  function renderSwitches() {
    const row = document.getElementById("dipRow");
    let html = "";
    for (let bit = 7; bit >= 0; bit--) {
      const isOn = ((switchByte >> bit) & 1) === 1;
      html += `
        <div class="dip-switch ${isOn ? "on" : ""}" data-bit="${bit}" title="Toggle SW${bit}">
          <div class="dip-knob"></div>
          <div class="dip-bit">${isOn ? "1" : "0"}</div>
          <div class="dip-lbl">SW${bit}</div>
        </div>`;
    }
    row.innerHTML = html;
    document.getElementById("dipHexBadge").textContent = `${hex2(switchByte)} (${bin8(switchByte)})`;

    row.querySelectorAll(".dip-switch").forEach((el) => {
      el.addEventListener("click", () => {
        const b = parseInt(el.dataset.bit, 10);
        switchByte ^= (1 << b);
        renderSwitches();
        render();
      });
    });
  }

  function renderSvg(step) {
    const isAct = (id) => step.activeBlocks.includes(id);
    const strokeOf = (id, defColor) => (isAct(id) ? "#0284c7" : defColor);
    const fillOf = (id, defFill, actFill) => (isAct(id) ? actFill : defFill);

    const animatedPaths = step.paths.map((p) => `
      <path d="${p.d}" fill="none" stroke="${p.color}" stroke-width="3.2" class="bus-flow" marker-end="url(#arrFlow)" />
    `).join("");

    const latchBadge = step.latchState
      ? `<rect x="645" y="331" width="90" height="14" rx="3" fill="#be123c" />
         <text x="690" y="341" font-family="monospace" font-size="8.5" font-weight="bold" text-anchor="middle" fill="#ffffff">${step.latchState}</text>`
      : "";

    document.getElementById("svgContainer").innerHTML = `
      <svg viewBox="0 0 880 450" width="100%" height="auto" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <marker id="arrFlow" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#0f2942" />
          </marker>
        </defs>

        <!-- Outer Frame -->
        <rect x="4" y="4" width="872" height="442" rx="8" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.5" />

        <!-- Horizontal Orthogonal Bus Corridors -->
        <rect x="40" y="58" width="700" height="28" rx="4" fill="#e0f2fe" stroke="#bae6fd" />
        <text x="46" y="52" font-family="sans-serif" font-size="10.5" font-weight="bold" fill="#0284c7">INTERNAL 8-BIT DATA BUS (IDB — PARALLEL MANHATTAN LANES)</text>

        <rect x="40" y="406" width="800" height="22" rx="4" fill="#e2e8f0" stroke="#94a3b8" />
        <text x="230" y="440" font-family="sans-serif" font-size="10.5" font-weight="bold" text-anchor="middle" fill="#0f2942">EXTERNAL 16-BIT ADDRESS BUS (AB0–AB15)</text>
        <text x="640" y="440" font-family="sans-serif" font-size="10.5" font-weight="bold" text-anchor="middle" fill="#be123c">EXTERNAL 8-BIT DATA BUS (DB0–DB7)</text>

        <!-- Static Orthogonal Connections -->
        <line x1="135" y1="86" x2="135" y2="118" stroke="#94a3b8" stroke-width="1.5" />
        <line x1="135" y1="200" x2="135" y2="275" stroke="#94a3b8" stroke-width="1.5" />
        <line x1="135" y1="347" x2="135" y2="406" stroke="#94a3b8" stroke-width="1.5" />
        <line x1="347" y1="86" x2="347" y2="118" stroke="#94a3b8" stroke-width="1.5" />
        <line x1="518" y1="86" x2="518" y2="118" stroke="#94a3b8" stroke-width="1.5" />
        <line x1="690" y1="86" x2="690" y2="118" stroke="#94a3b8" stroke-width="1.5" />
        <line x1="690" y1="347" x2="690" y2="406" stroke="#94a3b8" stroke-width="1.5" />
        <line x1="792" y1="347" x2="792" y2="406" stroke="#94a3b8" stroke-width="1.5" />

        <!-- Column 1: Program Counter & Address Buffers -->
        <rect x="55" y="118" width="160" height="82" rx="6" fill="${fillOf("pc", "#ffffff", "#e0f2fe")}" stroke="${strokeOf("pc", "#0f2942")}" stroke-width="2" />
        <text x="135" y="138" font-family="sans-serif" font-size="11.5" font-weight="bold" text-anchor="middle" fill="#0f2942">Program Counter</text>
        <text x="135" y="162" font-family="monospace" font-size="14" font-weight="bold" text-anchor="middle" fill="#0284c7">${step.regs.PC}</text>
        <text x="135" y="182" font-family="monospace" font-size="10" text-anchor="middle" fill="#475569">PCH | PCL</text>

        <rect x="55" y="275" width="160" height="72" rx="6" fill="${fillOf("abuf", "#ffffff", "#e0f2fe")}" stroke="${strokeOf("abuf", "#0f2942")}" stroke-width="2" />
        <text x="135" y="297" font-family="sans-serif" font-size="11.5" font-weight="bold" text-anchor="middle" fill="#0f2942">Address Buffer</text>
        <text x="135" y="318" font-family="monospace" font-size="12.5" font-weight="bold" text-anchor="middle" fill="#0f2942">${step.la.ab}</text>
        <text x="135" y="335" font-family="sans-serif" font-size="9.5" text-anchor="middle" fill="#64748b">ABH : ABL</text>

        <!-- Column 2: Register File -->
        <rect x="255" y="118" width="185" height="229" rx="6" fill="#ffffff" stroke="#0f2942" stroke-width="2" />
        <text x="347" y="138" font-family="sans-serif" font-size="11.5" font-weight="bold" text-anchor="middle" fill="#0f2942">8-Bit Registers</text>

        <rect x="270" y="148" width="155" height="34" rx="4" fill="${fillOf("acc", "#f1f5f9", "#dcfce7")}" stroke="${strokeOf("acc", "#94a3b8")}" stroke-width="1.5" />
        <text x="347" y="169" font-family="monospace" font-size="12" font-weight="bold" text-anchor="middle" fill="#0f2942">Acc (A): ${step.regs.A}</text>

        <rect x="270" y="190" width="155" height="30" rx="4" fill="#f1f5f9" stroke="#94a3b8" />
        <text x="347" y="209" font-family="monospace" font-size="11" font-weight="bold" text-anchor="middle" fill="#334155">X: ${step.regs.X} | Y: ${step.regs.Y}</text>

        <rect x="270" y="228" width="155" height="44" rx="4" fill="${fillOf("sp", "#fef3c7", "#fde68a")}" stroke="#d97706" stroke-width="1.5" />
        <text x="347" y="247" font-family="monospace" font-size="11.5" font-weight="bold" text-anchor="middle" fill="#92400e">SP: ${step.regs.SP}</text>
        <text x="347" y="263" font-family="monospace" font-size="9.5" text-anchor="middle" fill="#92400e">Stack: $01${step.regs.SP.replace("$", "")}</text>

        <rect x="270" y="280" width="155" height="54" rx="4" fill="${fillOf("p", "#f1f5f9", "#fee2e2")}" stroke="#94a3b8" />
        <text x="347" y="298" font-family="sans-serif" font-size="10.5" font-weight="bold" text-anchor="middle" fill="#0f2942">Status Reg (P)</text>
        <text x="347" y="315" font-family="monospace" font-size="11" font-weight="bold" text-anchor="middle" fill="#be123c">${step.flags.N}${step.flags.V}1${step.flags.B}${step.flags.D}${step.flags.I}${step.flags.Z}${step.flags.C}</text>
        <text x="347" y="328" font-family="monospace" font-size="9.5" text-anchor="middle" fill="#475569">N V - B D I Z C</text>

        <!-- Column 3: Classic V-Notched Datasheet ALU -->
        <polygon points="458,118 504,118 518,144 532,118 578,118 558,215 478,215"
                 fill="${fillOf("alu", "#fef3c7", "#fde047")}" stroke="#b45309" stroke-width="2.5" />
        <text x="518" y="170" font-family="sans-serif" font-size="12" font-weight="bold" text-anchor="middle" fill="#92400e">V-ALU</text>
        <text x="518" y="186" font-family="sans-serif" font-size="9.5" text-anchor="middle" fill="#78350f">A / B Inputs</text>

        <!-- Control / PLA Box below ALU -->
        <rect x="458" y="245" width="120" height="102" rx="6" fill="${fillOf("pla", "#e0f2fe", "#bae6fd")}" stroke="#0284c7" stroke-width="1.8" />
        <text x="518" y="268" font-family="sans-serif" font-size="11" font-weight="bold" text-anchor="middle" fill="#0f2942">Decode PLA</text>
        <text x="518" y="288" font-family="monospace" font-size="10.5" font-weight="bold" text-anchor="middle" fill="#be123c">R/W = ${step.la.rw}</text>
        <text x="518" y="306" font-family="monospace" font-size="10.5" font-weight="bold" text-anchor="middle" fill="#0369a1">SYNC = ${step.la.sync}</text>
        <text x="518" y="324" font-family="monospace" font-size="10.5" font-weight="bold" text-anchor="middle" fill="${step.la.csVia === 0 ? "#15803d" : "#475569"}">/CS_VIA = ${step.la.csVia}</text>

        <!-- Column 4: IR & DB Latch (Strictly Left of x=740, Zero Overlap!) -->
        <rect x="615" y="118" width="120" height="68" rx="6" fill="${fillOf("ir", "#ffffff", "#e0f2fe")}" stroke="${strokeOf("ir", "#0f2942")}" stroke-width="2" />
        <text x="675" y="139" font-family="sans-serif" font-size="11" font-weight="bold" text-anchor="middle" fill="#0f2942">Instr Reg (IR)</text>
        <text x="675" y="162" font-family="monospace" font-size="11" font-weight="bold" text-anchor="middle" fill="#0284c7">${step.regs.IR}</text>

        <rect x="615" y="280" width="120" height="67" rx="6" fill="${fillOf("dl", "#ffe4e6", "#fecdd3")}" stroke="#be123c" stroke-width="2" />
        <text x="675" y="301" font-family="sans-serif" font-size="11" font-weight="bold" text-anchor="middle" fill="#be123c">DB Latch (DL)</text>
        <text x="675" y="321" font-family="monospace" font-size="13" font-weight="bold" text-anchor="middle" fill="#881337">${step.regs.DL}</text>
        ${latchBadge}

        <!-- Column 5: External 6522 VIA Block (Dedicated Right Corridor x=748..862 — Completely Separate!) -->
        <rect x="748" y="185" width="114" height="162" rx="6" fill="${fillOf("via", "#f1f5f9", "#dcfce7")}" stroke="${isAct("via") ? "#15803d" : "#475569"}" stroke-width="2.2" />
        <text x="805" y="207" font-family="sans-serif" font-size="11.5" font-weight="bold" text-anchor="middle" fill="#0f2942">6522 VIA</text>
        <text x="805" y="223" font-family="monospace" font-size="9.5" text-anchor="middle" fill="#475569">$8000–$800F</text>
        <rect x="756" y="234" width="98" height="44" rx="4" fill="#ffffff" stroke="#94a3b8" />
        <text x="805" y="251" font-family="sans-serif" font-size="9.5" font-weight="bold" text-anchor="middle" fill="#0369a1">Port A ($8001)</text>
        <text x="805" y="268" font-family="monospace" font-size="11" font-weight="bold" text-anchor="middle" fill="#0f2942">SW: ${hex2(switchByte)}</text>

        <rect x="756" y="286" width="98" height="48" rx="4" fill="#ffffff" stroke="#94a3b8" />
        <text x="805" y="303" font-family="sans-serif" font-size="9.5" font-weight="bold" text-anchor="middle" fill="#15803d">Port B ($8000)</text>
        <text x="805" y="321" font-family="monospace" font-size="11" font-weight="bold" text-anchor="middle" fill="#15803d">LED: ${hex2(step.leds)}</text>

        <!-- Animated Manhattan Data-Flow Traces -->
        ${animatedPaths}
      </svg>
    `;
  }

  function renderLogicAnalyzer(steps, activeIdx) {
    const signals = [
      { key: "phi1", label: "PHI 1", type: "clock", color: "#94a3b8" },
      { key: "phi2", label: "PHI 2", type: "clock", color: "#38bdf8" },
      { key: "sync", label: "SYNC", type: "bit", color: "#a855f7" },
      { key: "rw", label: "R/W", type: "bit", color: "#22c55e" },
      { key: "res", label: "/RES", type: "bit", color: "#f97316" },
      { key: "csVia", label: "/CS_VIA", type: "bit", color: "#f43f5e" },
      { key: "ab", label: "AB0-15", type: "bus", color: "#38bdf8" },
      { key: "db", label: "DB0-7", type: "bus", color: "#fbbf24" }
    ];

    const colW = 105;
    const leftPad = 85;
    const totalW = leftPad + steps.length * colW + 20;
    const rowH = 32;
    const totalH = signals.length * rowH + 34;

    let svg = `<svg viewBox="0 0 ${totalW} ${totalH}" width="100%" height="auto" xmlns="http://www.w3.org/2000/svg">`;
    svg += `<rect x="${leftPad + activeIdx * colW}" y="22" width="${colW}" height="${signals.length * rowH}" fill="rgba(56,189,248,0.14)" stroke="#38bdf8" stroke-width="1" />`;

    steps.forEach((st, i) => {
      const cx = leftPad + i * colW + colW / 2;
      svg += `<text x="${cx}" y="15" font-family="monospace" font-size="11" font-weight="bold" text-anchor="middle" fill="${i === activeIdx ? "#38bdf8" : "#94a3b8"}">Cyc ${i + 1}</text>`;
      svg += `<line x1="${leftPad + i * colW}" y1="22" x2="${leftPad + i * colW}" y2="${22 + signals.length * rowH}" stroke="#1e293b" stroke-width="1" />`;
    });

    signals.forEach((sig, rIdx) => {
      const yTop = 26 + rIdx * rowH;
      const yBot = yTop + 18;
      const yMid = (yTop + yBot) / 2;
      svg += `<text x="76" y="${yMid + 4}" font-family="monospace" font-size="11" font-weight="bold" text-anchor="end" fill="${sig.color}">${sig.label}</text>`;

      if (sig.type === "clock") {
        let d = "";
        steps.forEach((_, i) => {
          const x0 = leftPad + i * colW;
          const xHalf = x0 + colW * 0.45;
          const xEnd = x0 + colW;
          if (sig.key === "phi1") {
            d += `M ${x0} ${yBot} L ${x0} ${yTop} L ${xHalf - 4} ${yTop} L ${xHalf - 4} ${yBot} L ${xEnd} ${yBot} `;
          } else {
            d += `M ${x0} ${yBot} L ${xHalf + 4} ${yBot} L ${xHalf + 4} ${yTop} L ${xEnd - 4} ${yTop} L ${xEnd - 4} ${yBot} L ${xEnd} ${yBot} `;
          }
        });
        svg += `<path d="${d}" fill="none" stroke="${sig.color}" stroke-width="1.8" />`;
      } else if (sig.type === "bit") {
        let d = "";
        steps.forEach((st, i) => {
          const x0 = leftPad + i * colW;
          const x1 = x0 + colW;
          const y = st.la[sig.key] === 1 ? yTop : yBot;
          if (i === 0) d += `M ${x0} ${y} L ${x1} ${y} `;
          else d += `L ${x0} ${y} L ${x1} ${y} `;
        });
        svg += `<path d="${d}" fill="none" stroke="${sig.color}" stroke-width="2" />`;
      } else {
        steps.forEach((st, i) => {
          const x0 = leftPad + i * colW + 3;
          const x1 = leftPad + (i + 1) * colW - 3;
          const val = st.la[sig.key];
          svg += `<polygon points="${x0},${yMid} ${x0 + 6},${yTop} ${x1 - 6},${yTop} ${x1},${yMid} ${x1 - 6},${yBot} ${x0 + 6},${yBot}" fill="rgba(15,23,42,0.85)" stroke="${sig.color}" stroke-width="1.5" />`;
          svg += `<text x="${(x0 + x1) / 2}" y="${yMid + 4}" font-family="monospace" font-size="10.5" font-weight="bold" text-anchor="middle" fill="#f8fafc">${val}</text>`;
        });
      }
    });

    svg += `</svg>`;
    document.getElementById("laContainer").innerHTML = svg;
  }

  function render() {
    const scenarios = buildScenarios(switchByte);
    const scen = scenarios[currentScenario];
    const step = scen.steps[currentStep];

    document.getElementById("cycleTitle").textContent = step.title;
    document.getElementById("cycleDesc").textContent = step.desc;

    // Status Flags
    const flagOrder = ["N", "V", "U", "B", "D", "I", "Z", "C"];
    const flagLabels = ["N", "V", "-", "B", "D", "I", "Z", "C"];
    document.getElementById("flagGrid").innerHTML = flagOrder.map((k, i) => {
      const v = step.flags[k];
      return `<div class="flag-cell ${v ? "set" : ""}">
        <div class="flag-val">${v}</div>
        <div class="flag-lbl">${flagLabels[i]}</div>
      </div>`;
    }).join("");

    // LEDs
    let ledHtml = "";
    for (let bit = 7; bit >= 0; bit--) {
      const on = ((step.leds >> bit) & 1) === 1;
      ledHtml += `<div class="led-item">
        <div class="led-bulb ${on ? "on" : ""}"></div>
        <div class="led-lbl">PB${bit}</div>
      </div>`;
    }
    document.getElementById("ledRow").innerHTML = ledHtml;
    document.getElementById("ledHexBadge").textContent = `${hex2(step.leds)} (${bin8(step.leds)})`;

    // Memory Map Table
    const memRows = [
      { addr: "$E000", val: "$AD", desc: "ROM: LDA $8001 (Opcode)" },
      { addr: "$E001", val: "$01", desc: "ROM: ADL ($01)" },
      { addr: "$E002", val: "$80", desc: "ROM: ADH ($80)" },
      { addr: "$E003", val: "$8D", desc: "ROM: STA $8000 (Opcode)" },
      { addr: "$E004", val: "$00", desc: "ROM: ADL ($00)" },
      { addr: "$E005", val: "$80", desc: "ROM: ADH ($80)" },
      { addr: "$8000", val: hex2(step.leds), desc: "6522 VIA Port B (Output LEDs)" },
      { addr: "$8001", val: hex2(switchByte), desc: "6522 VIA Port A (DIP Switches)" },
      { addr: "$FFFC", val: "$00", desc: "ROM: /RES Vector Low (PCL)" },
      { addr: "$FFFD", val: "$E0", desc: "ROM: /RES Vector High (PCH)" }
    ];
    document.getElementById("memBody").innerHTML = memRows.map((r) => {
      let cls = "";
      if (step.memHighlight && step.memHighlight.addr === r.addr) {
        cls = step.memHighlight.mode === "write" ? "mem-active-write" : "mem-active-read";
      }
      return `<tr class="${cls}"><td>${r.addr}</td><td>${r.val}</td><td>${r.desc}</td></tr>`;
    }).join("");

    renderSvg(step);
    renderLogicAnalyzer(scen.steps, currentStep);
  }

  document.getElementById("scenarioBtns").addEventListener("click", (e) => {
    if (e.target.dataset.scen) {
      currentScenario = e.target.dataset.scen;
      currentStep = 0;
      document.querySelectorAll("#scenarioBtns button").forEach((b) => b.classList.remove("active"));
      e.target.classList.add("active");
      render();
    }
  });

  document.getElementById("prevBtn").addEventListener("click", () => {
    if (currentStep > 0) {
      currentStep--;
      render();
    }
  });

  document.getElementById("nextBtn").addEventListener("click", () => {
    const max = buildScenarios(switchByte)[currentScenario].steps.length - 1;
    if (currentStep < max) {
      currentStep++;
      render();
    }
  });

  document.getElementById("resetBtn").addEventListener("click", () => {
    clearInterval(timer);
    timer = null;
    document.getElementById("autoBtn").textContent = "Auto Play";
    currentStep = 0;
    render();
  });

  document.getElementById("autoBtn").addEventListener("click", () => {
    if (timer) {
      clearInterval(timer);
      timer = null;
      document.getElementById("autoBtn").textContent = "Auto Play";
      return;
    }
    document.getElementById("autoBtn").textContent = "Pause";
    timer = setInterval(() => {
      const max = buildScenarios(switchByte)[currentScenario].steps.length - 1;
      if (currentStep < max) {
        currentStep++;
        render();
      } else {
        clearInterval(timer);
        timer = null;
        document.getElementById("autoBtn").textContent = "Auto Play";
      }
    }, 1300);
  });

  renderSwitches();
  render();
})();
