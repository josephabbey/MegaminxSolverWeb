"use client"

import { TweenGroup } from "~/components/fiber/TweenGroup"

export default function Common() {
  return (
    <>
      {/* <Grid infiniteGrid /> */}
      <ambientLight intensity={2} color="white" />
      <TweenGroup />
    </>
  )
}
