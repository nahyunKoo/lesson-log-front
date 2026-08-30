import { Link } from 'react-router-dom'

function AddGroupButton() {
  return (
    <div className="fixed inset-x-0 bottom-0 border-t border-divider bg-background px-4 pb-[max(env(safe-area-inset-bottom),0.75rem)] pt-3">
      <Link
        to="/groups/new"
        className="flex h-12 w-full items-center justify-center rounded-control bg-primary text-body font-semibold text-white active:bg-primary-pressed"
      >
        + 그룹 추가
      </Link>
    </div>
  )
}

export default AddGroupButton
