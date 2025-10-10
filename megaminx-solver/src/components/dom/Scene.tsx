"use client"

import { Preload } from "@react-three/drei"
import { Canvas } from "@react-three/fiber"
import * as THREE from "three"
import tunnel from "tunnel-rat"

export const r3f = tunnel()

export default function Scene({
  ...props
}: React.ComponentProps<typeof Canvas>) {
  return (
    <Canvas
      {...props}
      gl={{ localClippingEnabled: true, toneMapping: THREE.AgXToneMapping }}
    >
      <r3f.Out />
      <Preload all />
    </Canvas>
  )
}

export function AddToScene({ children }: { children: React.ReactNode }) {
  return <r3f.In>{children}</r3f.In>
}
