"use client"

import { CameraIcon, FlipHorizontal2Icon } from "lucide-react"
import { ComponentProps, useEffect, useRef, useState } from "react"
import { useLocalStorage } from "usehooks-ts"
import { Button } from "~/components/ui/button"
import { cn } from "~/lib/utils"

// import { save } from "~/app/save"

const videoConstraints: MediaTrackConstraints = {
  facingMode: "environment",
  backgroundBlur: false,
  advanced: [
    {
      //@ts-expect-error torch is non-standard
      torch: true,
    },
  ],
}

const constraints = {
  audio: false,
  video: videoConstraints,
}

export default function Camera({
  onCapture,
  children,
  ...props
}: {
  onCapture?: (image: ImageData, url: string) => void
} & ComponentProps<"div">) {
  const videoRef = useRef<HTMLVideoElement>(null)
  // const [frontCamera, setFrontCamera] = useState<boolean>(false)

  const [error, setError] = useState<string | null>(null)

  const [isAwaitingPermission, setIsAwaitingPermission] = useState(false)

  useEffect(() => {
    if (!videoRef.current) return
    let cameraStream: MediaStream | undefined
    let videoTracks: MediaStreamTrack[] | undefined
    setIsAwaitingPermission(true)
    navigator.mediaDevices
      .getUserMedia(constraints)
      .then(async (stream) => {
        setIsAwaitingPermission(false)
        setError(null)
        cameraStream = stream
        videoTracks = stream.getVideoTracks()
        // console.log("Got stream with constraints:", constraints)
        // console.log(`Using video device: ${videoTracks[0].label}`)
        videoTracks[0].applyConstraints(constraints.video)
        stream.onremovetrack = () => {
          // console.log("Stream ended")
        }
        // console.log("Video Tracks:", videoTracks)
        // console.log("Settings:", videoTracks[0].getSettings())
        // console.log("Stream:", stream)
        // console.log("Video:", videoRef.current)
        // setFrontCamera(videoTracks[0].getSettings().facingMode === "user")
        if (!videoRef.current) return
        videoRef.current.srcObject = stream
        await videoRef.current.play()
      })
      .catch((error: Error) => {
        setIsAwaitingPermission(false)
        if (error.name === "OverconstrainedError") {
          console.error("The resolution is not supported by your device.")
          setError("The resolution is not supported by your device.")
        } else if (error.name === "NotAllowedError") {
          console.error(
            "You need to grant this page permission to access your camera and microphone.",
          )
          setError(
            "You need to grant this page permission to access your camera and microphone.",
          )
        } else if (error.name === "NotReadableError") {
          console.error("Camera in use.")
          setError("Camera in use.")
        } else if (error.name === "AbortError") {
          setError(null)
        } else {
          console.error(`getUserMedia error: ${error.name}`, error)
          setError(`getUserMedia error: ${error.name}`)
        }
      })
    return () => {
      if (cameraStream && videoTracks) {
        videoTracks.forEach((track) => {
          try {
            track.applyConstraints({
              advanced: {
                //@ts-expect-error torch is non-standard
                torch: false,
              },
            })
          } catch {}
          try {
            track.stop()
          } catch {}
          try {
            cameraStream!.removeTrack(track)
          } catch {}
        })
      }
    }
  }, [videoRef])

  const [flipCamera, setFlipCamera] = useLocalStorage("flip-camera", false)

  return (
    <div {...props} className={cn("relative", props.className)}>
      <video
        className={cn("h-full w-full object-cover", {
          "scale-x-[-1]": flipCamera,
        })}
        ref={videoRef}
      ></video>
      {error && (
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-center">
          {error}
        </div>
      )}
      {isAwaitingPermission && (
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-center">
          Please allow access to your camera
        </div>
      )}
      {onCapture && (
        <Button
          size="lg"
          className="absolute bottom-4 left-1/2 -translate-x-1/2"
          onClick={async () => {
            if (videoRef.current) {
              const canvas = document.createElement("canvas")
              canvas.width = videoRef.current.videoWidth
              canvas.height = videoRef.current.videoHeight
              const ctx = canvas.getContext("2d")!
              ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height)
              // window.open(canvas.toDataURL())

              // const blob = await new Promise<Blob | null>((resolve) =>
              //   canvas.toBlob(resolve, "image/jpeg"),
              // )
              // if (blob) {
              //   const data = new FormData()
              //   data.append("image", blob)
              //   save(data)
              // }

              onCapture(
                ctx.getImageData(0, 0, canvas.width, canvas.height),
                canvas.toDataURL(),
              )

              // const load = new Image()
              // load.src = "/debug/scan/upload (1).png"
              // await load.decode()
              // const canvas = document.createElement("canvas")
              // canvas.width = load.width
              // canvas.height = load.height
              // const ctx = canvas.getContext("2d")!
              // ctx.drawImage(load, 0, 0, canvas.width, canvas.height)
              // onCapture(ctx.getImageData(0, 0, canvas.width, canvas.height))
            }
          }}
        >
          <CameraIcon />
        </Button>
      )}
      <Button
        size="icon"
        className="absolute bottom-4 left-1/2 ml-2 translate-x-1/2"
        onClick={() => setFlipCamera(!flipCamera)}
      >
        <FlipHorizontal2Icon />
      </Button>
      {children}
    </div>
  )
}
