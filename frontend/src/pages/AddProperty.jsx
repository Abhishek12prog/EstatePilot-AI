import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'

import {
  Building2,
  ArrowLeft,
  MapPin,
  IndianRupee,
  ImagePlus,
  X,
  ShieldCheck,
  Handshake,
  CheckCircle2,
  LoaderCircle,
  AlertCircle,
  Save,
  UploadCloud,
  House
} from 'lucide-react'

import api from '../services/api'
import propertyService from '../services/propertyService'


const initialForm = {
  title: '',
  description: '',
  property_type: 'apartment',
  listing_type: 'rent',
  price: '',
  city: '',
  locality: '',
  address: '',
  area: '',
  area_unit: 'sqft',
  bedrooms: '',
  bathrooms: '',
  furnishing: '',
  parking: 'unknown',
  maintenance: '',
  security_deposit: '',
  amenities: [],
  negotiable: false,
  availability: 'unknown',
  available_from: ''
}


const amenityOptions = [
  'Lift',
  'Security',
  'CCTV',
  'Gym',
  'Swimming Pool',
  'Power Backup',
  'Garden',
  'Clubhouse',
  'Water Supply',
  'Gated Community',
  'Balcony',
  'Internet',
  'Children Play Area',
  'EV Charging'
]


const inputClass =
  'w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100'


function Section({ icon: Icon, title, description, children }) {

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 md:p-7 shadow-sm">

      <div className="flex items-start gap-3 mb-6">

        <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
          <Icon size={22} />
        </div>

        <div>
          <h2 className="text-lg font-semibold text-slate-900">
            {title}
          </h2>

          <p className="text-sm text-slate-500 mt-1">
            {description}
          </p>
        </div>

      </div>

      {children}

    </section>
  )
}


function Field({ label, children }) {

  return (
    <label className="block">

      <span className="block text-sm font-medium text-slate-700 mb-2">
        {label}
      </span>

      {children}

    </label>
  )
}


export default function AddProperty() {

  const navigate = useNavigate()

  const [form, setForm] = useState(initialForm)
  const [images, setImages] = useState([])
  const [checking, setChecking] = useState(true)
  const [authorized, setAuthorized] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [progress, setProgress] = useState('')
  const [createdId, setCreatedId] = useState(null)
  const [uploadedCount, setUploadedCount] = useState(0)


  useEffect(() => {

    async function checkOwner() {

      try {

        const response = await api.get('/auth/me')

        if (!response.data.profile?.id) {

          setError(
            'Only registered property owners can add properties.'
          )

          return
        }

        setAuthorized(true)

      } catch {

        setError(
          'Please log in using your owner account.'
        )

      } finally {

        setChecking(false)
      }
    }

    checkOwner()

  }, [])


  function updateField(name, value) {

    setForm(previous => ({
      ...previous,
      [name]: value
    }))
  }


  function toggleAmenity(amenity) {

    setForm(previous => ({
      ...previous,

      amenities: previous.amenities.includes(amenity)

        ? previous.amenities.filter(
            item => item !== amenity
          )

        : [...previous.amenities, amenity]
    }))
  }


  function handleImages(event) {

    setError('')

    const selected = Array.from(event.target.files)

    const allowedTypes = [
      'image/jpeg',
      'image/png',
      'image/webp'
    ]

    if (images.length + selected.length > 8) {

      setError('Maximum 8 property images are allowed.')
      return
    }

    for (const file of selected) {

      if (!allowedTypes.includes(file.type)) {

        setError('Only JPG, PNG and WebP images are allowed.')
        return
      }

      if (file.size > 10 * 1024 * 1024) {

        setError('Each image must be smaller than 10 MB.')
        return
      }
    }

    setImages(previous => [...previous, ...selected])

    event.target.value = ''
  }


  function removeImage(index) {

    setImages(previous =>
      previous.filter((_, i) => i !== index)
    )
  }


  function numberOrNull(value) {

    return value === '' ? null : Number(value)
  }


  function validateForm() {

    if (form.title.trim().length < 3) {

      return 'Enter a valid property title.'
    }

    if (form.city.trim().length < 2) {

      return 'Enter the city.'
    }

    if (form.locality.trim().length < 2) {

      return 'Enter the locality.'
    }

    if (!form.price || Number(form.price) <= 0) {

      return 'Enter a valid property price.'
    }

    return null
  }


  async function submitProperty(status) {

    if (loading || !authorized || success) return

    setError('')

    const validationError = validateForm()

    if (validationError) {

      setError(validationError)
      return
    }

    setLoading(true)

    let propertyId = createdId

    try {

      const payload = {

        ...form,

        title: form.title.trim(),

        description: form.description.trim() || null,

        city: form.city.trim(),

        locality: form.locality.trim(),

        address: form.address.trim() || null,

        price: Number(form.price),

        area: numberOrNull(form.area),

        bedrooms:
          form.property_type === 'plot'
            ? null
            : numberOrNull(form.bedrooms),

        bathrooms:
          form.property_type === 'plot'
            ? null
            : numberOrNull(form.bathrooms),

        furnishing: form.furnishing || null,

        maintenance: numberOrNull(form.maintenance),

        security_deposit:
          numberOrNull(form.security_deposit),

        available_from: form.available_from || null,

        parking:
          form.property_type === 'plot'
            ? 'not_applicable'
            : form.parking,

        status: 'draft'
      }


      if (!propertyId) {

        setProgress('Saving property information...')

        const property =
          await propertyService.createProperty(payload)

        propertyId = property.id

        setCreatedId(propertyId)
      }


      for (let i = uploadedCount; i < images.length; i++) {

        setProgress(
          `Uploading image ${i + 1} of ${images.length}...`
        )

        await propertyService.uploadPropertyImage(
          propertyId,
          images[i],
          i === 0
        )

        setUploadedCount(i + 1)
      }


      if (status === 'published') {

        setProgress('Publishing property...')

        await propertyService.updateProperty(
          propertyId,
          { status: 'published' }
        )
      }


      setSuccess(
        status === 'published'

          ? 'Your property has been published successfully!'

          : 'Your property has been saved as a draft.'
      )

      setProgress('')

    } catch (err) {

      const detail = err.response?.data?.detail

      setError(
        typeof detail === 'string'

          ? detail

          : Array.isArray(detail)

          ? detail.map(item => item.msg).join(', ')

          : err.message || 'Unable to save property.'
      )

      setProgress('')

    } finally {

      setLoading(false)
    }
  }


  if (checking) {

    return (
      <div className="min-h-screen flex items-center justify-center">

        <LoaderCircle
          className="animate-spin text-blue-600"
          size={40}
        />

      </div>
    )
  }


  if (!authorized) {

    return (
      <div className="min-h-screen flex items-center justify-center p-6">

        <div className="bg-white rounded-2xl border border-slate-200 p-8 max-w-md text-center">

          <ShieldCheck
            size={48}
            className="mx-auto text-blue-600 mb-4"
          />

          <h2 className="text-xl font-bold mb-3">
            Owner access required
          </h2>

          <p className="text-slate-500 mb-6">
            {error}
          </p>

          <button
            onClick={() => navigate('/login')}
            className="btn-primary px-6 py-3 rounded-xl"
          >
            Go to Login
          </button>

        </div>

      </div>
    )
  }


  if (success) {

    return (
      <div className="min-h-screen flex items-center justify-center p-6">

        <div className="bg-white border border-slate-200 rounded-2xl p-10 max-w-lg text-center shadow-sm">

          <CheckCircle2
            size={64}
            className="text-emerald-600 mx-auto mb-5"
          />

          <h1 className="text-2xl font-bold text-slate-900">
            Property saved
          </h1>

          <p className="text-slate-500 mt-3 mb-7">
            {success}
          </p>

          <button
            onClick={() => navigate('/owner')}
            className="btn-primary px-6 py-3 rounded-xl"
          >
            Return to Owner Dashboard
          </button>

        </div>

      </div>
    )
  }


  return (

    <main className="min-h-screen bg-slate-50 pb-16">

      {/* Header */}

      <header className="bg-slate-900 text-white">

        <div className="max-w-6xl mx-auto px-6 py-10">

          <button
            onClick={() => navigate('/owner')}
            className="flex items-center gap-2 text-slate-300 mb-6"
          >
            <ArrowLeft size={18} />
            Back to Owner Dashboard
          </button>

          <div className="flex items-center gap-3 mb-3">

            <Building2 className="text-blue-400" />

            <span className="text-blue-300 text-sm font-medium">
              ESTATEPILOT AI
            </span>

          </div>

          <h1 className="text-3xl md:text-4xl font-bold text-white">
            Add a New Property
          </h1>

          <p className="text-slate-300 mt-3 max-w-2xl">
            Create your property listing and help our AI broker
            connect you with suitable buyers and tenants.
          </p>

        </div>

      </header>


      <div className="max-w-6xl mx-auto px-4 md:px-6 py-8">

        <form
          onSubmit={event => event.preventDefault()}
          className="space-y-6"
        >

          <fieldset
            disabled={loading || Boolean(createdId)}
            className="space-y-6 min-w-0"
          >

          {/* Basic information */}

          <Section
            icon={House}
            title="Basic Information"
            description="Tell buyers about your property."
          >

            <div className="grid md:grid-cols-2 gap-5">

              <div className="md:col-span-2">

                <Field label="Property title *">

                  <input
                    className={inputClass}
                    placeholder="Premium 2BHK Apartment"
                    value={form.title}
                    onChange={e =>
                      updateField('title', e.target.value)
                    }
                  />

                </Field>

              </div>


              <Field label="Property type">

                <select
                  className={inputClass}
                  value={form.property_type}
                  onChange={e =>
                    updateField('property_type', e.target.value)
                  }
                >

                  <option value="apartment">Apartment</option>
                  <option value="villa">Villa</option>
                  <option value="plot">Open Plot / Land</option>
                  <option value="independent_house">
                    Independent House
                  </option>
                  <option value="commercial">
                    Commercial Property
                  </option>

                </select>

              </Field>


              <Field label="Listing type">

                <select
                  className={inputClass}
                  value={form.listing_type}
                  onChange={e =>
                    updateField('listing_type', e.target.value)
                  }
                >

                  <option value="rent">For Rent</option>
                  <option value="buy">For Sale</option>

                </select>

              </Field>


              <div className="md:col-span-2">

                <Field label="Property description">

                  <textarea
                    rows={5}
                    className={inputClass}
                    placeholder="Describe your property, nearby facilities and important features..."
                    value={form.description}
                    onChange={e =>
                      updateField('description', e.target.value)
                    }
                  />

                </Field>

              </div>

            </div>

          </Section>


          {/* Location */}

          <Section
            icon={MapPin}
            title="Property Location"
            description="Help buyers discover properties in their preferred areas."
          >

            <div className="grid md:grid-cols-2 gap-5">

              <Field label="City *">

                <input
                  className={inputClass}
                  placeholder="Hyderabad"
                  value={form.city}
                  onChange={e =>
                    updateField('city', e.target.value)
                  }
                />

              </Field>


              <Field label="Locality *">

                <input
                  className={inputClass}
                  placeholder="Gachibowli"
                  value={form.locality}
                  onChange={e =>
                    updateField('locality', e.target.value)
                  }
                />

              </Field>


              <div className="md:col-span-2">

                <Field label="Public location description">

                  <input
                    className={inputClass}
                    placeholder="Nearby landmark or general area"
                    value={form.address}
                    onChange={e =>
                      updateField('address', e.target.value)
                    }
                  />

                </Field>

                <p className="text-xs text-slate-500 mt-2">
                  This information may be visible to buyers.
                  Do not enter private contact details or
                  confidential addresses.
                </p>

              </div>

            </div>

          </Section>


          {/* Pricing */}

          <Section
            icon={IndianRupee}
            title="Pricing Details"
            description="Set the advertised price and additional charges."
          >

            <div className="grid md:grid-cols-3 gap-5">

              <Field
                label={
                  form.listing_type === 'rent'
                    ? 'Monthly rent (₹) *'
                    : 'Selling price (₹) *'
                }
              >

                <input
                  type="number"
                  min="1"
                  className={inputClass}
                  placeholder="25000"
                  value={form.price}
                  onChange={e =>
                    updateField('price', e.target.value)
                  }
                />

              </Field>


              <Field label="Monthly maintenance (₹)">

                <input
                  type="number"
                  min="0"
                  className={inputClass}
                  value={form.maintenance}
                  onChange={e =>
                    updateField('maintenance', e.target.value)
                  }
                />

              </Field>


              {form.listing_type === 'rent' && (

                <Field label="Security deposit (₹)">

                  <input
                    type="number"
                    min="0"
                    className={inputClass}
                    value={form.security_deposit}
                    onChange={e =>
                      updateField(
                        'security_deposit',
                        e.target.value
                      )
                    }
                  />

                </Field>

              )}

            </div>

          </Section>


          {/* Property specifications */}

          <Section
            icon={Building2}
            title="Property Specifications"
            description="Accurate specifications improve property matching."
          >

            <div className="grid md:grid-cols-3 gap-5">

              <Field label="Property area">

                <input
                  type="number"
                  min="1"
                  className={inputClass}
                  placeholder="1250"
                  value={form.area}
                  onChange={e =>
                    updateField('area', e.target.value)
                  }
                />

              </Field>


              <Field label="Area unit">

                <select
                  className={inputClass}
                  value={form.area_unit}
                  onChange={e =>
                    updateField('area_unit', e.target.value)
                  }
                >

                  <option value="sqft">Square Feet</option>
                  <option value="sqyd">Square Yards</option>
                  <option value="acre">Acres</option>

                </select>

              </Field>


              {form.property_type !== 'plot' && (

                <>

                  <Field label="Bedrooms">

                    <input
                      type="number"
                      min="0"
                      className={inputClass}
                      value={form.bedrooms}
                      onChange={e =>
                        updateField('bedrooms', e.target.value)
                      }
                    />

                  </Field>


                  <Field label="Bathrooms">

                    <input
                      type="number"
                      min="0"
                      className={inputClass}
                      value={form.bathrooms}
                      onChange={e =>
                        updateField('bathrooms', e.target.value)
                      }
                    />

                  </Field>


                  <Field label="Furnishing">

                    <select
                      className={inputClass}
                      value={form.furnishing}
                      onChange={e =>
                        updateField('furnishing', e.target.value)
                      }
                    >

                      <option value="">Not specified</option>
                      <option value="furnished">Furnished</option>
                      <option value="semi_furnished">
                        Semi Furnished
                      </option>
                      <option value="unfurnished">
                        Unfurnished
                      </option>

                    </select>

                  </Field>


                  <Field label="Parking">

                    <select
                      className={inputClass}
                      value={form.parking}
                      onChange={e =>
                        updateField('parking', e.target.value)
                      }
                    >

                      <option value="unknown">Not confirmed</option>
                      <option value="included">Included</option>
                      <option value="not_included">Not included</option>
                      <option value="not_applicable">
                        Not applicable
                      </option>

                    </select>

                  </Field>

                </>

              )}

            </div>

          </Section>


          {/* Images */}

          <Section
            icon={ImagePlus}
            title="Property Photos"
            description="Upload up to 8 images. Maximum 10 MB per image."
          >

            <label className="flex flex-col items-center justify-center border-2 border-dashed border-slate-300 rounded-2xl p-10 cursor-pointer hover:bg-blue-50">

              <UploadCloud
                size={40}
                className="text-blue-600 mb-3"
              />

              <span className="font-semibold text-slate-800">
                Click to upload property images
              </span>

              <span className="text-sm text-slate-500 mt-2">
                JPG, PNG or WebP
              </span>

              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                className="hidden"
                onChange={handleImages}
              />

            </label>


            <div className="mt-4 space-y-2">

              {images.map((file, index) => (

                <div
                  key={`${file.name}-${index}`}
                  className="flex items-center justify-between bg-slate-50 border border-slate-200 rounded-xl p-3"
                >

                  <div className="flex items-center gap-3 min-w-0">

                    <ImagePlus
                      size={20}
                      className="text-blue-600 shrink-0"
                    />

                    <div className="min-w-0">

                      <p className="text-sm truncate">
                        {file.name}
                      </p>

                      <p className="text-xs text-slate-500">

                        {(file.size / 1024 / 1024).toFixed(2)} MB

                        {index === 0 && ' · Cover image'}

                      </p>

                    </div>

                  </div>

                  <button
                    type="button"
                    onClick={() => removeImage(index)}
                    className="p-2 text-red-600"
                  >

                    <X size={18} />

                  </button>

                </div>

              ))}

            </div>

          </Section>


          {/* Amenities */}

          <Section
            icon={CheckCircle2}
            title="Amenities"
            description="Select the facilities actually available."
          >

            <div className="flex flex-wrap gap-3">

              {amenityOptions.map(amenity => (

                <button
                  type="button"
                  key={amenity}
                  onClick={() => toggleAmenity(amenity)}
                  className={`px-4 py-2 rounded-xl border text-sm ${
                    form.amenities.includes(amenity)

                      ? 'bg-blue-600 text-white border-blue-600'

                      : 'bg-white text-slate-700 border-slate-200'
                  }`}
                >

                  {amenity}

                </button>

              ))}

            </div>

          </Section>


          {/* Availability */}

          <Section
            icon={ShieldCheck}
            title="Availability"
            description="Provide the current availability information."
          >

            <div className="grid md:grid-cols-2 gap-5">

              <Field label="Availability status">

                <select
                  className={inputClass}
                  value={form.availability}
                  onChange={e =>
                    updateField('availability', e.target.value)
                  }
                >

                  <option value="unknown">Not confirmed</option>
                  <option value="available">Available</option>
                  <option value="unavailable">Unavailable</option>

                </select>

              </Field>


              <Field label="Available from">

                <input
                  type="date"
                  className={inputClass}
                  value={form.available_from}
                  onChange={e =>
                    updateField('available_from', e.target.value)
                  }
                />

              </Field>

            </div>

            <div className="mt-5 rounded-xl bg-amber-50 border border-amber-200 p-4 text-sm text-amber-800">

              Availability is owner-reported and requires
              confirmation before the AI can present it as
              recently verified.

            </div>

          </Section>


          {/* Negotiation */}

          <Section
            icon={Handshake}
            title="AI Negotiation Preferences"
            description="You remain in control of every offer."
          >

            <div className="flex items-center justify-between gap-5">

              <div>

                <h3 className="font-semibold text-slate-900">
                  Allow price negotiation
                </h3>

                <p className="text-sm text-slate-500 mt-1">
                  Permit buyers to submit offers when the
                  negotiation feature is enabled.
                  The AI cannot accept an offer on your behalf.
                </p>

              </div>


              <button
                type="button"
                role="switch"
                aria-checked={form.negotiable}
                aria-label="Allow price negotiation"
                onClick={() =>
                  updateField('negotiable', !form.negotiable)
                }
                className={`relative w-14 h-8 rounded-full shrink-0 ${
                  form.negotiable
                    ? 'bg-blue-600'
                    : 'bg-slate-300'
                }`}
              >

                <span
                  className={`absolute top-1 left-1 w-6 h-6 rounded-full bg-white shadow transition-transform ${
                    form.negotiable
                      ? 'translate-x-6'
                      : 'translate-x-0'
                  }`}
                />

              </button>

            </div>

          </Section>

          </fieldset>


          {/* Errors and progress */}

          {error && (

            <div className="flex gap-3 bg-red-50 border border-red-200 rounded-xl p-4 text-red-700">

              <AlertCircle size={20} className="shrink-0" />

              <div>

                <p>{error}</p>

                {createdId && (

                  <p className="mt-2 text-sm">
                    Your property is saved as a draft.
                    Retry to continue the remaining uploads
                    or publishing.
                  </p>

                )}

              </div>

            </div>

          )}


          {loading && (

            <div className="flex items-center gap-3 bg-blue-50 rounded-xl p-4 text-blue-700">

              <LoaderCircle
                size={20}
                className="animate-spin"
              />

              {progress}

            </div>

          )}


          {/* Submit buttons */}

          <div className="flex flex-col sm:flex-row justify-end gap-3 bg-white rounded-2xl border border-slate-200 p-5">

            <button
              type="button"
              disabled={loading}
              onClick={() => submitProperty('draft')}
              className="btn-light flex justify-center items-center gap-2 px-6 py-3 rounded-xl"
            >

              <Save size={18} />

              Save as Draft

            </button>


            <button
              type="button"
              disabled={loading}
              onClick={() => submitProperty('published')}
              className="btn-primary flex justify-center items-center gap-2 px-6 py-3 rounded-xl"
            >

              {loading
                ? <LoaderCircle size={18} className="animate-spin" />
                : <CheckCircle2 size={18} />
              }

              Publish Property

            </button>

          </div>

        </form>

      </div>

    </main>
  )
}