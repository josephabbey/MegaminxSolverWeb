/* eslint-disable jsx-a11y/alt-text */
import Image from "next/image"
import { ComponentProps } from "react"
import { cn } from "~/lib/utils"

export function ThemedImage({
  className,
  darkSrc,
  ...props
}: ComponentProps<typeof Image> & {
  darkSrc: ComponentProps<typeof Image>["src"]
}) {
  return (
    <>
      <Image {...props} className={cn(className, "dark:hidden")} />
      <Image {...props} src={darkSrc} className={cn(className, "dark:block hidden")} />
    </>
  )
}

