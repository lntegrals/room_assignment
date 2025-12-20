import { StrictMode } from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.tsx'
import './index.css'
import { RoomAssignmentProvider } from './context/RoomAssignmentContext.tsx'
import { ErrorBoundary } from './components/ErrorBoundary.tsx'

console.log("Main.tsx is executing...");

ReactDOM.createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <RoomAssignmentProvider>
        <App />
      </RoomAssignmentProvider>
    </ErrorBoundary>
  </StrictMode>,
)
