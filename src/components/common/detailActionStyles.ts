// backdrop-blur를 넣지 않는다. iOS Safari에서 스크롤할 때 fixed 막대가 화면 아래에서 떨어져 움직인다.
export const floatingActionBarClassName =
  'fixed inset-x-4 bottom-[calc(1.25rem+env(safe-area-inset-bottom))] z-20 rounded-card border border-divider bg-surface/95 p-3 shadow-sm'

export const primaryActionButtonClassName =
  'flex h-12 items-center justify-center rounded-control bg-primary-wash text-body font-semibold text-primary'

export const secondaryActionButtonClassName =
  'flex h-12 items-center justify-center rounded-control border border-divider bg-white/40 text-body font-medium text-foreground-secondary'
