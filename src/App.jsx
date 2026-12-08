import { BrowserRouter, Routes, Route } from 'react-router-dom'

import Home from './pages/home'
import GunShop from './pages/gunShop.jsx'
import RentTequila from './pages/rentTequila.jsx'
import EventsSerpents from './pages/eventsSerpents.jsx'
import AngajareGun from './pages/angajareGun.jsx'

function App() {
  return (
      <BrowserRouter>
        <Routes>
            <Route path="/" element={<Home />} />
            <Route path='/gun-shop' element={<GunShop />} />
            <Route path='/inchiriaza' element={<RentTequila />} />
            <Route path='/events' element={<EventsSerpents />} />
            <Route path='/angajare' element={<AngajareGun />} />
        </Routes>
      </BrowserRouter>
  )
}

export default App