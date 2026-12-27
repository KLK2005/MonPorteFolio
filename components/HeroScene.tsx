'use client'

import { useEffect, useRef } from 'react'

const drawPortfolioPage = (canvas: HTMLCanvasElement) => {
  const context = canvas.getContext('2d')
  if (!context) throw new Error('Canvas 2D context is not available.')

  const width = canvas.width
  const text = (value: string, x: number, y: number, size: number, color: string, weight = 400) => {
    context.fillStyle = color
    context.font = `${weight} ${size}px Arial, sans-serif`
    context.fillText(value, x, y)
  }

  context.fillStyle = '#f6f3ed'
  context.fillRect(0, 0, width, canvas.height)

  context.fillStyle = '#0b1220'
  context.fillRect(0, 0, width, 510)
  text('JUNIOR.KOLOKO', 64, 56, 22, '#e8d7a8', 700)
  text('SERVICES     PROJETS     CONTACT', 620, 55, 14, '#f6f3ed', 600)
  text('DÉVELOPPEMENT WEB · DOUALA', 70, 145, 15, '#c4a35a', 700)
  text('LE DIGITAL AU SERVICE', 70, 220, 42, '#ffffff', 700)
  text('DE VOTRE AMBITION.', 70, 270, 42, '#e8d7a8', 700)
  text('Des sites rapides, clairs et conçus pour vos clients.', 70, 318, 18, '#c5cbd3')
  context.fillStyle = '#c4a35a'
  context.beginPath()
  context.roundRect(70, 360, 190, 48, 12)
  context.fill()
  text('PARLONS DE VOTRE PROJET', 84, 390, 13, '#0b1220', 700)
  text('DES SOLUTIONS CONÇUES POUR VOUS', 70, 463, 14, '#f6f3ed', 700)

  context.fillStyle = '#f6f3ed'
  context.fillRect(0, 510, width, 510)
  text('Du premier écran au lancement', 70, 585, 30, '#0b1220', 700)
  text('Une expérience soignée sur chaque appareil.', 70, 620, 17, '#5c6670')

  const cards = [
    { title: 'Site vitrine', color: '#dce7ed' },
    { title: 'E-commerce', color: '#ece1d2' },
    { title: 'Application web', color: '#dce4dc' },
  ]
  cards.forEach((card, index) => {
    const x = 70 + index * 294
    context.fillStyle = card.color
    context.beginPath()
    context.roundRect(x, 660, 264, 220, 18)
    context.fill()
    context.fillStyle = index === 1 ? '#c4a35a' : '#1b2c44'
    context.beginPath()
    context.roundRect(x + 18, 678, 228, 118, 12)
    context.fill()
    text(card.title, x + 18, 830, 17, '#0b1220', 700)
    text('Design · Performance · Mobile', x + 18, 856, 12, '#5c6670')
  })

  context.fillStyle = '#132033'
  context.fillRect(0, 1020, width, 440)
  text('Pensé pour durer.', 70, 1100, 32, '#ffffff', 700)
  text('Une base fiable, rapide et facile à faire évoluer.', 70, 1140, 18, '#c5cbd3')
  text('NEXT.JS       TYPESCRIPT       DESIGN RESPONSIVE', 70, 1220, 16, '#e8d7a8', 700)
  context.fillStyle = '#c4a35a'
  context.fillRect(70, 1285, 720, 2)
  text('JUNIOR KOLOKO  ·  DÉVELOPPEUR WEB FULL STACK', 70, 1340, 13, '#f6f3ed', 600)
}

const HeroScene = () => {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const container = containerRef.current
    const track = container?.closest<HTMLElement>('[data-story-track]')
    const viewport = track?.querySelector<HTMLElement>('.story-viewport')
    const canvas = container?.querySelector('canvas')
    if (!container || !track || !viewport || !canvas || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    let disposed = false
    let started = false
    let inView = false
    let frameId: number | undefined
    let lastFrameTime = 0
    let lastScreenOffset = -1
    let storyProgress = 0
    let targetComputerScale = 1
    let targetPointerX = 0
    let targetPointerY = 0
    let pointerX = 0
    let pointerY = 0
    let renderer: import('three').WebGLRenderer | undefined
    let scene: import('three').Scene | undefined
    let camera: import('three').PerspectiveCamera | undefined
    let orbitalGroup: import('three').Group | undefined
    let rotatingGroup: import('three').Group | undefined
    let rings: import('three').Mesh[] = []
    let computerGroup: import('three').Group | undefined
    let particles: import('three').Points | undefined
    let screenTexture: import('three').CanvasTexture | undefined
    let screenCanvas: HTMLCanvasElement | undefined
    let screenPage: HTMLCanvasElement | undefined
    const screenState = { offset: 0 }

    const panels = Array.from(track.querySelectorAll<HTMLElement>('[data-story-panel]'))
    const indicators = Array.from(track.querySelectorAll<HTMLElement>('[data-story-indicator]'))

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
      if (
        disposed ||
        !renderer ||
        !scene ||
        !camera ||
        !rotatingGroup ||
        !computerGroup ||
        !particles ||
        !inView ||
        document.hidden
      ) {
        return
      }

      if (time - lastFrameTime < 32) {
        frameId = window.requestAnimationFrame(render)
        return
      }
      lastFrameTime = time

      pointerX += (targetPointerX - pointerX) * 0.035
      pointerY += (targetPointerY - pointerY) * 0.035
      const elapsed = time * 0.001
      const spinRate = storyProgress < 0.34 ? 0.12 : 0.025
      rotatingGroup.rotation.y = elapsed * spinRate + pointerY * 0.18
      rotatingGroup.rotation.x = Math.sin(elapsed * 0.35) * 0.08 - pointerX * 0.14
      rings[0].rotation.z = elapsed * 0.12
      rings[1].rotation.y = elapsed * 0.16
      rings[2].rotation.x = elapsed * 0.1
      particles.rotation.y = -elapsed * 0.018

      if (screenTexture && screenCanvas && screenPage) {
        const offset = Math.min(Math.round(screenState.offset), screenPage.height - screenCanvas.height + 48)
        if (offset !== lastScreenOffset) {
          const context = screenCanvas.getContext('2d')
          if (context) {
            context.fillStyle = '#111827'
            context.fillRect(0, 0, screenCanvas.width, screenCanvas.height)
            context.fillStyle = '#e5e7eb'
            context.fillRect(0, 0, screenCanvas.width, 48)
            ;['#ed6a5e', '#f4bf4f', '#61c454'].forEach((color, index) => {
              context.fillStyle = color
              context.beginPath()
              context.arc(22 + index * 25, 24, 7, 0, Math.PI * 2)
              context.fill()
            })
            context.fillStyle = '#ffffff'
            context.font = '12px Arial, sans-serif'
            context.fillText('juniorkoloko.dev', 400, 29)
            context.drawImage(
              screenPage,
              0,
              offset,
              screenCanvas.width,
              screenCanvas.height - 48,
              0,
              48,
              screenCanvas.width,
              screenCanvas.height - 48,
            )
            screenTexture.needsUpdate = true
            lastScreenOffset = offset
          }
        }
      }

      renderer.render(scene, camera)
      frameId = window.requestAnimationFrame(render)
    }

    const start = async () => {
      if (started || disposed) return
      started = true

      try {
        const [THREE, { gsap }, { ScrollTrigger }] = await Promise.all([
          import('three'),
          import('gsap'),
          import('gsap/ScrollTrigger'),
        ])
        if (disposed) return

        gsap.registerPlugin(ScrollTrigger)
        scene = new THREE.Scene()
        camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100)
        camera.position.set(0, 0, 8.5)
        renderer = new THREE.WebGLRenderer({
          canvas,
          alpha: true,
          antialias: false,
          powerPreference: 'low-power',
        })
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, container.clientWidth < 640 ? 1 : 1.5))
        scene.add(new THREE.AmbientLight('#ffffff', 1.2))
        const keyLight = new THREE.DirectionalLight('#e8d7a8', 2)
        keyLight.position.set(-3, 5, 7)
        scene.add(keyLight)

        orbitalGroup = new THREE.Group()
        rotatingGroup = new THREE.Group()
        orbitalGroup.add(rotatingGroup)
        scene.add(orbitalGroup)

        const core = new THREE.Mesh(
          new THREE.IcosahedronGeometry(0.58, 1),
          new THREE.MeshBasicMaterial({ color: '#e8d7a8', wireframe: true, transparent: true, opacity: 0.9 }),
        )
        rotatingGroup.add(core)
        rotatingGroup.add(
          new THREE.Mesh(
            new THREE.SphereGeometry(0.42, 24, 16),
            new THREE.MeshBasicMaterial({ color: '#c4a35a', transparent: true, opacity: 0.13 }),
          ),
        )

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
          rotatingGroup?.add(ring)
          return ring
        })

        const particleCount = container.clientWidth < 640 ? 80 : 180
        const particlePositions = new Float32Array(particleCount * 3)
        for (let i = 0; i < particlePositions.length; i += 3) {
          particlePositions[i] = (Math.random() - 0.5) * 12
          particlePositions[i + 1] = (Math.random() - 0.5) * 8
          particlePositions[i + 2] = (Math.random() - 0.5) * 6
        }
        const particleGeometry = new THREE.BufferGeometry()
        particleGeometry.setAttribute('position', new THREE.Float32BufferAttribute(particlePositions, 3))
        particles = new THREE.Points(
          particleGeometry,
          new THREE.PointsMaterial({ color: '#e8d7a8', size: 0.025, transparent: true, opacity: 0.6 }),
        )
        scene.add(particles)

        computerGroup = new THREE.Group()
        const chassisMaterial = new THREE.MeshStandardMaterial({ color: '#aeb8c4', metalness: 0.82, roughness: 0.3 })
        const frameMaterial = new THREE.MeshStandardMaterial({ color: '#10151e', metalness: 0.55, roughness: 0.26 })

        const base = new THREE.Mesh(new THREE.BoxGeometry(4.05, 0.13, 2.25), chassisMaterial)
        base.position.set(0, -1.22, 0.6)
        computerGroup.add(base)

        const display = new THREE.Group()
        display.position.y = 0.16
        display.rotation.x = -0.035
        const frame = new THREE.Mesh(new THREE.BoxGeometry(4.05, 2.46, 0.14), frameMaterial)
        display.add(frame)

        screenCanvas = document.createElement('canvas')
        screenCanvas.width = 1024
        screenCanvas.height = 624
        screenPage = document.createElement('canvas')
        screenPage.width = 1024
        screenPage.height = 1460
        drawPortfolioPage(screenPage)
        screenTexture = new THREE.CanvasTexture(screenCanvas)
        screenTexture.colorSpace = THREE.SRGBColorSpace
        const screen = new THREE.Mesh(
          new THREE.PlaneGeometry(3.84, 2.34),
          new THREE.MeshBasicMaterial({ map: screenTexture }),
        )
        screen.position.z = 0.075
        display.add(screen)
        computerGroup.add(display)

        const hinge = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 3.8, 12), chassisMaterial)
        hinge.rotation.z = Math.PI / 2
        hinge.position.set(0, -1.02, 0.02)
        computerGroup.add(hinge)

        const keyGeometry = new THREE.BoxGeometry(0.17, 0.026, 0.11)
        const keyMaterial = new THREE.MeshStandardMaterial({ color: '#303b49', metalness: 0.25, roughness: 0.5 })
        const keys = new THREE.InstancedMesh(keyGeometry, keyMaterial, 36)
        const keyTransform = new THREE.Object3D()
        let keyIndex = 0
        for (let row = 0; row < 3; row += 1) {
          for (let column = 0; column < 12; column += 1) {
            keyTransform.position.set(-1.25 + column * 0.23, -1.137, 0.05 + row * 0.17)
            keyTransform.updateMatrix()
            keys.setMatrixAt(keyIndex, keyTransform.matrix)
            keyIndex += 1
          }
        }
        keys.instanceMatrix.needsUpdate = true
        computerGroup.add(keys)

        const trackpad = new THREE.Mesh(
          new THREE.BoxGeometry(0.78, 0.018, 0.42),
          new THREE.MeshStandardMaterial({ color: '#66717e', metalness: 0.55, roughness: 0.35 }),
        )
        trackpad.position.set(0, -1.137, 0.94)
        computerGroup.add(trackpad)
        scene.add(computerGroup)

        if (!camera || !orbitalGroup || !computerGroup) {
          throw new Error('The 3D portfolio scene could not be initialized.')
        }
        const sceneCamera = camera
        const sceneOrbit = orbitalGroup
        const sceneComputer = computerGroup

        const resize = () => {
          if (!renderer || !camera || !orbitalGroup || !computerGroup) return
          const { width, height } = container.getBoundingClientRect()
          if (!width || !height) return
          renderer.setSize(width, height, false)
          camera.aspect = width / height
          camera.updateProjectionMatrix()
          const isDesktop = window.innerWidth >= 1024
          const isMobile = window.innerWidth < 640
          orbitalGroup.position.set(isDesktop ? 2.1 : 0, isDesktop ? 0.15 : isMobile ? -0.7 : -1.2, 0)
          orbitalGroup.scale.setScalar(isMobile ? 0.48 : isDesktop ? 0.9 : 0.72)
          computerGroup.position.set(isDesktop ? -2.05 : 0, isDesktop ? -0.1 : isMobile ? -1.1 : -1.25, 0)
          targetComputerScale = isDesktop ? 0.9 : isMobile ? 0.52 : 0.72
          computerGroup.scale.setScalar(targetComputerScale)
        }
        resize()

        const context = gsap.context(() => {
          gsap.set(panels, { autoAlpha: 0, y: 30 })
          gsap.set(panels[0], { autoAlpha: 1, y: 0 })
          gsap.set(sceneComputer.scale, { x: 0.001, y: 0.001, z: 0.001 })

          gsap.fromTo(
            panels[0].querySelectorAll('[data-story-line]'),
            { autoAlpha: 0, y: 24 },
            { autoAlpha: 1, y: 0, duration: 0.65, stagger: 0.09, ease: 'power3.out', clearProps: 'all' },
          )
          const portrait = track.querySelector<HTMLElement>('[data-story-portrait]')
          if (portrait) {
            gsap.fromTo(
              portrait,
              { autoAlpha: 0, x: 30, rotateY: -8 },
              { autoAlpha: 1, x: 0, rotateY: 0, duration: 1, delay: 0.25, ease: 'power3.out', clearProps: 'all' },
            )
          }

          const timeline = gsap.timeline({
            scrollTrigger: {
              trigger: track,
              pin: viewport,
              pinSpacing: false,
              start: 'top top',
              end: 'bottom bottom',
              scrub: 0.8,
              onUpdate: (self) => {
                storyProgress = self.progress
                const activeStep = Math.min(2, Math.floor(self.progress * 3))
                indicators.forEach((indicator, index) => {
                  indicator.classList.toggle('is-active', index === activeStep)
                })
              },
            },
          })

          timeline
            .to(sceneOrbit.rotation, { z: 0.14, duration: 1, ease: 'none' }, 0)
            .to(panels[0], { autoAlpha: 0, y: -34, duration: 0.09, ease: 'none' }, 0.94)
            .fromTo(panels[1], { autoAlpha: 0, y: 42 }, { autoAlpha: 1, y: 0, duration: 0.1, ease: 'none' }, 1)
            .fromTo(
              panels[1].querySelectorAll('[data-story-line]'),
              { autoAlpha: 0, y: 25 },
              { autoAlpha: 1, y: 0, duration: 0.1, stagger: 0.07, ease: 'none' },
              1.03,
            )
            .to(sceneCamera.position, { x: 0.7, y: 0.25, z: 7.1, duration: 1, ease: 'none' }, 1)
            .to(sceneOrbit.position, { x: window.innerWidth >= 1024 ? 2.35 : 0.2, y: 0.2, duration: 1, ease: 'none' }, 1)
            .to(sceneOrbit.rotation, { z: -0.2, x: 0.22, duration: 1, ease: 'none' }, 1)
            .to(panels[1], { autoAlpha: 0, y: -34, duration: 0.08, ease: 'none' }, 1.93)
            .fromTo(panels[2], { autoAlpha: 0, y: 42 }, { autoAlpha: 1, y: 0, duration: 0.1, ease: 'none' }, 2)
            .fromTo(
              panels[2].querySelectorAll('[data-story-line]'),
              { autoAlpha: 0, y: 25 },
              { autoAlpha: 1, y: 0, duration: 0.1, stagger: 0.07, ease: 'none' },
              2.03,
            )
            .to(sceneOrbit.scale, { x: 0.001, y: 0.001, z: 0.001, duration: 0.18, ease: 'power2.in' }, 2)
            .to(sceneComputer.scale, {
              x: targetComputerScale,
              y: targetComputerScale,
              z: targetComputerScale,
              duration: 0.22,
              ease: 'power2.out',
            }, 2.02)
            .to(sceneComputer.rotation, { x: -0.06, y: -0.12, duration: 1, ease: 'none' }, 2)
            .to(sceneCamera.position, {
              x: window.innerWidth >= 1024 ? -0.2 : 0,
              y: window.innerWidth >= 1024 ? 0.3 : 0.4,
              z: window.innerWidth >= 1024 ? 8.8 : 9.5,
              duration: 1,
              ease: 'none',
            }, 2)
            .to(screenState, { offset: 900, duration: 0.9, ease: 'none' }, 2.08)
        }, track)

        window.addEventListener('resize', resize)
        track.addEventListener('pointermove', onPointerMove)
        track.addEventListener('pointerleave', onPointerLeave)

        const onVisibilityChange = () => {
          if (!document.hidden && inView && frameId === undefined) {
            frameId = window.requestAnimationFrame(render)
          }
        }
        document.addEventListener('visibilitychange', onVisibilityChange)

        cleanup = () => {
          window.removeEventListener('resize', resize)
          track.removeEventListener('pointermove', onPointerMove)
          track.removeEventListener('pointerleave', onPointerLeave)
          document.removeEventListener('visibilitychange', onVisibilityChange)
          context.revert()
          scene?.traverse((object) => {
            if (!(object instanceof THREE.Mesh)) return
            object.geometry.dispose()
            const materials = Array.isArray(object.material) ? object.material : [object.material]
            materials.forEach((material) => material.dispose())
          })
          screenTexture?.dispose()
          renderer?.dispose()
          ScrollTrigger.refresh()
        }

        if (inView && !document.hidden) frameId = window.requestAnimationFrame(render)
        ScrollTrigger.refresh()
      } catch (error) {
        console.error('Unable to initialize the scroll-driven 3D portfolio scene.', error)
        track.classList.add('story-fallback')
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
    observer.observe(track)

    return () => {
      disposed = true
      observer.disconnect()
      if (frameId !== undefined) window.cancelAnimationFrame(frameId)
      cleanup()
    }
  }, [])

  return (
    <div ref={containerRef} className="story-scene pointer-events-none absolute inset-0 z-[1]" aria-hidden="true">
      <canvas className="block h-full w-full" />
    </div>
  )
}

export default HeroScene
