import { Outlet } from 'react-router-dom'
import Sidebar from './Sidebar.jsx'
import Navbar from './Navbar.jsx'
import { motion } from 'framer-motion'
import { useEffect } from 'react'
import { getNotes } from '../../services/api.js'
import useNotesStore from '../../store/notesStore.js'

export default function AppLayout() {
  const { setNotes } = useNotesStore()

  useEffect(() => {
    getNotes()
      .then(data => {
        if (data.notes) setNotes(data.notes)
      })
      .catch(err => console.error("Failed to load notes:", err))
  }, [setNotes])

  return (
    <div className="flex h-screen overflow-hidden mesh-bg">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Navbar />
        <main className="flex-1 overflow-y-auto">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="p-6 min-h-full"
          >
            <Outlet />
          </motion.div>
        </main>
      </div>
    </div>
  )
}
