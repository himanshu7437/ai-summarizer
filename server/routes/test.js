import express from 'express'
import { getNotesByUser } from '../services/firestore.service.js'
const router = express.Router()

router.get('/:uid', async (req, res) => {
  try {
    const notes = await getNotesByUser(req.params.uid)
    res.json(notes)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

export default router
