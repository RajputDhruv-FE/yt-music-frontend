import React, { useState } from 'react'
import PlaylistPage from './components/PlaylistPage'
import Player from './components/Player'

export default function App(){

  const [songs, setSongs] = useState([])

  return (
    <div className="min-h-screen bg-gray-950 text-white">

      <div className="max-w-5xl mx-auto p-6">

        <h1 className="text-4xl font-bold mb-6">
          YouTube Music Player
        </h1>

        <PlaylistPage
          songs={songs}
          setSongs={setSongs}
        />

        <Player songs={songs} />

      </div>

    </div>
  )
}