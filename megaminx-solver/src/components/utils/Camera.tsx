"use client"

import { ComponentProps, useEffect, useRef, useState } from "react"
import { cn } from "~/lib/utils"
import { Button } from "~/components/ui/button"
import { CameraIcon } from "lucide-react"

const constraints: MediaStreamConstraints = {
  audio: false,
  video: true,
}

export default function Camera({
  onCapture,
  ...props
}: { onCapture?: (image: Blob) => void } & ComponentProps<"div">) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [frontCamera, setFrontCamera] = useState<boolean>(false)

  useEffect(() => {
    let cameraStream: MediaStream | undefined
    let videoTracks: MediaStreamTrack[] | undefined
    navigator.mediaDevices
      .getUserMedia(constraints)
      .then(async (stream) => {
        cameraStream = stream
        videoTracks = stream.getVideoTracks()
        console.log("Got stream with constraints:", constraints)
        console.log(`Using video device: ${videoTracks[0].label}`)
        videoTracks[0].applyConstraints({
          facingMode: "environment",
          backgroundBlur: false,
        })
        stream.onremovetrack = () => {
          console.log("Stream ended")
        }
        console.log("Video Tracks:", videoTracks)
        console.log("Settings:", videoTracks[0].getSettings())
        console.log("Stream:", stream)
        console.log("Video:", videoRef.current)
        setFrontCamera(videoTracks[0].getSettings().facingMode === "user")
        if (!videoRef.current) return
        videoRef.current.srcObject = stream
        await videoRef.current.play()
      })
      .catch((error: Error) => {
        if (error.name === "OverconstrainedError") {
          console.error(`The resolution is not supported by your device.`)
        } else if (error.name === "NotAllowedError") {
          console.error(
            "You need to grant this page permission to access your camera and microphone.",
          )
        } else {
          console.error(`getUserMedia error: ${error.name}`, error)
        }
      })
    return () => {
      if (cameraStream && videoTracks) {
        videoTracks[0].stop()
        cameraStream.removeTrack(videoTracks[0])
      }
    }
  }, [videoRef])

  return (
    <div {...props} className={cn("relative", props.className)}>
      <video
        className={cn("h-full w-full object-cover", {
          "scale-x-[-1]": frontCamera,
        })}
        ref={videoRef}
      ></video>
      {onCapture && (
        <Button
          size="icon"
          className="absolute bottom-4 left-1/2 -translate-x-1/2"
          onClick={async () => {
            if (videoRef.current) {
              const canvas = document.createElement("canvas")
              canvas.width = videoRef.current.videoWidth
              canvas.height = videoRef.current.videoHeight
              canvas
                .getContext("2d")!
                .drawImage(videoRef.current, 0, 0, canvas.width, canvas.height)
              const blob = await new Promise<Blob | null>((resolve) =>
                canvas.toBlob(resolve, "image/jpeg"),
              )
              console.log(blob)
              if (blob) {
                onCapture(blob)
              }
            }
          }}
        >
          <CameraIcon />
        </Button>
      )}
    </div>
  )
}
