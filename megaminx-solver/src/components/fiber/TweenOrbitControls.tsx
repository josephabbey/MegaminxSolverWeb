import { group } from "./TweenGroup"
import { Easing, Tween } from "@tweenjs/tween.js"
import type { PerspectiveCamera as PerspectiveCameraImpl } from "three"
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib"

export interface OrbitPosition {
  theta: number
  phi: number
}

/** This object is a work around to get TweenJS to set the rotation, not the position */
export class CameraOrbitPosition implements OrbitPosition {
  constructor(
    public radius: number,
    public camera: PerspectiveCameraImpl,
  ) {}

  theta: number = 0
  _phi: number = 0

  get phi() {
    return this._phi
  }
  set phi(value) {
    this._phi = value

    this.update()
  }

  update() {
    // convert spherical coords to Cartesian
    const x = this.radius * Math.sin(this._phi) * Math.cos(this.theta)
    const y = this.radius * Math.cos(this._phi)
    const z = this.radius * Math.sin(this._phi) * Math.sin(this.theta)

    this.camera.position.set(x, y, z)
    this.camera.lookAt(0, 0, 0)
  }

  updateFromCamera() {
    this.theta = Math.atan2(this.camera.position.z, this.camera.position.x)
    this._phi = Math.acos(this.camera.position.y / this.radius)
  }
}

export const animateFocus = async (
  camera: React.RefObject<PerspectiveCameraImpl>,
  position: React.RefObject<CameraOrbitPosition>,
  controls: React.RefObject<OrbitControlsImpl>,
  end: OrbitPosition,
) => {
  position.current.camera = camera.current
  position.current.updateFromCamera()
  controls.current.enabled = false
  end = { theta: end.theta, phi: end.phi }
  // console.log(Date.now())
  // console.log(position.current, end)
  let dtheta = end.theta - position.current.theta
  if (dtheta > Math.PI) {
    end.theta -= 2 * Math.PI
    dtheta -= 2 * Math.PI
  } else if (dtheta < -Math.PI) {
    end.theta += 2 * Math.PI
    dtheta += 2 * Math.PI
  }
  const dphi = end.phi - position.current.phi
  const dist = Math.sqrt(dtheta * dtheta + dphi * dphi)
  // console.log(dist)
  await new Promise<void>((resolve) => {
    new Tween(position.current, group)
      .to(end, dist * 250)
      .easing(Easing.Sinusoidal.InOut)
      .onComplete(() => resolve())
      .start()
  })
  controls.current.enabled = true
}
