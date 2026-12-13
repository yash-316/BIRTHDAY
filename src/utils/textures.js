import * as THREE from 'three'

function canvas(w, h, draw) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  draw(c.getContext('2d'), w, h)
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 4
  return tex
}

export const glowTexture = () =>
  canvas(64, 64, (g) => {
    const r = g.createRadialGradient(32, 32, 0, 32, 32, 32)
    r.addColorStop(0, 'rgba(255,255,255,1)')
    r.addColorStop(0.2, 'rgba(255,235,190,.85)')
    r.addColorStop(1, 'rgba(255,200,120,0)')
    g.fillStyle = r
    g.fillRect(0, 0, 64, 64)
  })

export const woodTexture = () => {
  const t = canvas(512, 512, (g) => {
    for (let i = 0; i < 8; i++) {
      g.fillStyle = ['#6a422a', '#74492e', '#5f3a25', '#7b5033'][i % 4]
      g.fillRect(i * 64, 0, 63, 512)
      g.fillStyle = 'rgba(35,18,8,.55)'
      g.fillRect(i * 64, (i * 197) % 512, 63, 3)
      g.strokeStyle = 'rgba(40,20,8,.18)'
      for (let k = 0; k < 7; k++) {
        g.beginPath()
        const x = i * 64 + 5 + k * 8.5
        g.moveTo(x, 0)
        g.bezierCurveTo(x + 7, 170, x - 7, 340, x, 512)
        g.stroke()
      }
    }
  })
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.repeat.set(3, 3)
  return t
}

export const wallTexture = () => {
  const t = canvas(256, 256, (g) => {
    g.fillStyle = '#8a5f4a'
    g.fillRect(0, 0, 256, 256)
    g.fillStyle = 'rgba(255,225,170,.07)'
    for (let x = 0; x < 256; x += 32) g.fillRect(x, 0, 12, 256)
  })
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.repeat.set(5, 2)
  return t
}

export const bannerTexture = (text) =>
  canvas(1400, 260, (g, w, h) => {
    g.beginPath()
    g.moveTo(0, 20)
    g.lineTo(w, 20)
    g.lineTo(w - 60, h / 2 + 10)
    g.lineTo(w, h - 20)
    g.lineTo(0, h - 20)
    g.lineTo(60, h / 2 + 10)
    g.closePath()
    g.fillStyle = '#121a36'
    g.fill()
    g.lineWidth = 10
    g.strokeStyle = '#e8c27a'
    g.stroke()
    g.fillStyle = '#f5d594'
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    let size = 112
    do g.font = `600 ${size--}px "Playfair Display", Georgia, serif`
    while (g.measureText(text).width > w - 220)
    g.fillText(text, w / 2, h / 2 + 8)
  })

export const skyTexture = () =>
  canvas(256, 320, (g) => {
    const s = g.createLinearGradient(0, 0, 0, 320)
    s.addColorStop(0, '#0a1030')
    s.addColorStop(1, '#2a3566')
    g.fillStyle = s
    g.fillRect(0, 0, 256, 320)
    g.fillStyle = '#fff'
    for (let i = 0; i < 70; i++) {
      g.globalAlpha = 0.3 + ((i * 37) % 60) / 100
      g.fillRect((i * 97) % 256, (i * 61) % 260, 2, 2)
    }
    g.globalAlpha = 1
    g.fillStyle = '#f7ecc8'
    g.beginPath()
    g.arc(185, 70, 26, 0, 7)
    g.fill()
  })
