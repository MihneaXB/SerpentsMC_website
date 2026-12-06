import { BrowserRouter, Routes, Route } from 'react-router-dom'

import Home from './pages/home'
import AngajareTattoo from './pages/angajareTattoo.jsx'
import GunShop from './pages/GunShop.jsx'
import RentTequila from './pages/rentTequila.jsx'
import EventsSerpents from './pages/eventsSerpents.jsx'

function App() {
  return (
      <BrowserRouter>
        <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/angajare" element={<AngajareTattoo />} />
            <Route path='/gun-shop' element={<GunShop />} />
            <Route path='/inchiriaza' element={<RentTequila />} />
            <Route path='/events' element={<EventsSerpents />} />
        </Routes>
      </BrowserRouter>
  )
}

export default App