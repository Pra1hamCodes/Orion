import { useEffect, useRef } from 'react'
import * as THREE from 'three'

export default function GlobeScene({ className = '' }) {
  const mountRef = useRef(null)

  useEffect(() => {
    const el = mountRef.current
    if (!el) return

    const w = el.clientWidth
    const h = el.clientHeight

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    renderer.setSize(w, h)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    el.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(45, w / h, 0.1, 100)
    camera.position.z = 3.2

    const globe = new THREE.Mesh(
      new THREE.SphereGeometry(1, 48, 48),
      new THREE.MeshPhongMaterial({
        color: 0x1b1b25,
        emissive: 0x0d0d17,
        shininess: 30,
        transparent: true,
        opacity: 0.95,
      })
    )
    scene.add(globe)

    const wireframe = new THREE.Mesh(
      new THREE.SphereGeometry(1.005, 24, 24),
      new THREE.MeshBasicMaterial({
        color: 0x00dfc3,
        wireframe: true,
        transparent: true,
        opacity: 0.12,
      })
    )
    scene.add(wireframe)

    const dotGeo = new THREE.BufferGeometry()
    const positions = []
    for (let i = 0; i < 800; i++) {
      const phi = Math.acos(-1 + (2 * i) / 800)
      const theta = Math.sqrt(800 * Math.PI) * phi
      positions.push(
        1.015 * Math.sin(phi) * Math.cos(theta),
        1.015 * Math.sin(phi) * Math.sin(theta),
        1.015 * Math.cos(phi)
      )
    }
    dotGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
    const dots = new THREE.Points(
      dotGeo,
      new THREE.PointsMaterial({ color: 0x70ffe4, size: 0.018, transparent: true, opacity: 0.7 })
    )
    scene.add(dots)

    const rings = [1.15, 1.35].map((r, i) => {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(r, 0.003, 8, 80),
        new THREE.MeshBasicMaterial({
          color: i === 0 ? 0x00dfc3 : 0xffb955,
          transparent: true,
          opacity: 0.35,
        })
      )
      ring.rotation.x = Math.PI / (2.5 + i * 0.4)
      ring.rotation.y = i * 0.6
      scene.add(ring)
      return ring
    })

    const ambient = new THREE.AmbientLight(0x334444, 1.5)
    scene.add(ambient)
    const point = new THREE.PointLight(0x00dfc3, 2, 10)
    point.position.set(3, 2, 3)
    scene.add(point)

    let frame
    const animate = () => {
      frame = requestAnimationFrame(animate)
      globe.rotation.y += 0.002
      wireframe.rotation.y += 0.002
      dots.rotation.y += 0.002
      rings[0].rotation.z += 0.003
      rings[1].rotation.z -= 0.002
      renderer.render(scene, camera)
    }
    animate()

    const onResize = () => {
      const w = el.clientWidth
      const h = el.clientHeight
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      renderer.setSize(w, h)
    }
    window.addEventListener('resize', onResize)

    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', onResize)
      renderer.dispose()
      if (el.contains(renderer.domElement)) el.removeChild(renderer.domElement)
    }
  }, [])

  return <div ref={mountRef} className={`w-full h-full ${className}`} />
}
