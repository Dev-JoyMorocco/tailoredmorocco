/**
 * Material Symbols Outlined glyph, as in the Stitch screens. The font is
 * loaded in root.tsx with only the icons listed in ICON_NAMES.
 */
export const ICON_NAMES = [
  'arrow_forward',
  'auto_awesome',
  'bed',
  'calendar_today',
  'check',
  'close',
  'diversity_3',
  'eco',
  'edit',
  'edit_calendar',
  'expand_more',
  'explore',
  'flight_takeoff',
  'format_quote',
  'group',
  'hotel',
  'language',
  'local_mall',
  'lock_person',
  'map',
  'menu',
  'night_shelter',
  'public',
  'restaurant_menu',
  'search',
  'spa',
  'verified_user',
  'workspace_premium',
] as const;

export type IconName = (typeof ICON_NAMES)[number];

export function Icon({
  name,
  className = '',
  filled = false,
}: {
  name: IconName;
  className?: string;
  filled?: boolean;
}) {
  return (
    <span
      aria-hidden="true"
      className={`icon ${filled ? 'icon-filled' : ''} ${className}`}
    >
      {name}
    </span>
  );
}
