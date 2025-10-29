"use client"

import { Preload } from "@react-three/drei"
import { Canvas /*, useFrame */ } from "@react-three/fiber"
import * as THREE from "three"
// import { SVGRenderer } from "three/addons/renderers/SVGRenderer.js"
import tunnel from "tunnel-rat"

export const r3f = tunnel()

// To create the favicons
// function RenderSVG() {
//   useFrame(({ scene, camera }) => {
//     const renderer = new SVGRenderer()
//     renderer.setSize(512, 512)
//     renderer.render(scene, camera)
//     console.log(renderer.domElement.outerHTML)
//   })
//   return null
// }

export default function Scene({
  ...props
}: React.ComponentProps<typeof Canvas>) {
  return (
    <Canvas
      {...props}
      gl={{
        localClippingEnabled: true,
        toneMapping: THREE.NoToneMapping,
      }}
    >
      <r3f.Out />
      <Preload all />
      {/* <RenderSVG /> */}
    </Canvas>
  )
}

export function AddToScene({ children }: { children: React.ReactNode }) {
  return <r3f.In>{children}</r3f.In>
}
