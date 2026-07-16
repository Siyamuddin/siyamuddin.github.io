import * as THREE from 'three'

const canvas = document.getElementById('hero-canvas')
const wrap = document.getElementById('hero-canvas-wrap')
if (!canvas || !wrap) {
  // no-op
} else if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  canvas.style.display = 'none'
} else {
  let renderer
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: false,
      alpha: true,
      powerPreference: 'low-power',
    })
  } catch (err) {
    canvas.style.display = 'none'
  }

  if (renderer) {
    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 100)
    camera.position.set(0, 0.2, 6.2)

    const isNarrow = () => window.innerWidth < 640
    const nodeCount = isNarrow() ? 36 : 64
    const connectionDistance = isNarrow() ? 1.55 : 1.85

    const group = new THREE.Group()
    scene.add(group)

    const nodes = []
    const positions = []
    const geometry = new THREE.BufferGeometry()
    const posAttr = new Float32Array(nodeCount * 3)

    for (let i = 0; i < nodeCount; i += 1) {
      const x = (Math.random() - 0.5) * 8.5
      const y = (Math.random() - 0.5) * 5.2
      const z = (Math.random() - 0.5) * 4.5
      posAttr[i * 3] = x
      posAttr[i * 3 + 1] = y
      posAttr[i * 3 + 2] = z
      positions.push(new THREE.Vector3(x, y, z))
      nodes.push({
        base: new THREE.Vector3(x, y, z),
        phase: Math.random() * Math.PI * 2,
        speed: 0.25 + Math.random() * 0.45,
      })
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(posAttr, 3))

    const pointsMat = new THREE.PointsMaterial({
      color: 0x818cf8,
      size: isNarrow() ? 0.045 : 0.055,
      transparent: true,
      opacity: 0.6,
      sizeAttenuation: true,
      depthWrite: false,
    })
    const points = new THREE.Points(geometry, pointsMat)
    group.add(points)

    const linePositions = []
    for (let i = 0; i < nodeCount; i += 1) {
      for (let j = i + 1; j < nodeCount; j += 1) {
        if (positions[i].distanceTo(positions[j]) < connectionDistance) {
          linePositions.push(
            positions[i].x, positions[i].y, positions[i].z,
            positions[j].x, positions[j].y, positions[j].z
          )
        }
      }
    }

    const lineGeo = new THREE.BufferGeometry()
    lineGeo.setAttribute('position', new THREE.Float32BufferAttribute(linePositions, 3))
    const lineMat = new THREE.LineBasicMaterial({
      color: 0x6366f1,
      transparent: true,
      opacity: 0.25,
    })
    const lines = new THREE.LineSegments(lineGeo, lineMat)
    group.add(lines)

    const ringGeo = new THREE.RingGeometry(2.4, 2.42, 64)
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x6366f1,
      transparent: true,
      opacity: 0.2,
      side: THREE.DoubleSide,
    })
    const ring = new THREE.Mesh(ringGeo, ringMat)
    ring.rotation.x = Math.PI / 2.4
    group.add(ring)

    const ring2 = ring.clone()
    ring2.scale.setScalar(1.35)
    ring2.material = ringMat.clone()
    ring2.material.opacity = 0.1
    ring2.rotation.x = Math.PI / 2.1
    group.add(ring2)

    renderer.setClearColor(0x000000, 0)
    renderer.outputColorSpace = THREE.SRGBColorSpace

    const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 }
    let rafId = 0
    let running = true
    let heroVisible = true

    const handlePointerMove = (event) => {
      const x = event.clientX / window.innerWidth
      const y = event.clientY / window.innerHeight
      pointer.targetX = (x - 0.5) * 2
      pointer.targetY = (y - 0.5) * 2
    }

    const handleResize = () => {
      const width = wrap.clientWidth || window.innerWidth
      const height = wrap.clientHeight || window.innerHeight
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      camera.aspect = width / height
      camera.updateProjectionMatrix()
      renderer.setPixelRatio(dpr)
      renderer.setSize(width, height, false)
    }

    const heroEl = document.getElementById('hero')
    const heroObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        heroVisible = entry.isIntersecting
      })
    }, { threshold: 0.05 })

    if (heroEl) heroObserver.observe(heroEl)

    const handleVisibility = () => {
      running = !document.hidden
    }

    const animate = (time) => {
      rafId = requestAnimationFrame(animate)
      if (!running || !heroVisible) return

      const t = time * 0.001
      pointer.x += (pointer.targetX - pointer.x) * 0.04
      pointer.y += (pointer.targetY - pointer.y) * 0.04

      group.rotation.y = t * 0.08 + pointer.x * 0.25
      group.rotation.x = pointer.y * 0.12
      group.position.x = pointer.x * 0.15
      group.position.y = -pointer.y * 0.1

      const attr = geometry.attributes.position
      for (let i = 0; i < nodes.length; i += 1) {
        const node = nodes[i]
        const drift = Math.sin(t * node.speed + node.phase) * 0.08
        attr.setXYZ(i, node.base.x, node.base.y + drift, node.base.z)
      }
      attr.needsUpdate = true

      ring.rotation.z = t * 0.12
      ring2.rotation.z = -t * 0.08

      renderer.render(scene, camera)
    }

    const handleUnload = () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('pointermove', handlePointerMove)
      window.removeEventListener('resize', handleResize)
      document.removeEventListener('visibilitychange', handleVisibility)
      heroObserver.disconnect()
      geometry.dispose()
      lineGeo.dispose()
      pointsMat.dispose()
      lineMat.dispose()
      ringGeo.dispose()
      ringMat.dispose()
      ring2.material.dispose()
      renderer.dispose()
    }

    window.addEventListener('pointermove', handlePointerMove, { passive: true })
    window.addEventListener('resize', handleResize)
    document.addEventListener('visibilitychange', handleVisibility)
    window.addEventListener('pagehide', handleUnload)

    handleResize()
    rafId = requestAnimationFrame(animate)
  }
}
