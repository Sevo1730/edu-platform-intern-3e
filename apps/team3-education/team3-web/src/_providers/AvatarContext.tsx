'use client'

import { createContext, useContext, useState, ReactNode } from 'react'

type Avatar = {
  id: number
  name: string
  price: number
}

type AvatarContextType = {
  coins: number
  selectedAvatar: Avatar | null
  unlocked: number[]
  unlockAvatar: (avatar: Avatar) => void
  selectAvatar: (avatar: Avatar) => void
}

const AvatarContext = createContext<AvatarContextType | null>(null)

export const AvatarProvider = ({ children }: { children: ReactNode }) => {
  const [coins, setCoins] = useState(800)
  const [selectedAvatar, setSelectedAvatar] = useState<Avatar | null>({
    id: 1,
    name: 'Rookie',
    price: 0,
  })
  const [unlocked, setUnlocked] = useState<number[]>([1])

  const unlockAvatar = (avatar: Avatar) => {
    if (coins < avatar.price) return
    if (unlocked.includes(avatar.id)) return

    setCoins(prev => prev - avatar.price)
    setUnlocked(prev => [...prev, avatar.id])
    setSelectedAvatar(avatar)
  }

  const selectAvatar = (avatar: Avatar) => {
    if (!unlocked.includes(avatar.id)) return
    setSelectedAvatar(avatar)
  }

  return (
    <AvatarContext.Provider
      value={{
        coins,
        selectedAvatar,
        unlocked,
        unlockAvatar,
        selectAvatar,
      }}
    >
      {children}
    </AvatarContext.Provider>
  )
}

export const useAvatar = () => {
  const ctx = useContext(AvatarContext)
  if (!ctx) throw new Error('AvatarContext missing')
  return ctx
}