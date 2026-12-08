import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { Building2, MapPin, Heart, Send, ArrowLeft, LoaderCircle, ShieldCheck } from 'lucide-react'
import propertyService from '../services/propertyService'
import enquiryService from '../services/enquiryService'
import { supabase } from '../services/supabaseClient'

export default function PropertyDetails() {
  const { id } = useParams()
  const [property, setProperty] = useState(null)
  const [images, setImages] = useState([])
  const [active, setActive] = useState(0)
  const [userId, setUserId] = useState(null)
  const [saved, setSaved] = useState(false)
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const [actionError, setActionError] = useState('')

  useEffect(() => {
    async function load() {
      setLoading(true)
      setError('')
      setProperty(null)
      setImages([])
      setActive(0)
      setSaved(false)
      setNotice('')
      setActionError('')
      setUserId(null)

      try {
        const result = await propertyService.getPropertyById(id)
        setProperty(result.property || result)

        try {
          setImages(await propertyService.getPropertyImages(id) || [])
        } catch {
          setImages([])
        }

        const { data } = await supabase.auth.getUser()

        if (data.user) {
          setUserId(data.user.id)
          const result = await supabase.from('saved_properties')
            .select('id')
            .eq('buyer_id', data.user.id)
            .eq('property_id', id)
          if (result.error) throw result.error
          setSaved(Boolean(result.data?.length))
        }
      } catch (err) {
        setError(err.response?.data?.detail || err.message)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [id])

  async function save() {
    setActionError('')
    if (!userId) {
      setActionError('Please sign in first.')
      return
    }

    setSaving(true)
    try {
      const result = saved
        ? await supabase.from('saved_properties').delete()
            .eq('buyer_id', userId).eq('property_id', id)
        : await supabase.from('saved_properties').insert({
            buyer_id: userId, property_id: id
          })

      if (result.error) throw result.error
      setSaved(!saved)
    } catch (err) {
      setActionError(err.message)
    } finally {
      setSaving(false)
    }
  }

  async function send(e) {
    e.preventDefault()
    setBusy(true)
    setNotice('')
    setActionError('')
    try {
      await enquiryService.createEnquiry(id, message)
      setNotice('Enquiry successfully submitted to the owner.')
      setMessage('')
    } catch (err) {
      setActionError(err.response?.data?.detail || err.message)
    } finally {
      setBusy(false)
    }
  }

  if (loading) return (
    <LoaderCircle className="animate-spin mx-auto my-24 text-blue-600" size={40}/>
  )

  if (error || !property) return (
    <div className="p-12 text-center">
      <h1 className="text-2xl font-bold">Property unavailable</h1>
      <p className="text-slate-500 mt-3">{String(error)}</p>
      <Link to="/properties" className="text-blue-600 block mt-5">Back to properties</Link>
    </div>
  )

  const own = userId === property.owner_id
  const format = value => String(value ?? 'Unknown').replaceAll('_', ' ')

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="max-w-7xl mx-auto px-6 py-8">
        <Link to="/properties" className="flex gap-2 items-center text-slate-600 mb-6">
          <ArrowLeft size={18}/> Back to properties
        </Link>

        <div className="grid lg:grid-cols-3 gap-7">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white border rounded-2xl overflow-hidden">
              {images.length ? (
                <img src={images[active]?.url} alt={property.title} className="w-full h-96 object-cover"/>
              ) : (
                <div className="h-80 bg-slate-100 flex items-center justify-center">
                  <Building2 size={80} className="text-slate-300"/>
                </div>
              )}
              <div className="flex gap-3 p-4 overflow-auto">
                {images.map((image,i) => (
                  <button key={image.id || i} onClick={() => setActive(i)}>
                    <img src={image.url} alt={`Photo ${i+1}`} className="w-24 h-20 object-cover rounded-lg"/>
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-white border rounded-2xl p-7">
              <div className="flex justify-between gap-4">
                <h1 className="text-3xl font-bold">{property.title}</h1>
                <button onClick={save} disabled={saving} aria-label={saved ? 'Remove saved property' : 'Save property'}>
                  <Heart className={saved ? 'fill-red-500 text-red-500' : 'text-slate-500'}/>
                </button>
              </div>

              <p className="flex items-center gap-2 text-slate-500 mt-3">
                <MapPin size={18}/>{property.locality}, {property.city}
              </p>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-7">
                {[
                  ['Bedrooms', property.bedrooms],
                  ['Bathrooms', property.bathrooms],
                  ['Area', `${property.area} ${property.area_unit}`],
                  ['Parking', property.parking]
                ].map(([label,value]) => (
                  <div key={label} className="bg-slate-50 rounded-xl p-4">
                    <p className="text-sm text-slate-500">{label}</p>
                    <p className="font-semibold capitalize mt-2">{format(value)}</p>
                  </div>
                ))}
              </div>

              <h2 className="text-xl font-bold mt-8">About this property</h2>
              <p className="text-slate-600 whitespace-pre-wrap mt-3">
                {property.description || 'No description provided.'}
              </p>

              <h2 className="text-xl font-bold mt-8">Amenities</h2>
              <div className="flex flex-wrap gap-2 mt-4">
                {(property.amenities || []).map(a => (
                  <span key={a} className="bg-blue-50 text-blue-700 px-3 py-2 rounded-lg text-sm">{a}</span>
                ))}
                {!property.amenities?.length && <p className="text-slate-500">Not specified</p>}
              </div>
            </div>
          </div>

          <aside className="space-y-5">
            <div className="bg-white border rounded-2xl p-6">
              <p className="text-slate-500 text-sm">
                {property.listing_type === 'rent' ? 'Monthly rent' : 'Asking price'}
              </p>
              <h2 className="text-3xl font-bold text-blue-600 mt-2">
                ₹{Number(property.price).toLocaleString('en-IN')}
              </h2>

              <div className="bg-slate-50 p-4 rounded-xl mt-5">
                <p className="font-semibold">Reported availability</p>
                <p className="capitalize mt-2">{format(property.availability)}</p>
                <p className="text-xs text-slate-500 mt-2">
                  Last confirmed: {property.availability_confirmed_at
                    ? new Date(property.availability_confirmed_at).toLocaleDateString()
                    : 'Not confirmed'}
                </p>
              </div>

              <p className="text-sm text-slate-500 mt-4">
                {property.negotiable ? 'Negotiation enabled' : 'Negotiation not enabled'}
              </p>

              {notice && <p className="bg-green-50 text-green-700 p-3 rounded-xl mt-4">{notice}</p>}
              {actionError && <p className="bg-red-50 text-red-700 p-3 rounded-xl mt-4">{String(actionError)}</p>}

              {own ? (
                <Link to="/owner" className="block text-center bg-blue-600 text-white rounded-xl p-3 mt-5">
                  Manage Property
                </Link>
              ) : (
                <form onSubmit={send} className="mt-6">
                  <h3 className="font-bold mb-3">Contact property owner</h3>
                  <textarea
                    value={message}
                    onChange={e => setMessage(e.target.value)}
                    required minLength={5} maxLength={3000}
                    rows={5}
                    placeholder="Ask about availability, parking or pricing..."
                    className="w-full border border-slate-200 rounded-xl p-3"
                  />
                  <button disabled={busy} className="w-full flex justify-center items-center gap-2 bg-blue-600 text-white rounded-xl p-3 mt-4">
                    <Send size={17}/>{busy ? 'Sending...' : 'Send Enquiry'}
                  </button>
                </form>
              )}
            </div>

            <div className="bg-blue-50 rounded-2xl p-5">
              <ShieldCheck className="text-blue-600"/>
              <h3 className="font-bold mt-3">AI-assisted communication</h3>
              <p className="text-sm text-slate-600 mt-2">
                Missing information requires verification.
                AI-generated owner replies require human approval.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </main>
  )
}
