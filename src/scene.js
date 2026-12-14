import * as T from 'three'
import { axes, poweredAxes } from './drivetrain.js'

const lime = 0xd8ffa4
const dim = 0x414a56
const blue = 0x748192
const views = {
  diagonal: [4.8, 3.8, 5.4],
  cima: [0, 7.2, .001],
  frente: [-6.1, 2.4, 0],
}

function rigidMaterial(color, metalness = .45) {
  return new T.MeshStandardMaterial({ color, metalness, roughness: .52 })
}

function box(parent, material, size, position) {
  const mesh = new T.Mesh(new T.BoxGeometry(...size), material)
  mesh.position.set(...position)
  parent.add(mesh)
  return mesh
}

function bar(parent, material, start, end, radius) {
  const a = new T.Vector3(...start)
  const b = new T.Vector3(...end)
  const vector = b.clone().sub(a)
  const mesh = new T.Mesh(new T.CylinderGeometry(radius, radius, vector.length(), 16), material)
  mesh.position.copy(a.addScaledVector(vector, .5))
  mesh.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), vector.normalize())
  parent.add(mesh)
  return mesh
}

function wheel(parent, rubber, metal, x, z) {
  const hub = new T.Group()
  hub.position.set(x, .48, z)
  parent.add(hub)
  const tire = new T.Mesh(new T.CylinderGeometry(.43, .43, .24, 32), rubber)
  tire.rotation.x = Math.PI / 2
  hub.add(tire)
  const cap = new T.Mesh(new T.CylinderGeometry(.31, .31, .26, 24), metal)
  cap.rotation.x = Math.PI / 2
  hub.add(cap)
  for (let i = 0; i < 6; i += 1) {
    const angle = i * Math.PI / 3
    const marker = box(hub, rubber, [.18, .045, .025], [Math.cos(angle) * .16, Math.sin(angle) * .16, Math.sign(z) * .14])
    marker.rotation.z = angle
  }
  return hub
}

function platform(scene) {
  const group = new T.Group()
  scene.add(group)
  const chassis = rigidMaterial(blue)
  const rubber = rigidMaterial(0x1a1d22, .1)
  const metal = rigidMaterial(0xa4adb8)
  for (const z of [-.72, .72]) {
    bar(group, chassis, [-2.11, .27, z], [2.11, .27, z], .045)
  }
  for (const x of [-2.11, 2.11]) {
    bar(group, chassis, [x, .27, -.72], [x, .27, .72], .045)
  }

  const source = rigidMaterial(lime)
  const motor = box(group, source, [.61, .45, .69], [0, .48, 0])
  motor.material.emissive.setHex(0x64773d)
  motor.material.emissiveIntensity = .28
  for (const x of [-.19, -.065, .065, .19]) {
    box(group, chassis, [.028, .032, .59], [x, .72, 0])
  }
  const branches = axes.map(({ id, position: x }) => {
    const color = rigidMaterial(dim)
    bar(group, color, [x, .48, -.96], [x, .48, .96], .082)
    bar(group, color, [Math.sign(x) * .3, .48, 0], [x, .48, 0], .058)
    box(group, color, [.32, .29, .34], [x, .48, 0])
    const wheels = [-1.02, 1.02].map(z => wheel(group, rubber, metal, x, z))
    const pulse = new T.Mesh(new T.SphereGeometry(.102, 14, 10), new T.MeshBasicMaterial({ color: lime }))
    pulse.position.y = .59
    group.add(pulse)
    return { id, x, color, pulse, wheels }
  })
  return branches
}

export function mountScene(canvas, context, onLost) {
  const renderer = new T.WebGLRenderer({ canvas, context, alpha: true, antialias: true })
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6))
  renderer.setClearColor(0x000000, 0)
  const scene = new T.Scene()
  scene.add(new T.HemisphereLight(0xe1edff, 0x725c50, 2.5))
  const key = new T.DirectionalLight(0xffffff, 3)
  key.position.set(-3, 5, 2)
  scene.add(key)
  const rim = new T.DirectionalLight(0xb8e9ff, 1.5)
  rim.position.set(4, 2, -4)
  scene.add(rim)
  const grid = new T.GridHelper(7, 14, 0x526046, 0x333a43)
  grid.position.y = .016
  scene.add(grid)
  const branches = platform(scene)
  const camera = new T.OrthographicCamera()
  let view = 'diagonal'
  let active = []
  let playing = false
  let shot = 0
  let phase = .5
  let previous

  function draw() {
    const aspect = Math.max(.1, canvas.clientWidth / Math.max(1, canvas.clientHeight))
    const half = Math.max(2.12, 2.62 / aspect)
    camera.left = -half * aspect
    camera.right = half * aspect
    camera.top = half
    camera.bottom = -half
    camera.near = .1
    camera.far = 35
    camera.position.set(...views[view])
    camera.lookAt(0, .35, 0)
    camera.updateProjectionMatrix()
    for (const node of branches) {
      const powered = active.includes(node.id)
      node.color.color.setHex(powered ? lime : dim)
      node.color.emissive.setHex(powered ? 0x576c30 : 0)
      node.pulse.visible = powered
      node.pulse.position.x = Math.sign(node.x) * (.32 + (Math.abs(node.x) - .32) * phase)
      for (const wheel of node.wheels) wheel.rotation.z = playing ? -phase * Math.PI / 3 : 0
    }
    renderer.render(scene, camera)
  }

  function step(time) {
    shot = 0
    if (!playing) return
    if (previous !== undefined) phase = (phase + Math.min(time - previous, 48) / 1200) % 1
    previous = time
    draw()
    shot = requestAnimationFrame(step)
  }

  function resize() {
    renderer.setSize(Math.max(1, canvas.clientWidth), Math.max(1, canvas.clientHeight), false)
    draw()
  }

  const observer = new ResizeObserver(resize)
  observer.observe(canvas)
  function lost(event) {
    event.preventDefault()
    onLost()
  }
  canvas.addEventListener('webglcontextlost', lost)
  resize()
  return {
    update(layout, angle, motion) {
      active = poweredAxes(layout)
      view = Object.hasOwn(views, angle) ? angle : 'diagonal'
      playing = motion
      if (!playing) {
        cancelAnimationFrame(shot)
        shot = 0
        phase = .5
        previous = undefined
      }
      draw()
      if (playing && !shot) shot = requestAnimationFrame(step)
    },
    dispose() {
      observer.disconnect()
      cancelAnimationFrame(shot)
      canvas.removeEventListener('webglcontextlost', lost)
      const materials = new Set()
      scene.traverse(node => {
        node.geometry?.dispose()
        if (node.material) materials.add(node.material)
      })
      for (const material of materials) material.dispose()
      renderer.dispose()
      renderer.forceContextLoss()
    },
  }
}
