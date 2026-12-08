import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Heart, Trash2, MapPin, LoaderCircle } from 'lucide-react'
import { supabase } from '../services/supabaseClient'

export default function SavedProperties() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function load() {
      try {
        const { data: auth } = await supabase.auth.getUser()
        if (!auth.user) throw new Error('Please sign in first.')

        const { data, error } = await supabase
          .from('saved_properties')
          .select('id,property_id,properties(*)')
          .eq('buyer_id', auth.user.id)
          .order('created_at', { ascending: false })

        if (error) throw error
        setItems(data || [])
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  async function remove(id) {
    setError('')
    const { error } = await supabase
      .from('saved_properties').delete().eq('id', id)

    if (error) {
      setError(error.message)
      return
    }

    setItems(old => old.filter(item => item.id !== id))
  }

  return (
    <main className="min-h-screen bg-slate-50 px-6 py-12">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold">Saved Properties</h1>
        <p className="text-slate-500 mt-2 mb-8">Your shortlisted properties.</p>

        {error && <p className="bg-red-50 text-red-700 rounded-xl p-4 mb-5">{error}</p>}

        {loading ? (
          <LoaderCircle className="animate-spin mx-auto text-blue-600"/>
        ) : !items.length ? (
          <div className="bg-white border rounded-2xl p-12 text-center">
            <Heart size={45} className="mx-auto text-slate-300"/>
            <h2 className="font-bold text-xl mt-4">No saved properties</h2>
            <Link to="/properties" className="inline-block bg-blue-600 text-white rounded-xl px-6 py-3 mt-5">
              Explore Properties
            </Link>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {items.map(item => (
              <article key={item.id} className="bg-white border rounded-2xl p-6">
                <div className="flex justify-between gap-3">
                  <h2 className="font-bold text-lg">{item.properties?.title || 'Property unavailable'}</h2>
                  <button onClick={() => remove(item.id)} aria-label="Remove saved property">
                    <Trash2 size={19} className="text-red-500"/>
                  </button>
                </div>

                {item.properties && <>
                  <p className="flex items-center gap-2 text-slate-500 text-sm mt-3">
                    <MapPin size={16}/>
                    {item.properties.locality}, {item.properties.city}
                  </p>
                  <p className="text-2xl font-bold text-blue-600 mt-4">
                    ₹{Number(item.properties.price).toLocaleString('en-IN')}
                    {item.properties.listing_type === 'rent' && <span className="text-xs"> /month</span>}
                  </p>
                  <Link to={`/property/${item.property_id}`} className="block text-center bg-slate-900 text-white rounded-xl p-3 mt-5">
                    View Property
                  </Link>
                </>}
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  )
}
