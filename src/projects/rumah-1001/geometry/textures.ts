import * as THREE from 'three'

/**
 * Procedural CanvasTexture set for Rumah 1001.
 * Includes Andesite stone, teak/WPC planks, matte pavers, High-SRI Cool-Roof
 * light-grey Twinwall uPVC roofing, mineral plaster, official badminton court
 * markings, linen curtains, and the backlit `RUMAH 1001` address plaque.
 */
export interface Rumah1001TextureSet {
  andesiteStone: THREE.CanvasTexture
  woodPlank: THREE.CanvasTexture
  pavingBlock: THREE.CanvasTexture
  coolRibbedRoof: THREE.CanvasTexture
  plasterWall: THREE.CanvasTexture
  curtainLinen: THREE.CanvasTexture
  badmintonCourt: THREE.CanvasTexture
  plaque1001: THREE.CanvasTexture
  parcelLabel: THREE.CanvasTexture
  asphaltRoad: THREE.CanvasTexture
  dispose: () => void
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')!
  return [canvas, ctx]
}

function configureTiling(
  canvas: HTMLCanvasElement,
  repeatX: number,
  repeatY: number,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas)
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(repeatX, repeatY)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

/**
 * Generates procedural Indonesian architectural textures for Rumah 1001.
 */
export function createRumah1001Textures(): Rumah1001TextureSet {
  // 1. Stacked Indonesian Andesite stone cladding
  const [stoneC, sCtx] = makeCanvas(256, 256)
  sCtx.fillStyle = '#4b4844'
  sCtx.fillRect(0, 0, 256, 256)
  const rows = 8
  const rowH = 256 / rows
  const tones = ['#57534e', '#4f4b47', '#615c56', '#45423e', '#5c5852']
  for (let r = 0; r < rows; r++) {
    let x = (r % 2) * -32
    let idx = r * 3
    while (x < 256) {
      const w = 52 + ((idx * 19) % 44)
      sCtx.fillStyle = tones[idx % tones.length] ?? '#57534e'
      sCtx.fillRect(x + 1, r * rowH + 1, w - 2, rowH - 2)
      x += w
      idx++
    }
  }
  const andesiteStone = configureTiling(stoneC, 2, 2)

  // 2. Warm Ulin / WPC horizontal wood planks
  const [woodC, wCtx] = makeCanvas(256, 256)
  wCtx.fillStyle = '#8b5a34'
  wCtx.fillRect(0, 0, 256, 256)
  const planks = 8
  const plankH = 256 / planks
  const woodTones = ['#9a6539', '#8f5d34', '#a46e41', '#85552f']
  for (let p = 0; p < planks; p++) {
    wCtx.fillStyle = woodTones[p % woodTones.length] ?? '#9a6539'
    wCtx.fillRect(0, p * plankH, 256, plankH - 2)
    wCtx.fillStyle = 'rgba(42, 22, 10, 0.12)'
    for (let g = 0; g < 6; g++) {
      wCtx.fillRect(0, p * plankH + 4 + g * 4, 256, 1)
    }
    wCtx.fillStyle = '#3f2412'
    wCtx.fillRect(0, (p + 1) * plankH - 2, 256, 2)
  }
  const woodPlank = configureTiling(woodC, 2, 2)

  // 3. Anti-slip matte paving block driveway grid
  const [paverC, pCtx] = makeCanvas(256, 256)
  pCtx.fillStyle = '#78716c'
  pCtx.fillRect(0, 0, 256, 256)
  const pCols = 4
  const pRows = 8
  const pw = 256 / pCols
  const ph = 256 / pRows
  const paverTones = ['#a8a29e', '#9c9691', '#b0aaa5', '#958f8a']
  for (let r = 0; r < pRows; r++) {
    for (let c = 0; c < pCols; c++) {
      const offsetX = (r % 2) * (pw / 2)
      pCtx.fillStyle = paverTones[(r * 3 + c) % paverTones.length] ?? '#a8a29e'
      pCtx.fillRect((c * pw + offsetX) % 256 + 1, r * ph + 1, pw - 2, ph - 2)
    }
  }
  const pavingBlock = configureTiling(paverC, 6, 4)

  // 4. High-SRI Cool-Roof Twinwall uPVC (Alderon-style light warm grey / off-white)
  const [roofC, rCtx] = makeCanvas(256, 256)
  rCtx.fillStyle = '#dde2e8'
  rCtx.fillRect(0, 0, 256, 256)
  for (let x = 0; x < 256; x += 22) {
    // Raised reflective twinwall ridge + soft shadow groove
    rCtx.fillStyle = '#eef2f6'
    rCtx.fillRect(x, 0, 10, 256)
    rCtx.fillStyle = '#bcc6d2'
    rCtx.fillRect(x + 10, 0, 3, 256)
    rCtx.fillStyle = '#cfd7e0'
    rCtx.fillRect(x + 13, 0, 9, 256)
  }
  const coolRibbedRoof = configureTiling(roofC, 6, 3)

  // 5. Subtle warm Indonesian mineral plaster
  const [plasterC, plCtx] = makeCanvas(128, 128)
  plCtx.fillStyle = '#f6f3ed'
  plCtx.fillRect(0, 0, 128, 128)
  for (let i = 0; i < 650; i++) {
    const px = (i * 53) % 128
    const py = (i * 97) % 128
    plCtx.fillStyle = i % 2 === 0 ? 'rgba(180,170,155,0.12)' : 'rgba(255,255,255,0.22)'
    plCtx.fillRect(px, py, 2, 2)
  }
  const plasterWall = configureTiling(plasterC, 4, 4)

  // 6. Pleated warm linen curtain fabric
  const [curtainC, cCtx] = makeCanvas(128, 128)
  cCtx.fillStyle = '#efe9de'
  cCtx.fillRect(0, 0, 128, 128)
  for (let x = 0; x < 128; x += 16) {
    cCtx.fillStyle = '#e2dacb'
    cCtx.fillRect(x, 0, 6, 128)
    cCtx.fillStyle = '#f7f3eb'
    cCtx.fillRect(x + 6, 0, 6, 128)
  }
  const curtainLinen = configureTiling(curtainC, 2, 1)

  // 7. Official Doubles Badminton Court (13.4m x 6.1m proportions)
  const [courtC, bCtx] = makeCanvas(1024, 512)
  // Outer apron dark teal + inner court emerald green
  bCtx.fillStyle = '#1f5e55'
  bCtx.fillRect(0, 0, 1024, 512)
  const padX = 56
  const padY = 48
  const cw = 1024 - padX * 2
  const ch = 512 - padY * 2
  bCtx.fillStyle = '#19755f'
  bCtx.fillRect(padX, padY, cw, ch)

  bCtx.strokeStyle = '#f8fafc'
  bCtx.lineWidth = 6
  // Outer doubles boundary
  bCtx.strokeRect(padX, padY, cw, ch)
  // Singles sidelines (0.46m inset from 6.1m)
  const singleInsetY = (0.46 / 6.1) * ch
  bCtx.beginPath()
  bCtx.moveTo(padX, padY + singleInsetY)
  bCtx.lineTo(padX + cw, padY + singleInsetY)
  bCtx.moveTo(padX, padY + ch - singleInsetY)
  bCtx.lineTo(padX + cw, padY + ch - singleInsetY)
  // Doubles long service lines (0.76m inset from ends)
  const backServiceX = (0.76 / 13.4) * cw
  bCtx.moveTo(padX + backServiceX, padY)
  bCtx.lineTo(padX + backServiceX, padY + ch)
  bCtx.moveTo(padX + cw - backServiceX, padY)
  bCtx.lineTo(padX + cw - backServiceX, padY + ch)
  // Short service lines (1.98m from center net)
  const centerX = padX + cw / 2
  const shortServiceOffset = (1.98 / 13.4) * cw
  bCtx.moveTo(centerX - shortServiceOffset, padY)
  bCtx.lineTo(centerX - shortServiceOffset, padY + ch)
  bCtx.moveTo(centerX + shortServiceOffset, padY)
  bCtx.lineTo(centerX + shortServiceOffset, padY + ch)
  // Center service lines (left & right courts)
  const centerY = padY + ch / 2
  bCtx.moveTo(padX, centerY)
  bCtx.lineTo(centerX - shortServiceOffset, centerY)
  bCtx.moveTo(centerX + shortServiceOffset, centerY)
  bCtx.lineTo(padX + cw, centerY)
  bCtx.stroke()

  const badmintonCourt = new THREE.CanvasTexture(courtC)
  badmintonCourt.colorSpace = THREE.SRGBColorSpace

  // 8. Backlit architectural house number plaque ("RUMAH 1001")
  const [plaqueC, qCtx] = makeCanvas(256, 128)
  qCtx.fillStyle = '#18181b'
  qCtx.fillRect(0, 0, 256, 128)
  qCtx.strokeStyle = '#d97706'
  qCtx.lineWidth = 4
  qCtx.strokeRect(8, 8, 240, 112)
  qCtx.fillStyle = '#fbbf24'
  qCtx.font = '600 18px ui-sans-serif, system-ui, sans-serif'
  qCtx.textAlign = 'center'
  qCtx.fillText('RUMAH', 128, 42)
  qCtx.fillStyle = '#f8fafc'
  qCtx.font = '700 52px ui-monospace, SFMono-Regular, monospace'
  qCtx.fillText('1001', 128, 98)
  const plaque1001 = new THREE.CanvasTexture(plaqueC)
  plaque1001.colorSpace = THREE.SRGBColorSpace

  // 9. Modern parcel drop box plaque ("PAKET & SURAT")
  const [parcelC, pcCtx] = makeCanvas(256, 96)
  pcCtx.fillStyle = '#0f172a'
  pcCtx.fillRect(0, 0, 256, 96)
  pcCtx.strokeStyle = '#38bdf8'
  pcCtx.lineWidth = 4
  pcCtx.strokeRect(6, 6, 244, 84)
  pcCtx.fillStyle = '#38bdf8'
  pcCtx.font = '700 26px ui-sans-serif, system-ui, sans-serif'
  pcCtx.textAlign = 'center'
  pcCtx.fillText('PAKET & SURAT', 128, 44)
  pcCtx.fillStyle = '#e2e8f0'
  pcCtx.font = '500 15px ui-sans-serif, system-ui, sans-serif'
  pcCtx.fillText('ANTI-FISHING DROP BOX', 128, 72)
  const parcelLabel = new THREE.CanvasTexture(parcelC)
  parcelLabel.colorSpace = THREE.SRGBColorSpace

  // 10. Two-lane Indonesian public asphalt street (`Jalan Raya Aspal` with crisp lane markings)
  const [roadC, roadCtx] = makeCanvas(512, 512)
  roadCtx.fillStyle = '#33373d'
  roadCtx.fillRect(0, 0, 512, 512)
  // Fine asphalt mineral aggregate grain
  for (let i = 0; i < 6500; i++) {
    const rx = (i * 73) % 512
    const ry = (i * 197 + Math.floor(i / 7)) % 512
    const shade = 44 + (i % 24)
    roadCtx.fillStyle = `rgb(${shade}, ${shade + 2}, ${shade + 5})`
    roadCtx.fillRect(rx, ry, 2, 2)
  }
  // Solid white shoulder lines along top & bottom edges of the road
  roadCtx.fillStyle = '#e2e8f0'
  roadCtx.fillRect(0, 26, 512, 10)
  roadCtx.fillRect(0, 476, 512, 10)
  // Crisp dashed white center lane divider
  roadCtx.fillStyle = '#f8fafc'
  for (let x = 20; x < 512; x += 128) {
    roadCtx.fillRect(x, 250, 74, 12)
  }
  const asphaltRoad = new THREE.CanvasTexture(roadC)
  asphaltRoad.wrapS = THREE.RepeatWrapping
  asphaltRoad.wrapT = THREE.ClampToEdgeWrapping
  asphaltRoad.repeat.set(7, 1)
  asphaltRoad.colorSpace = THREE.SRGBColorSpace

  const all = [
    andesiteStone,
    woodPlank,
    pavingBlock,
    coolRibbedRoof,
    plasterWall,
    curtainLinen,
    badmintonCourt,
    plaque1001,
    parcelLabel,
    asphaltRoad,
  ]

  return {
    andesiteStone,
    woodPlank,
    pavingBlock,
    coolRibbedRoof,
    plasterWall,
    curtainLinen,
    badmintonCourt,
    plaque1001,
    parcelLabel,
    asphaltRoad,
    dispose() {
      for (const tex of all) tex.dispose()
    },
  }
}
