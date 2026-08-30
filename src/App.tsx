import { BrowserRouter, Route, Routes } from 'react-router-dom'
import AddGroupPage from './pages/home/AddGroupPage'
import HomePage from './pages/home/HomePage'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/groups/new" element={<AddGroupPage />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
