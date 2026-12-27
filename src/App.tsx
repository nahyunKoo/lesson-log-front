import { BrowserRouter, Route, Routes } from 'react-router-dom'

import { TabScreen } from './components/layout/TabScreen'
import { SplashScreen } from './components/splash/SplashScreen'
import { ExtraLessonPage } from './pages/extra/ExtraLessonPage'
import { FlowerDemoPage } from './pages/flowerDemo/FlowerDemoPage'
import { GroupListPage } from './pages/group/GroupListPage'
import { AddGroupPage } from './pages/home/AddGroupPage'
import { GroupDetailPage } from './pages/home/GroupDetailPage'
import { HomePage } from './pages/home/HomePage'
import { JournalDetailPage } from './pages/journal/JournalDetailPage'
import { JournalListPage } from './pages/journal/JournalListPage'
import { NotFoundPage } from './pages/system/NotFoundPage'
import { LessonPage } from './pages/write/LessonPage'

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<TabScreen />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/home" element={<HomePage />} />
          <Route path="/group" element={<GroupListPage />} />
          <Route path="/journal" element={<JournalListPage />} />
        </Route>
        <Route path="/group/new" element={<AddGroupPage />} />
        <Route path="/group/:id" element={<GroupDetailPage />} />
        <Route path="/group/:id/edit" element={<AddGroupPage />} />
        <Route path="/write" element={<ExtraLessonPage />} />
        <Route path="/write/:groupId" element={<LessonPage />} />
        <Route path="/journal/:journalId" element={<JournalDetailPage />} />
        <Route path="/flower-demo" element={<FlowerDemoPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
      <SplashScreen />
    </BrowserRouter>
  )
}
