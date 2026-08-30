import { BrowserRouter, Route, Routes } from 'react-router-dom'
import AddGroupPage from './pages/home/AddGroupPage'
import GroupDetailPage from './pages/home/GroupDetailPage'
import HomePage from './pages/home/HomePage'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/group/new" element={<AddGroupPage />} />
        <Route path="/group/:id" element={<GroupDetailPage />} />
        <Route path="/group/:id/edit" element={<AddGroupPage />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
