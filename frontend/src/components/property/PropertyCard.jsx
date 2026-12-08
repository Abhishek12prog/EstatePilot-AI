import {
  MapPin,
  BedDouble,
  Maximize,
  Heart,
  ArrowUpRight,
  ImageOff
} from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'

export default function PropertyCard({ property }) {
  const [saved, setSaved] = useState(() => {
    const ids = JSON.parse(localStorage.getItem('savedProperties') || '[]')
    return ids.includes(property.id)
  })

  function toggleSaved() {
    const ids = JSON.parse(localStorage.getItem('savedProperties') || '[]')

    const updated = saved
      ? ids.filter(id => id !== property.id)
      : [...ids, property.id]

    localStorage.setItem('savedProperties', JSON.stringify(updated))
    setSaved(!saved)
  }

  return (
    <article className="bg-white rounded-2xl overflow-hidden border border-slate-200 hover:shadow-xl transition-all duration-300">

      <div className="relative h-56 bg-slate-100">

        {property.image ? (
          <img
            src={property.image}
            alt={`Illustrative image of ${property.title}`}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="h-full flex items-center justify-center text-slate-400">
            <ImageOff size={40} />
          </div>
        )}

        <span className="absolute top-4 left-4 bg-white px-3 py-1.5 rounded-lg text-xs font-semibold">
          {property.purpose === 'rent' ? 'For Rent' : 'For Sale'}
        </span>

        <button
          onClick={toggleSaved}
          aria-label={saved ? 'Remove saved property' : 'Save property'}
          className="absolute top-4 right-4 bg-white p-2.5 rounded-full shadow-sm"
        >
          <Heart
            size={19}
            className={saved ? 'fill-red-500 text-red-500' : 'text-slate-600'}
          />
        </button>
      </div>

      <div className="p-5">

        <div className="flex items-center justify-between gap-2">
          <span className="text-xs text-blue-600 font-semibold">
            {property.type}
          </span>

          <span className={`text-xs font-medium ${
            property.availability === 'Confirmed'
              ? 'text-emerald-700'
              : 'text-amber-700'
          }`}>
            {property.availability === 'Confirmed'
              ? 'Demo: Confirmed'
              : 'Confirmation needed'}
          </span>
        </div>

        <h3 className="text-xl font-bold text-slate-900 mt-3">
          {property.priceLabel}
        </h3>

        <h4 className="font-semibold mt-2">
          {property.title}
        </h4>

        <div className="flex items-center gap-2 text-slate-500 text-sm mt-2">
          <MapPin size={15} />
          {property.location}
        </div>

        <div className="flex flex-wrap gap-5 mt-5 text-sm text-slate-600">

          {property.bedrooms && (
            <span className="flex items-center gap-2">
              <BedDouble size={17} />
              {property.bedrooms} BHK
            </span>
          )}

          <span className="flex items-center gap-2">
            <Maximize size={16} />
            {property.area}
          </span>
        </div>

        <div className="border-t border-slate-100 mt-5 pt-4 flex items-center justify-between">

          <span className={`text-xs font-medium ${
            property.negotiable
              ? 'text-emerald-700'
              : 'text-slate-500'
          }`}>
            {property.negotiable
              ? 'Open for negotiation'
              : 'Fixed price'}
          </span>

          <Link
            to={`/property/${property.id}`}
            className="flex items-center gap-1 text-blue-600 text-sm font-semibold"
          >
            View Details
            <ArrowUpRight size={16} />
          </Link>

        </div>
      </div>
    </article>
  )
}