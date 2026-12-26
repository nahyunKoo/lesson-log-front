import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { BottomNav } from './components/common/BottomNav'
import { SplashScreen } from './components/common/SplashScreen'
import { FlowerDemoPage } from './pages/flowerDemo/FlowerDemoPage'
import { AddGroupPage } from './pages/home/AddGroupPage'
import { GroupDetailPage } from './pages/home/GroupDetailPage'
import { HomePage } from './pages/home/HomePage'
import { JournalDetailPage } from './pages/journal/JournalDetailPage'
import { JournalListPage } from './pages/journal/JournalListPage'
import { WritePage } from './pages/write/WritePage'

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/home" element={<HomePage />} />
        <Route path="/group/new" element={<AddGroupPage />} />
        <Route path="/group/:id" element={<GroupDetailPage />} />
        <Route path="/group/:id/edit" element={<AddGroupPage />} />
        <Route path="/write" element={<WritePage />} />
        <Route path="/write/:groupId" element={<WritePage />} />
        <Route path="/journal" element={<JournalListPage />} />
        <Route path="/journal/:journalId" element={<JournalDetailPage />} />
        <Route path="/flower-demo" element={<FlowerDemoPage />} />
      </Routes>
      <BottomNav />
      <SplashScreen />
    </BrowserRouter>
  )
}
