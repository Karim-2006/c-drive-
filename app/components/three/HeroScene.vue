<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'

/**
 * 3D hero: a floating tennis ball with a wireframe shell, motion trail and a
 * perspective practice grid. Rendered with three.js, loaded lazily on the client.
 */
const container = ref<HTMLDivElement | null>(null)
const canvasHost = ref<HTMLDivElement | null>(null)
const ready = ref(false)
const failed = ref(false)

let cleanup: (() => void) | null = null

onMounted(async () => {
  if (!canvasHost.value) return
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  try {
    const THREE = await import('three')
    const host = canvasHost.value
    const width = host.clientWidth || 480
    const height = host.clientHeight || 420

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100)
    camera.position.set(0, 0.5, 7)

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75))
    renderer.setSize(width, height)
    renderer.setClearColor(0x000000, 0)
    host.appendChild(renderer.domElement)
    renderer.domElement.style.width = '100%'
    renderer.domElement.style.height = '100%'
    renderer.domElement.style.display = 'block'

    const lime = new THREE.Color('#D4FF54')

    // --- Lighting
    scene.add(new THREE.AmbientLight(0xffffff, 0.55))
    const key = new THREE.DirectionalLight(0xffffff, 1.5)
    key.position.set(3, 5, 6)
    scene.add(key)
    const rim = new THREE.PointLight(lime, 26, 18, 2)
    rim.position.set(-3.4, 1.4, 2.4)
    scene.add(rim)
    const cool = new THREE.PointLight(new THREE.Color('#6FA8FF'), 14, 22, 2)
    cool.position.set(4, -2, -3)
    scene.add(cool)

    const group = new THREE.Group()
    scene.add(group)

    // --- Ball body
    const ball = new THREE.Mesh(
      new THREE.SphereGeometry(1.28, 64, 64),
      new THREE.MeshStandardMaterial({
        color: new THREE.Color('#DDE86A'),
        roughness: 0.42,
        metalness: 0.12,
        emissive: new THREE.Color('#2A3608'),
        emissiveIntensity: 0.55
      })
    )
    group.add(ball)

    // Seam curves
    const seamMaterial = new THREE.MeshBasicMaterial({ color: 0x0a0d0f, transparent: true, opacity: 0.55 })
    const seamA = new THREE.Mesh(new THREE.TorusGeometry(1.28, 0.012, 8, 96), seamMaterial)
    seamA.rotation.set(Math.PI / 2.6, 0, 0.6)
    ball.add(seamA)
    const seamB = seamA.clone()
    seamB.rotation.set(Math.PI / 1.9, 0.9, -0.6)
    ball.add(seamB)

    // Wireframe shell
    const shell = new THREE.Mesh(
      new THREE.IcosahedronGeometry(1.52, 2),
      new THREE.MeshBasicMaterial({ color: lime, wireframe: true, transparent: true, opacity: 0.13 })
    )
    group.add(shell)

    // Motion trail (arc behind the ball)
    const trailCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-2.9, -1.6, -1.2),
      new THREE.Vector3(-2.1, -0.4, -0.4),
      new THREE.Vector3(-1.1, 0.5, 0.3),
      new THREE.Vector3(0.1, 0.85, 0.6)
    ])
    const trail = new THREE.Mesh(
      new THREE.TubeGeometry(trailCurve, 90, 0.016, 8, false),
      new THREE.MeshBasicMaterial({ color: lime, transparent: true, opacity: 0.5 })
    )
    group.add(trail)

    // Particles
    const particleCount = 190
    const positions = new Float32Array(particleCount * 3)
    for (let i = 0; i < particleCount; i += 1) {
      const radius = 2.2 + Math.random() * 2.6
      const theta = Math.random() * Math.PI * 2
      const phi = Math.acos(2 * Math.random() - 1)
      positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta)
      positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta) * 0.6
      positions[i * 3 + 2] = radius * Math.cos(phi) * 0.5
    }
    const particleGeometry = new THREE.BufferGeometry()
    particleGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    const particles = new THREE.Points(
      particleGeometry,
      new THREE.PointsMaterial({
        color: lime,
        size: 0.035,
        transparent: true,
        opacity: 0.55,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    )
    group.add(particles)

    // Perspective grid
    const grid = new THREE.GridHelper(16, 26, lime, new THREE.Color('#2A3540'))
    grid.position.set(0, -2.35, 0)
    const gridMaterial = grid.material as unknown as { transparent: boolean; opacity: number }
    gridMaterial.transparent = true
    gridMaterial.opacity = 0.22
    group.add(grid)

    // --- Interaction
    const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 }
    const onPointerMove = (event: PointerEvent) => {
      const rect = host.getBoundingClientRect()
      pointer.targetX = ((event.clientX - rect.left) / rect.width - 0.5) * 2
      pointer.targetY = ((event.clientY - rect.top) / rect.height - 0.5) * 2
    }
    window.addEventListener('pointermove', onPointerMove, { passive: true })

    let visible = true
    const observer = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true
      },
      { threshold: 0.05 }
    )
    observer.observe(host)

    const resizeObserver = new ResizeObserver(() => {
      const w = host.clientWidth
      const h = host.clientHeight
      if (!w || !h) return
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      renderer.setSize(w, h)
    })
    resizeObserver.observe(host)

    const clock = new THREE.Clock()
    let frame = 0
    const render = () => {
      frame = requestAnimationFrame(render)
      if (!visible) return
      const elapsed = clock.getElapsedTime()
      pointer.x += (pointer.targetX - pointer.x) * 0.045
      pointer.y += (pointer.targetY - pointer.y) * 0.045

      if (!reduceMotion) {
        const t = elapsed
        group.position.y = Math.sin(t * 0.8) * 0.1
        group.rotation.y = Math.sin(t * 0.25) * 0.28 + pointer.x * 0.16
        group.rotation.x = pointer.y * 0.1
        ball.rotation.y = t * 0.18
        ball.rotation.x = 0.22
        shell.rotation.y = -t * 0.08
        particles.rotation.y = t * 0.04
        ;(trail.material as { opacity: number }).opacity = 0.32 + Math.sin(t * 1.4) * 0.12
        camera.position.x = pointer.x * 0.35
        camera.position.y = 0.5 - pointer.y * 0.25
        camera.lookAt(0, 0, 0)
      }
      renderer.render(scene, camera)
    }
    render()
    ready.value = true

    cleanup = () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      resizeObserver.disconnect()
      window.removeEventListener('pointermove', onPointerMove)
      scene.traverse((object) => {
        const mesh = object as unknown as { geometry?: { dispose?: () => void }; material?: { dispose?: () => void } | { dispose?: () => void }[] }
        mesh.geometry?.dispose?.()
        const material = mesh.material
        if (Array.isArray(material)) material.forEach((item) => item.dispose?.())
        else material?.dispose?.()
      })
      renderer.dispose()
      if (renderer.domElement.parentElement === host) host.removeChild(renderer.domElement)
    }
  } catch (error) {
    console.error('[HeroScene] WebGL unavailable', error)
    failed.value = true
  }
})

onBeforeUnmount(() => {
  cleanup?.()
})
</script>

<template>
  <div ref="container" class="relative h-full w-full">
    <div ref="canvasHost" class="h-full w-full [mask-image:radial-gradient(circle_at_50%_45%,#000_58%,transparent_92%)]" />
    <div
      v-if="!ready && !failed"
      class="absolute inset-0 flex items-center justify-center"
      aria-hidden="true"
    >
      <div class="h-24 w-24 rounded-full border border-lime/30 bg-lime-soft animate-pulse" />
    </div>
    <div v-if="failed" class="absolute inset-0 flex items-center justify-center" aria-hidden="true">
      <div class="relative h-40 w-40">
        <div class="absolute inset-0 rounded-full border border-lime/30 bg-lime-glow" />
        <div class="absolute left-1/2 top-1/2 h-24 w-24 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#DDE86A]/90 blur-[1px]" />
        <div class="absolute inset-0 rounded-full border border-dashed border-lime/20 animate-spin-slow" />
      </div>
    </div>
  </div>
</template>
