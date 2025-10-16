import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { Provider } from "react-redux";  // ✅ import Provider
import store from "./Redux/Store/store";  // ✅ import your Redux store

createRoot(document.getElementById('root')).render(
  <StrictMode>
      <App />
  </StrictMode>
)
