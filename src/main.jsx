import React from 'react'
import ReactDOM from 'react-dom/client'
import CursorTrail from './components/CursorTrail.jsx'
import App from './App.jsx'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
    <CursorTrail />
  </React.StrictMode>,
)
