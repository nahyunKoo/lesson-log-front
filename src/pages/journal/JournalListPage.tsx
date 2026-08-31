import CircularAddButton from '../../components/common/CircularAddButton'

function JournalListPage() {
  return (
    <div className="min-h-screen bg-background">
      <header className="px-4 pb-2 pt-6">
        <h1 className="text-title font-semibold text-foreground">업무일지</h1>
      </header>

      <main className="px-4 pb-44 pt-2">
        <p className="text-body text-foreground-secondary">준비 중입니다.</p>
      </main>

      <CircularAddButton to="/write" ariaLabel="일지 추가" label="일지 추가" />
    </div>
  )
}

export default JournalListPage
