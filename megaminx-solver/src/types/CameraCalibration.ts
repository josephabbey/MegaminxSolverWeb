import { CameraCalibrationSchema } from "../schemas/CameraCalibration"
import { type } from "arktype"
import Color from "colorjs.io"

export class CameraCalibration extends Array<Color[]> {
  constructor(...colors: Array<Color[]>) {
    if (colors.length != 0) super(...colors)
    else super([], [], [], [], [], [], [], [], [], [], [], [], [])
  }

  /** Only a shallow copy because colors should never be mutated */
  clone() {
    return new CameraCalibration(...this)
  }

  toObject() {
    return this.map((x) => x.map((y) => y.toJSON()))
  }

  toString() {
    return JSON.stringify(this.toObject())
  }

  static fromObject(object: unknown) {
    const data = CameraCalibrationSchema(object)
    if (data instanceof type.errors) {
      console.error(data.summary)
      return new CameraCalibration()
    }
    return new CameraCalibration(...data)
  }

  static fromString(string: string) {
    return CameraCalibration.fromObject(JSON.parse(string))
  }
}
