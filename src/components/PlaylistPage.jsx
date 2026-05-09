import React, { useState } from 'react'
import axios from 'axios'

export default function PlaylistPage({
  songs,
  setSongs
}) {

  const [url, setUrl] = useState('')
  const [loading, setLoading] = useState(false)

  const api =
    import.meta.env.VITE_API_URL
    || 'http://localhost:8000'

  async function loadPlaylist(){

    if(!url) return

    try {

      setLoading(true)

      const res = await axios.get(
        `${api}/playlist`,
        {
          params: { url }
        }
      )

      console.log(res.data)

      setSongs(res.data.songs)

    } catch(err){

      console.error(err)

      alert('Failed to load playlist')

    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mb-10">

      <div className="flex gap-3 mb-6">

        <input
          value={url}
          onChange={(e)=>setUrl(e.target.value)}
          placeholder="Paste YouTube playlist URL"
          className="
            flex-1
            p-4
            rounded-lg
            bg-gray-800
            outline-none
          "
        />

        <button
          onClick={loadPlaylist}
          className="
            px-6
            rounded-lg
            bg-indigo-600
            hover:bg-indigo-700
          "
        >

          {loading ? 'Loading...' : 'Load'}

        </button>

      </div>

      {songs.length > 0 && (

        <div className="text-gray-400 mb-4">
          {songs.length} songs loaded
        </div>

      )}

    </div>
  )
}