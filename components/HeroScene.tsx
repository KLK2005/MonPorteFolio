'use client'

import { useEffect, useRef } from 'react'

const HeroScene = () => {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const container = containerRef.current
    const canvas = container?.querySelector('canvas')
    if (!container || !canvas || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    let disposed = false
    let started = false
    let inView = false
    let frameId: number | undefined
    let renderer: import('three').WebGLRenderer | undefined
    let scene: import('three').Scene | undefined
    let camera: import('three').PerspectiveCamera | undefined
    let sculpture: import('three').Mesh | undefined
    let particles: import('three').Points | undefined

    const render = (time: number) => {
      frameId = undefined
      if (disposed || !renderer || !scene || !camera || !sculpture || !particles || !inView || document.hidden) return

      sculpture.rotation.y = time * 0.00008
      sculpture.rotation.x = Math.sin(time * 0.00012) * 0.12
      particles.rotation.y = -time * 0.000025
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
        camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100)
        camera.position.z = 8
        renderer = new THREE.WebGLRenderer({
          canvas,
          alpha: true,
          antialias: false,
          powerPreference: 'low-power',
        })
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5))

        sculpture = new THREE.Mesh(
          new THREE.IcosahedronGeometry(2.3, 1),
          new THREE.MeshBasicMaterial({
            color: '#c4a35a',
            wireframe: true,
            transparent: true,
            opacity: 0.17,
          }),
        )
        scene.add(sculpture)

        const positions = new Float32Array(180 * 3)
        for (let i = 0; i < positions.length; i += 3) {
          positions[i] = (Math.random() - 0.5) * 12
          positions[i + 1] = (Math.random() - 0.5) * 8
          positions[i + 2] = (Math.random() - 0.5) * 6
        }

        const particleGeometry = new THREE.BufferGeometry()
        particleGeometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
        particles = new THREE.Points(
          particleGeometry,
          new THREE.PointsMaterial({ color: '#e8d7a8', size: 0.025, transparent: true, opacity: 0.55 }),
        )
        scene.add(particles)

        const resize = () => {
          if (!renderer || !camera) return
          const { width, height } = container.getBoundingClientRect()
          if (!width || !height) return
          renderer.setSize(width, height, false)
          camera.aspect = width / height
          camera.updateProjectionMatrix()
        }

        resize()
        window.addEventListener('resize', resize)

        const onVisibilityChange = () => {
          if (!document.hidden && inView && frameId === undefined) {
            frameId = window.requestAnimationFrame(render)
          }
        }
        document.addEventListener('visibilitychange', onVisibilityChange)

        cleanup = () => {
          window.removeEventListener('resize', resize)
          document.removeEventListener('visibilitychange', onVisibilityChange)
          sculpture?.geometry.dispose()
          ;(sculpture?.material as import('three').Material | undefined)?.dispose()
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
    <div ref={containerRef} className="pointer-events-none absolute inset-0 z-[1] opacity-70" aria-hidden="true">
      <canvas className="block h-full w-full" />
    </div>
  )
}

export default HeroScene
