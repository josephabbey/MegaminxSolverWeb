"use client"

import { Preload } from "@react-three/drei"
import { Canvas /*, useFrame */ } from "@react-three/fiber"
import * as THREE from "three"

// import { SVGRenderer } from "three/addons/renderers/SVGRenderer.js"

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
  children,
  ...props
}: { children: React.ReactNode } & React.ComponentProps<typeof Canvas>) {
  return (
    <Canvas
      {...props}
      gl={{
        localClippingEnabled: true,
        toneMapping: THREE.NoToneMapping,
      }}
    >
      {children}
      <Preload all />
      {/* <RenderSVG /> */}
    </Canvas>
  )
}
