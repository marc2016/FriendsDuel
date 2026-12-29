import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App'
import { layOutForTelevision } from './lib/televisionScreen'
import './index.css'
import './looks/trickfilm/room.css'
import './looks/trickfilm/games.css'
import './looks/trickfilm/studio.css'
import './looks/trickfilm/skyline.css'
import './looks/stage3d/stage3d.css'

layOutForTelevision()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
