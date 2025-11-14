import { Check } from "lucide-react"
import { cn } from "~/lib/utils"
import {
  KnownPuzzleColor,
  KnownPuzzleColors,
  PuzzleColor,
  PuzzleColorToHex,
} from "~/types/Puzzle/Color"

export function PuzzleColorPicker({
  selected,
  onSelect,
}: {
  selected: PuzzleColor
  onSelect: (color: KnownPuzzleColor) => void
}) {
  return KnownPuzzleColors.map((c) => (
    <div
      key={c}
      role="radio"
      aria-checked={selected === c}
      className={cn(
        "flex aspect-square w-full cursor-pointer items-center justify-center rounded-sm text-black hover:opacity-80",
        {
          "border-4 border-black": selected === c,
        },
      )}
      style={{ backgroundColor: PuzzleColorToHex[c] }}
      onClick={() => onSelect(c)}
    >
      {selected === c && <Check />}
    </div>
  ))
}
