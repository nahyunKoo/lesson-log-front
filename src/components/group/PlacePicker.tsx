import type { Place } from '../../types/group'
import { PLACE_OPTIONS } from '../../utils/place'
import { getPlaceUrl } from '../character/placeImage'

interface PlacePickerProps {
  value: Place
  onChange: (place: Place) => void
}

export function PlacePicker({ value, onChange }: PlacePickerProps) {
  return (
    <fieldset>
      <legend className="mb-2 text-ui-body font-semibold">배경</legend>
      <div className="grid grid-cols-5 gap-1.5">
        {PLACE_OPTIONS.map((place) => (
          <button
            key={place.value}
            type="button"
            aria-label={place.label}
            aria-pressed={place.value === value}
            onClick={() => onChange(place.value)}
            className="h-12 overflow-hidden rounded-[10px] border border-ui-border aria-pressed:border-white aria-pressed:ring-[2.5px] aria-pressed:ring-ui-accent"
          >
            <img
              alt=""
              src={getPlaceUrl(place.value)}
              className="h-full w-full object-cover [image-rendering:pixelated]"
            />
          </button>
        ))}
      </div>
    </fieldset>
  )
}
