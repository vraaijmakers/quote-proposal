'use client'

import { useEffect } from 'react'
import confetti from 'canvas-confetti'

export default function ConfettiBlast() {
  useEffect(() => {
    confetti({ particleCount: 200, spread: 100, origin: { y: 0.6 }, colors: ['#d97706', '#fbbf24', '#fde68a', '#10b981', '#ffffff'] })
    setTimeout(() => confetti({ particleCount: 100, angle: 60, spread: 55, origin: { x: 0 }, colors: ['#d97706', '#fbbf24', '#fde68a'] }), 350)
    setTimeout(() => confetti({ particleCount: 100, angle: 120, spread: 55, origin: { x: 1 }, colors: ['#d97706', '#fbbf24', '#fde68a'] }), 700)
  }, [])

  return null
}
