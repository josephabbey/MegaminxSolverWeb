"use client"

import { Button } from "../ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "../ui/dialog"
import { Drawer, DrawerContent, DrawerDescription, DrawerTitle } from "../ui/drawer"
import { ReactNode, useState } from "react"
import { useLocalStorage, useMediaQuery } from "usehooks-ts"

export default function ShowOnceInfoDialog({
  title,
  description,
  content,
  show = true,
}: {
  title: string
  description: string
  content?: ReactNode
  show?: boolean
}) {
  const [shown, setShown] = useLocalStorage("dialog:" + title, false)
  const [open, setOpen] = useState(true)

  const isDesktop = useMediaQuery("(min-width: 768px)")

  if (isDesktop) {
    return (
      <Dialog
        modal
        open={show && !shown && open}
        onOpenChange={(open) => {
          setOpen(open)
          if (!open) {
            setShown(true)
          }
        }}
      >
        <DialogContent showCloseButton>
          <DialogTitle>{title}</DialogTitle>
          {content}
          <DialogDescription>{description}</DialogDescription>
          <DialogClose asChild>
            <Button>Ok</Button>
          </DialogClose>
        </DialogContent>
      </Dialog>
    )
  }

  return (
    <Drawer
      modal
      open={show && !shown && open}
      onOpenChange={(open) => {
        setOpen(open)
        if (!open) {
          setShown(true)
        }
      }}
    >
      <DrawerContent className="m-2 px-4 pb-10">
        <DrawerTitle className="mt-2 text-center">{title}</DrawerTitle>
        {content}
        <DrawerDescription>{description}</DrawerDescription>
      </DrawerContent>
    </Drawer>
  )
}

