import { BrowserRouter, Route, Routes } from 'react-router-dom'

import { STUDENT_TABS, TEACHER_TABS } from './components/layout/tabs'
import { TabScreen } from './components/layout/TabScreen'
import { SplashScreen } from './components/splash/SplashScreen'
import { ExtraLessonPage } from './pages/extra/ExtraLessonPage'
import { FlowerDemoPage } from './pages/flowerDemo/FlowerDemoPage'
import { GroupDetailPage } from './pages/group/GroupDetailPage'
import { GroupFormPage } from './pages/group/GroupFormPage'
import { ManagePage } from './pages/group/ManagePage'
import { HomePage } from './pages/home/HomePage'
import { JournalDetailPage } from './pages/journal/JournalDetailPage'
import { JournalListPage } from './pages/journal/JournalListPage'
import { LoginPage } from './pages/login/LoginPage'
import { SessionGate } from './pages/login/SessionGate'
import { StudentDetailPage } from './pages/student/StudentDetailPage'
import { CharacterPage } from './pages/studentApp/CharacterPage'
import { ClassPage } from './pages/studentApp/ClassPage'
import { HistoryPage } from './pages/studentApp/HistoryPage'
import { HomeworkPage } from './pages/studentApp/HomeworkPage'
import { ShopPage } from './pages/studentApp/ShopPage'
import { StartPage } from './pages/studentApp/StartPage'
import { StudentApp } from './pages/studentApp/StudentApp'
import { StudentGate } from './pages/studentApp/StudentGate'
import { NotFoundPage } from './pages/system/NotFoundPage'
import { TextbookPage } from './pages/textbook/TextbookPage'
import { LessonPage } from './pages/write/LessonPage'
import { MoveLessonPage } from './pages/write/MoveLessonPage'

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route element={<SessionGate />}>
          <Route element={<TabScreen tabs={TEACHER_TABS} />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/home" element={<HomePage />} />
            <Route path="/group" element={<ManagePage />} />
            <Route path="/journal" element={<JournalListPage />} />
          </Route>
          <Route path="/group/new" element={<GroupFormPage />} />
          <Route path="/group/student/:id" element={<StudentDetailPage />} />
          <Route path="/group/textbook/new" element={<TextbookPage />} />
          <Route path="/group/textbook/:id" element={<TextbookPage />} />
          <Route path="/group/:id" element={<GroupDetailPage />} />
          <Route path="/group/:id/edit" element={<GroupFormPage />} />
          <Route path="/write" element={<ExtraLessonPage />} />
          <Route path="/write/:groupId" element={<LessonPage />} />
          <Route path="/write/:groupId/move" element={<MoveLessonPage />} />
          <Route path="/journal/:journalId" element={<JournalDetailPage />} />
        </Route>
        <Route path="/student" element={<StudentApp />}>
          <Route path="start" element={<StartPage />} />
          <Route element={<StudentGate />}>
            <Route path="character" element={<CharacterPage />} />
            <Route path="history" element={<HistoryPage />} />
            <Route element={<TabScreen tabs={STUDENT_TABS} />}>
              <Route index element={<HomeworkPage />} />
              <Route path="shop" element={<ShopPage />} />
              <Route path="class" element={<ClassPage />} />
            </Route>
          </Route>
        </Route>
        <Route path="/flower-demo" element={<FlowerDemoPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
      <SplashScreen />
    </BrowserRouter>
  )
}
