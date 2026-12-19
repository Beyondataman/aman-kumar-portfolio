import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useStore } from '../lib/store'
import { live } from '../lib/live'
import { rig } from './rig'
import { clamp, ease } from './util'

export const WS_ORIGIN = new THREE.Vector3(500, 0, 0)

/* ================================================================
 * COMPANY ANALYTICAL WORKSPACE: 3D side.
 * The dashboards sit on a quiet, empty space: the camera flies to an
 * empty corner of the world and stops, so nothing competes with the
 * charts. The backdrop itself is the company's brand-colour halo,
 * drawn in CSS by the page (.ws-halo in workspace.css).
 * Rendering stops when the entry flight is over.
 * ================================================================ */
export default function WorkspaceWorld() {
  const visible = useStore((s) => s.route) === 'workspace'

  useFrame(() => {
    if (!visible) return
    const P = live.pointer
    const O = WS_ORIGIN
    const e = ease(clamp((performance.now() - live.workspace.enterStart) / 1700))
    rig.cam.pos.set(O.x + P.x * 0.4 * e, 1.6 + (1 - e) * 3 + P.y * 0.2 * e, O.z + 9 + (1 - e) * 18)
    rig.cam.look.set(O.x, 1.5, O.z - 2)
    rig.cam.lambda = 3.5
    rig.fog.near = 12; rig.fog.far = 42
    const L = rig.light
    L.keyColor.set('#9fb4ff'); L.rimColor.set('#6f8cff')
    L.ambient = 0.22; L.key = 0.5; L.keyPos.set(O.x - 6, 10, 8)
    L.rim = 1.0; L.rimPos.set(O.x, 5, O.z - 14)
    L.spot = 0; L.spotPos.set(O.x, 9, O.z + 4); L.spotTarget.set(O.x, 0, O.z - 3)
    L.point = 0; L.pointPos.set(O.x, -50, O.z)
  })

  return null
}
