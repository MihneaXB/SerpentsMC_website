import { BrowserRouter, Routes, Route } from 'react-router-dom'

import Home from './pages/home'
import GunShop from './pages/gunShop.jsx'
import RentTequila from './pages/rentTequila.jsx'
import EventsSerpents from './pages/eventsSerpents.jsx'
import AngajareGun from './pages/angajareGun.jsx'
import AdminEvents from './pages/eventAdd.jsx'
import NextEventsPage from './pages/nextEventsPage.jsx'
import ChristmasTheme from './pages/christmasTheme.jsx'

function App() {
  return (
      <BrowserRouter>
          <ChristmasTheme />
        <Routes>
            <Route path="/" element={<Home />} />
            <Route path='/gun-shop' element={<GunShop />} />
            <Route path='/inchiriaza' element={<RentTequila />} />
            <Route path='/pastEvents' element={<EventsSerpents />} />
            <Route path='/angajare' element={<AngajareGun />} />
            <Route path='/admin-events' element={<AdminEvents />} />
            <Route path='/nextEvents' element ={<NextEventsPage />} />
        </Routes>
      </BrowserRouter>
  )
}

export default App