// Shared floating panel look for the bottom action area on detail pages
// (GroupDetailPage, JournalDetailPage), so both feel like the same app.
//
// No backdrop-blur here: position:fixed + backdrop-filter is unreliable on
// iOS Safari during scroll — the element can detach from the viewport and
// drift with the page content instead of staying pinned to the bottom.
export const floatingActionBarClassName =
  'fixed inset-x-4 bottom-[calc(1.25rem+env(safe-area-inset-bottom))] z-20 rounded-card border border-divider bg-surface/95 p-3 shadow-sm'

// Emphasized action: soft primary-wash fill, never a solid opaque primary block.
export const primaryActionButtonClassName =
  'flex h-12 items-center justify-center rounded-control bg-primary-wash text-body font-semibold text-primary'

// Quiet action: near-transparent white against the frosted panel.
export const secondaryActionButtonClassName =
  'flex h-12 items-center justify-center rounded-control border border-divider bg-white/40 text-body font-medium text-foreground-secondary'
