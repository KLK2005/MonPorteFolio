'use client'

import { useEffect, useRef } from 'react'

const HeroScene = () => {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const container = containerRef.current
    const canvas = container?.querySelector('canvas')
    const interactionTarget = container?.parentElement

    if (
      !container ||
      !canvas ||
      !interactionTarget ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return
    }

    let disposed = false
    let started = false
    let inView = false
    let frameId: number | undefined
    let lastFrameTime = 0
    let targetPointerX = 0
    let targetPointerY = 0
    let pointerX = 0
    let pointerY = 0
    let renderer: import('three').WebGLRenderer | undefined
    let scene: import('three').Scene | undefined
    let camera: import('three').PerspectiveCamera | undefined
    let sculpture: import('three').Group | undefined
    let core: import('three').Mesh | undefined
    let rings: import('three').Mesh[] = []
    let particles: import('three').Points | undefined

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return

      const bounds = container.getBoundingClientRect()
      targetPointerX = (event.clientY - bounds.top) / bounds.height - 0.5
      targetPointerY = (event.clientX - bounds.left) / bounds.width - 0.5
    }
    const onPointerLeave = () => {
      targetPointerX = 0
      targetPointerY = 0
    }

    const render = (time: number) => {
      frameId = undefined
      if (disposed || !renderer || !scene || !camera || !sculpture || !core || !particles || !inView || document.hidden) return

      if (time - lastFrameTime < 32) {
        frameId = window.requestAnimationFrame(render)
        return
      }
      lastFrameTime = time

      pointerX += (targetPointerX - pointerX) * 0.035
      pointerY += (targetPointerY - pointerY) * 0.035
      const elapsed = time * 0.001

      sculpture.rotation.x = Math.sin(elapsed * 0.35) * 0.08 - pointerX * 0.2
      sculpture.rotation.y = elapsed * 0.12 + pointerY * 0.25
      core.rotation.x = elapsed * 0.2
      core.rotation.y = -elapsed * 0.3
      rings[0].rotation.z = elapsed * 0.12
      rings[1].rotation.y = elapsed * 0.16
      rings[2].rotation.x = elapsed * 0.1
      particles.rotation.y = -elapsed * 0.018

      renderer.render(scene, camera)
      frameId = window.requestAnimationFrame(render)
    }

    const start = async () => {
      if (started || disposed) return
      started = true

      try {
        const THREE = await import('three')
        if (disposed) return

        scene = new THREE.Scene()
        camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100)
        camera.position.z = 7.5
        renderer = new THREE.WebGLRenderer({
          canvas,
          alpha: true,
          antialias: false,
          powerPreference: 'low-power',
        })
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, container.clientWidth < 640 ? 1 : 1.5))

        sculpture = new THREE.Group()
        scene.add(sculpture)

        core = new THREE.Mesh(
          new THREE.IcosahedronGeometry(0.58, 1),
          new THREE.MeshBasicMaterial({
            color: '#e8d7a8',
            wireframe: true,
            transparent: true,
            opacity: 0.9,
          }),
        )
        sculpture.add(core)

        const halo = new THREE.Mesh(
          new THREE.SphereGeometry(0.42, 24, 16),
          new THREE.MeshBasicMaterial({
            color: '#c4a35a',
            transparent: true,
            opacity: 0.13,
          }),
        )
        sculpture.add(halo)

        const ringConfigs = [
          { radius: 1.2, rotation: [0.85, 0.1, 0.2] },
          { radius: 1.4, rotation: [0.15, 0.8, -0.5] },
          { radius: 1, rotation: [1.1, -0.55, 0.3] },
        ] as const

        rings = ringConfigs.map(({ radius, rotation }, index) => {
          const ring = new THREE.Mesh(
            new THREE.TorusGeometry(radius, 0.009, 6, 112),
            new THREE.MeshBasicMaterial({
              color: index === 1 ? '#e8d7a8' : '#c4a35a',
              transparent: true,
              opacity: index === 1 ? 0.55 : 0.38,
            }),
          )
          ring.rotation.set(rotation[0], rotation[1], rotation[2])

          const satellite = new THREE.Mesh(
            new THREE.SphereGeometry(index === 1 ? 0.075 : 0.055, 12, 8),
            new THREE.MeshBasicMaterial({ color: index === 1 ? '#fff1c7' : '#c4a35a' }),
          )
          satellite.position.set(radius, 0, 0)
          ring.add(satellite)
          sculpture?.add(ring)
          return ring
        })

        const particleCount = container.clientWidth < 640 ? 80 : 180
        const positions = new Float32Array(particleCount * 3)
        for (let i = 0; i < positions.length; i += 3) {
          positions[i] = (Math.random() - 0.5) * 12
          positions[i + 1] = (Math.random() - 0.5) * 8
          positions[i + 2] = (Math.random() - 0.5) * 6
        }

        const particleGeometry = new THREE.BufferGeometry()
        particleGeometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
        particles = new THREE.Points(
          particleGeometry,
          new THREE.PointsMaterial({ color: '#e8d7a8', size: 0.025, transparent: true, opacity: 0.6 }),
        )
        scene.add(particles)

        const resize = () => {
          if (!renderer || !camera || !sculpture) return
          const { width, height } = container.getBoundingClientRect()
          if (!width || !height) return
          renderer.setSize(width, height, false)
          camera.aspect = width / height
          camera.updateProjectionMatrix()
          const isDesktop = window.innerWidth >= 1024
          const isMobile = window.innerWidth < 640
          sculpture.position.set(isDesktop ? 2.2 : 0, isDesktop ? 0.1 : isMobile ? -0.6 : -1.5, 0)
          sculpture.scale.setScalar(isMobile ? 0.48 : isDesktop ? 1 : 0.8)
        }

        resize()
        window.addEventListener('resize', resize)
        interactionTarget.addEventListener('pointermove', onPointerMove)
        interactionTarget.addEventListener('pointerleave', onPointerLeave)

        const onVisibilityChange = () => {
          if (!document.hidden && inView && frameId === undefined) {
            frameId = window.requestAnimationFrame(render)
          }
        }
        document.addEventListener('visibilitychange', onVisibilityChange)

        cleanup = () => {
          window.removeEventListener('resize', resize)
          interactionTarget.removeEventListener('pointermove', onPointerMove)
          interactionTarget.removeEventListener('pointerleave', onPointerLeave)
          document.removeEventListener('visibilitychange', onVisibilityChange)
          sculpture?.traverse((object) => {
            if (!(object instanceof THREE.Mesh)) return
            object.geometry.dispose()
            const materials = Array.isArray(object.material) ? object.material : [object.material]
            materials.forEach((material) => material.dispose())
          })
          particles?.geometry.dispose()
          ;(particles?.material as import('three').Material | undefined)?.dispose()
          renderer?.dispose()
        }

        if (inView && !document.hidden) frameId = window.requestAnimationFrame(render)
      } catch (error) {
        console.error('Unable to initialize the decorative Three.js scene.', error)
      }
    }

    let cleanup = () => {}
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting
      if (inView) {
        void start()
        if (started && frameId === undefined && !document.hidden) {
          frameId = window.requestAnimationFrame(render)
        }
      }
    })
    observer.observe(container)

    return () => {
      disposed = true
      observer.disconnect()
      if (frameId !== undefined) window.cancelAnimationFrame(frameId)
      cleanup()
    }
  }, [])

  return (
    <div ref={containerRef} className="pointer-events-none absolute inset-0 z-[1] opacity-80" aria-hidden="true">
      <canvas className="block h-full w-full" />
    </div>
  )
}

export default HeroScene
