import { BrowserRouter, Route, Routes } from 'react-router-dom'

import { TabScreen } from './components/layout/TabScreen'
import { SplashScreen } from './components/splash/SplashScreen'
import { ExtraLessonPage } from './pages/extra/ExtraLessonPage'
import { FlowerDemoPage } from './pages/flowerDemo/FlowerDemoPage'
import { GroupDetailPage } from './pages/group/GroupDetailPage'
import { GroupFormPage } from './pages/group/GroupFormPage'
import { GroupListPage } from './pages/group/GroupListPage'
import { HomePage } from './pages/home/HomePage'
import { JournalDetailPage } from './pages/journal/JournalDetailPage'
import { JournalListPage } from './pages/journal/JournalListPage'
import { NotFoundPage } from './pages/system/NotFoundPage'
import { LessonPage } from './pages/write/LessonPage'
import { MoveLessonPage } from './pages/write/MoveLessonPage'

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
        <Route path="/group/new" element={<GroupFormPage />} />
        <Route path="/group/:id" element={<GroupDetailPage />} />
        <Route path="/group/:id/edit" element={<GroupFormPage />} />
        <Route path="/write" element={<ExtraLessonPage />} />
        <Route path="/write/:groupId" element={<LessonPage />} />
        <Route path="/write/:groupId/move" element={<MoveLessonPage />} />
        <Route path="/journal/:journalId" element={<JournalDetailPage />} />
        <Route path="/flower-demo" element={<FlowerDemoPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
      <SplashScreen />
    </BrowserRouter>
  )
}
