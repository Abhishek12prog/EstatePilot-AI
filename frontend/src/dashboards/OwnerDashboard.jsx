import LiveEnquiries from "../components/copilot/LiveEnquiries";
import WorkspaceSwitcher from '../components/common/WorkspaceSwitcher'
import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'

import {
  Building2,
  LayoutDashboard,
  House,
  Plus,
  MessageSquare,
  Bot,
  ShieldCheck,
  Handshake,
  History,
  Settings,
  LogOut,
  Menu,
  X,
  Bell,
  UserRound,
  ArrowRight,
  Sparkles,
  MapPin,
  IndianRupee,
  LoaderCircle,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Eye,
  Pencil,
  Trash2,
  Clock3,
  Send,
  Database
} from 'lucide-react'

import { supabase } from '../services/supabaseClient'
import propertyService from '../services/propertyService'
import api from '../services/api'


const navigation = [
  { name: 'Overview', icon: LayoutDashboard },
  { name: 'My Properties', icon: House },
  { name: 'Enquiries', icon: MessageSquare },
  { name: 'AI Copilot', icon: Bot },
  { name: 'Verification', icon: ShieldCheck },
  { name: 'Negotiations', icon: Handshake },
  { name: 'Activity History', icon: History },
  { name: 'Settings', icon: Settings }
]


const initialLeads = [
  {
    id: 1,
    name: 'Rahul Sharma',
    property: '2BHK Apartment, Bandra',
    message:
      'Looking for a 2BHK in Bandra under ₹50,000 a month. Ready to move. Is parking included?',
    price: '₹48,000/month',
    availability: 'Stale',
    parking: 'Unknown',
    negotiable: false,
    status: 'New'
  },
  {
    id: 2,
    name: 'Priya Reddy',
    property: '2BHK Apartment, Gachibowli',
    message:
      'Looking for a 2BHK under ₹30,000 with parking in Gachibowli.',
    price: '₹23,000/month',
    availability: 'Confirmed',
    parking: 'Included',
    negotiable: true,
    status: 'New'
  },
  {
    id: 3,
    name: 'Arjun Kumar',
    property: 'Premium Villa, Kokapet',
    message:
      'Is the villa available? Can we negotiate the price?',
    price: '₹1.8 Crore',
    availability: 'Pending',
    parking: 'Included',
    negotiable: false,
    status: 'New'
  }
]


const inputClass =
  'w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-slate-800 focus:border-blue-500 outline-none'


function formatPrice(price, listingType) {

  const value = Number(price)

  if (!Number.isFinite(value)) return 'Not specified'

  if (listingType === 'rent') {
    return `₹${value.toLocaleString('en-IN')}/month`
  }

  if (value >= 10000000) {
    return `₹${(value / 10000000).toFixed(2)} Cr`
  }

  if (value >= 100000) {
    return `₹${(value / 100000).toFixed(2)} Lakh`
  }

  return `₹${value.toLocaleString('en-IN')}`
}


function formatText(value) {

  if (!value) return 'Not specified'

  return String(value)
    .replaceAll('_', ' ')
    .replace(/\b\w/g, character =>
      character.toUpperCase()
    )
}


function getError(error) {

  const detail = error.response?.data?.detail

  if (typeof detail === 'string') return detail

  if (Array.isArray(detail)) {
    return detail.map(item => item.msg).join(', ')
  }

  return error.message || 'Something went wrong.'
}


function StatusBadge({ status }) {

  const value = String(status || 'unknown').toLowerCase()

  let style = 'bg-slate-100 text-slate-700'

  if (
    ['published', 'available', 'confirmed', 'approved']
      .includes(value)
  ) {
    style = 'bg-emerald-50 text-emerald-700'
  }

  if (
    ['pending', 'stale', 'draft', 'unknown', 'new']
      .includes(value)
  ) {
    style = 'bg-amber-50 text-amber-700'
  }

  if (
    ['closed', 'unavailable', 'failed', 'rejected']
      .includes(value)
  ) {
    style = 'bg-red-50 text-red-700'
  }

  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${style}`}
    >
      {formatText(status)}
    </span>
  )
}


function StatCard({ title, value, icon: Icon, color }) {

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">

      <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 ${color}`}>
        <Icon size={23} />
      </div>

      <p className="text-sm text-slate-500">
        {title}
      </p>

      <h3 className="text-3xl font-bold text-slate-900 mt-2">
        {value}
      </h3>

    </div>
  )
}


function EmptyState({ icon: Icon, title, description, children }) {

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">

      <div className="w-16 h-16 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto mb-5">
        <Icon size={30} />
      </div>

      <h3 className="text-xl font-semibold text-slate-900">
        {title}
      </h3>

      <p className="text-sm text-slate-500 mt-3 mb-6">
        {description}
      </p>

      {children}

    </div>
  )
}


function PropertyCard({
  property,
  onEdit,
  onStatusChange,
  onClose,
  busy
}) {

  return (
    <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-sm">

      <div className="relative h-48 bg-slate-100">

        {property.image ? (

          <img
            src={property.image}
            alt={property.title}
            className="w-full h-full object-cover"
          />

        ) : (

          <div className="h-full flex flex-col items-center justify-center text-slate-400">
            <Building2 size={45} />
            <p className="text-sm mt-3">No property image</p>
          </div>

        )}

        <div className="absolute top-3 left-3">
          <StatusBadge status={property.status} />
        </div>

        <div className="absolute top-3 right-3 bg-white text-slate-800 rounded-lg px-3 py-1 text-xs font-semibold">

          {property.listing_type === 'rent'
            ? 'For Rent'
            : 'For Sale'}

        </div>

      </div>


      <div className="p-5">

        <p className="text-sm text-blue-600 font-semibold">
          {formatText(property.property_type)}
        </p>

        <h3 className="text-xl font-bold text-slate-900 mt-2">
          {formatPrice(
            property.price,
            property.listing_type
          )}
        </h3>

        <h4 className="font-semibold text-slate-800 mt-2">
          {property.title}
        </h4>

        <div className="flex items-center gap-2 text-sm text-slate-500 mt-2">

          <MapPin size={15} />

          {property.locality}, {property.city}

        </div>

        <div className="grid grid-cols-2 gap-3 mt-5">

          <div className="rounded-xl bg-slate-50 p-3">

            <p className="text-xs text-slate-500">
              Property area
            </p>

            <p className="text-sm font-semibold mt-1">

              {property.area
                ? `${property.area} ${property.area_unit}`
                : 'Not specified'}

            </p>

          </div>

          <div className="rounded-xl bg-slate-50 p-3">

            <p className="text-xs text-slate-500">
              Availability
            </p>

            <p className="text-sm font-semibold mt-1">

              {formatText(property.availability)}

            </p>

          </div>

        </div>

        <div className="flex items-center justify-between mt-4 text-sm">

          <span className="text-slate-500">
            Negotiation
          </span>

          <span className={
            property.negotiable
              ? 'text-emerald-700 font-medium'
              : 'text-slate-600'
          }>

            {property.negotiable
              ? 'Enabled'
              : 'Disabled'}

          </span>

        </div>


        <div className="grid grid-cols-2 gap-2 border-t border-slate-100 mt-5 pt-4">

          <button
            disabled={busy || property.status === 'closed'}
            onClick={() => onEdit(property)}
            className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-medium hover:bg-slate-50"
          >
            <Pencil size={16} />
            Edit
          </button>


          {property.status === 'published' ? (

            <button
              disabled={busy}
              onClick={() =>
                onStatusChange(property.id, 'paused')
              }
              className="rounded-xl bg-amber-50 text-amber-700 px-3 py-2.5 text-sm font-medium"
            >
              Pause Listing
            </button>

          ) : property.status !== 'closed' ? (

            <button
              disabled={busy}
              onClick={() =>
                onStatusChange(property.id, 'published')
              }
              className="rounded-xl bg-blue-600 text-white px-3 py-2.5 text-sm font-medium"
            >
              Publish
            </button>

          ) : (

            <span className="text-center text-sm text-slate-500 py-2">
              Closed
            </span>

          )}

        </div>

        {property.status !== 'closed' && (

          <button
            disabled={busy}
            onClick={() => onClose(property.id)}
            className="flex items-center justify-center gap-2 w-full text-red-600 text-sm mt-3 py-2"
          >
            <Trash2 size={15} />
            Close Listing
          </button>

        )}

      </div>

    </div>
  )
}


export default function OwnerDashboard() {

  const navigate = useNavigate()

  const [activeTab, setActiveTab] = useState('Overview')
  const [mobileMenu, setMobileMenu] = useState(false)

  const [userName, setUserName] = useState('Owner')
  const [email, setEmail] = useState('')
  const [checking, setChecking] = useState(true)
  const [authorized, setAuthorized] = useState(false)

  const [properties, setProperties] = useState([])
  const [propertyLoading, setPropertyLoading] = useState(false)
  const [propertyError, setPropertyError] = useState('')
  const [propertyFilter, setPropertyFilter] = useState('all')
  const [propertySearch, setPropertySearch] = useState('')
  const [busy, setBusy] = useState(false)

  const [notice, setNotice] = useState('')
  const [editingProperty, setEditingProperty] = useState(null)

  // Simulated AI Copilot state

  const [leads, setLeads] = useState(initialLeads)
  const [selectedId, setSelectedId] = useState(1)

  const [draft, setDraft] = useState('')
  const [originalDraft, setOriginalDraft] = useState('')
  const [generating, setGenerating] = useState(false)
  const [failure, setFailure] = useState(false)
  const [reviewed, setReviewed] = useState(false)
  const [manualMode, setManualMode] = useState(false)
  const [showEvidence, setShowEvidence] = useState(true)

  const [verificationRequests, setVerificationRequests] =
    useState([])

  const [activity, setActivity] = useState([])
  const [sentReplies, setSentReplies] = useState({})

  const selectedLead =
    leads.find(lead => lead.id === selectedId)


  useEffect(() => {

    async function initialize() {

      try {

        const response = await api.get('/auth/me')

        const profile = response.data.profile

        if (!profile?.id) {

          setAuthorized(false)

          return
        }

        setUserName(profile.full_name || 'Owner')
        setEmail(response.data.email || '')
        setAuthorized(true)

        await loadProperties()

      } catch (error) {

        setAuthorized(false)
        setPropertyError(getError(error))

      } finally {

        setChecking(false)
      }
    }

    initialize()

  }, [])


  async function loadProperties() {

    setPropertyLoading(true)
    setPropertyError('')

    try {

      const response =
        await propertyService.getMyProperties()

      const records = Array.isArray(response)
        ? response
        : response.properties || response.data

      if (!Array.isArray(records)) {
        throw new Error('Unexpected property API response')
      }

      const results = await Promise.all(

        records.map(async property => {

          try {

            const images =
              await propertyService.getPropertyImages(
                property.id
              )

            return {
              ...property,
              image: images[0]?.url || null
            }

          } catch {

            return {
              ...property,
              image: null
            }
          }
        })
      )

      setProperties(results)

    } catch (error) {

      setPropertyError(getError(error))

    } finally {

      setPropertyLoading(false)
    }
  }


  function openTab(tab) {

    setActiveTab(tab)
    setMobileMenu(false)
    setNotice('')
  }


  function addActivity(action, description) {

    setActivity(previous => [

      {
        id: crypto.randomUUID(),
        action,
        description,
        time: new Date().toLocaleString()
      },

      ...previous
    ])
  }


  async function signOut() {

    const { error } = await supabase.auth.signOut()

    if (error) {

      setNotice(error.message)

      return
    }

    navigate('/login')
  }


  async function changePropertyStatus(id, status) {

    setBusy(true)
    setNotice('')
    setPropertyError('')

    try {

      await propertyService.updateProperty(
        id,
        { status }
      )

      setNotice(
        `Property ${status} successfully.`
      )

      addActivity(
        'Property updated',
        `Listing status changed to ${status}.`
      )

      await loadProperties()

    } catch (error) {

      setPropertyError(getError(error))

    } finally {

      setBusy(false)
    }
  }


  async function closeProperty(id) {

    const confirmed = window.confirm(
      'Close this property listing? It will no longer be available to buyers.'
    )

    if (!confirmed) return

    await changePropertyStatus(id, 'closed')
  }


  async function savePropertyEdit(event) {

    event.preventDefault()

    if (!editingProperty || busy) return

    if (
      !editingProperty.title.trim() ||
      Number(editingProperty.price) <= 0
    ) {

      setPropertyError('Enter a valid title and price.')

      return
    }

    setBusy(true)
    setPropertyError('')

    try {

      const payload = {
        title: editingProperty.title.trim(),
        description: editingProperty.description || null,
        price: Number(editingProperty.price),
        city: editingProperty.city,
        locality: editingProperty.locality,
        parking: editingProperty.parking,
        availability: editingProperty.availability,
        negotiable: editingProperty.negotiable
      }

      await propertyService.updateProperty(
        editingProperty.id,
        payload
      )

      addActivity(
        'Property edited',
        editingProperty.title
      )

      setEditingProperty(null)
      setNotice('Property updated successfully.')

      await loadProperties()

    } catch (error) {

      setPropertyError(getError(error))

    } finally {

      setBusy(false)
    }
  }


  function selectLead(id) {

    if (generating) return

    setSelectedId(id)
    setDraft(sentReplies[id] || '')
    setOriginalDraft('')
    setFailure(false)
    setReviewed(false)
    setManualMode(false)
    setNotice('')
  }


  async function generateDraft(simulateFailure = false) {

    if (
      !selectedLead ||
      generating ||
      sentReplies[selectedLead.id]
    ) return

    setGenerating(true)
    setFailure(false)
    setReviewed(false)
    setManualMode(false)
    setDraft('')
    setOriginalDraft('')
    setNotice('')

    const lead = selectedLead

    await new Promise(resolve =>
      setTimeout(resolve, 1800)
    )

    if (simulateFailure) {

      setFailure(true)
      setGenerating(false)

      addActivity(
        'Simulated AI failure',
        `Inventory lookup failed for ${lead.name}.`
      )

      return
    }

    let reply =
      `Hi ${lead.name.split(' ')[0]}, thank you for your interest in our property. `

    reply +=
      `The advertised price for ${lead.property} is ${lead.price}. `

    if (lead.availability === 'Confirmed') {

      reply +=
        'Our demo inventory records show that the property is available. '

    } else {

      reply +=
        'The current availability requires confirmation. '
    }

    if (lead.parking === 'Included') {

      reply += 'The inventory lists parking as included. '

    } else {

      reply +=
        'Parking details are not confirmed yet. '
    }

    if (lead.negotiable) {

      reply +=
        'You may submit an offer for the owner to review. '

    } else {

      reply +=
        'Price negotiation is not enabled for this listing. '
    }

    reply +=
      'Please let us know if you have any other requirements.'

    setDraft(reply)
    setOriginalDraft(reply)
    setGenerating(false)

    addActivity(
      'Simulated AI draft generated',
      `Draft created for ${lead.name}.`
    )
  }


  function startManualReply() {

    if (!selectedLead || sentReplies[selectedLead.id]) return

    setManualMode(true)
    setFailure(false)
    setReviewed(false)

    setDraft(
      `Hi ${selectedLead.name.split(' ')[0]}, thank you for your enquiry. I will confirm the property details and get back to you with accurate information.`
    )

    addActivity(
      'Manual takeover',
      `Owner took control of ${selectedLead.name}'s reply.`
    )
  }


  function requestVerification() {

    if (!selectedLead) return

    const fields = []

    if (selectedLead.availability !== 'Confirmed') {
      fields.push('Availability')
    }

    if (selectedLead.parking === 'Unknown') {
      fields.push('Parking')
    }

    if (!fields.length) {

      setNotice('No missing fields in this demo lead.')

      return
    }

    setVerificationRequests(previous => {

      const additions = fields
        .filter(field =>
          !previous.some(item =>
            item.leadId === selectedLead.id &&
            item.field === field
          )
        )
        .map(field => ({
          id: crypto.randomUUID(),
          leadId: selectedLead.id,
          property: selectedLead.property,
          field,
          status: 'Pending',
          time: new Date().toLocaleString()
        }))

      return [...previous, ...additions]
    })

    setNotice('Demo verification request created.')

    addActivity(
      'Verification requested',
      fields.join(', ')
    )
  }


  function approveReply() {

    if (
      !selectedLead ||
      !draft.trim() ||
      !reviewed ||
      generating ||
      sentReplies[selectedLead.id]
    ) return

    setSentReplies(previous => ({
      ...previous,
      [selectedLead.id]: draft
    }))

    setLeads(previous =>
      previous.map(lead =>
        lead.id === selectedLead.id
          ? { ...lead, status: 'Approved' }
          : lead
      )
    )

    setNotice(
      'Demo reply approved. No external message was sent.'
    )

    addActivity(
      'Demo reply approved',
      `Owner approved the reply for ${selectedLead.name}.`
    )
  }


  function resetDemo() {

    setLeads(initialLeads)
    setSelectedId(1)
    setDraft('')
    setOriginalDraft('')
    setFailure(false)
    setReviewed(false)
    setManualMode(false)
    setVerificationRequests([])
    setSentReplies({})
    setActivity([])
    setNotice('Demo workflow reset.')
  }


  const publishedCount = properties.filter(
    property => property.status === 'published'
  ).length

  const draftCount = properties.filter(
    property => property.status === 'draft'
  ).length

  const approvedCount = Object.keys(sentReplies).length

  const pendingCount = verificationRequests.filter(
    item => item.status === 'Pending'
  ).length

  const filteredProperties = properties.filter(property => {

    const matchesStatus =
      propertyFilter === 'all' ||
      property.status === propertyFilter

    const searchText =
      `${property.title} ${property.city} ${property.locality}`
        .toLowerCase()

    return (
      matchesStatus &&
      searchText.includes(propertySearch.toLowerCase())
    )
  })


  if (checking) {

    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">

        <div className="text-center">

          <LoaderCircle
            size={40}
            className="animate-spin text-blue-600 mx-auto"
          />

          <p className="text-slate-500 mt-4">
            Loading owner workspace...
          </p>

        </div>

      </div>
    )
  }


  if (!authorized) {

    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">

        <EmptyState
          icon={ShieldCheck}
          title="Owner access required"
          description={
            propertyError ||
            'Please log in using a registered property owner account.'
          }
        >

          <button
            onClick={() => navigate('/login')}
            className="bg-blue-600 text-white px-6 py-3 rounded-xl"
          >
            Go to Login
          </button>

        </EmptyState>

      </div>
    )
  }


  return (

    <div className="min-h-screen bg-slate-50 flex">

      {/* Mobile sidebar overlay */}

      {mobileMenu && (

        <div
          className="fixed inset-0 bg-black/40 z-40 lg:hidden"
          onClick={() => setMobileMenu(false)}
        />

      )}


      {/* Sidebar */}

      <aside className={`fixed left-0 top-0 bottom-0 w-64 bg-slate-950 text-white z-50 flex flex-col transition-transform ${
        mobileMenu
          ? 'translate-x-0'
          : '-translate-x-full'
      } lg:translate-x-0`}>

        <div className="flex items-center gap-3 px-5 py-7">

          <div className="bg-blue-600 rounded-xl p-3">

            <Building2 size={23} />

          </div>

          <div>

            <h2 className="font-bold text-white">
              EstatePilot AI
            </h2>

            <p className="text-xs text-slate-400">
              Seller Workspace
            </p>

          </div>

          <button
            onClick={() => setMobileMenu(false)}
            className="lg:hidden ml-auto"
          >
            <X size={20} />
          </button>

        </div>

         {/* Workspace Switcher */}

        <div className="px-3 pb-5">
          <WorkspaceSwitcher current="owner" />
        </div>


        <div className="px-4 mb-5">

          <Link
            to="/add-property"
            className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl py-3 font-semibold text-sm"
          >
            <Plus size={19} />
            Add New Property
          </Link>

        </div>


        <p className="text-xs text-slate-500 px-6 mb-3">
          WORKSPACE
        </p>


        <nav className="flex-1 px-4 space-y-2 overflow-y-auto">

          {navigation.map(item => {

            const Icon = item.icon

            return (

              <button
                key={item.name}
                onClick={() => openTab(item.name)}
                className={`flex items-center gap-3 w-full rounded-xl px-4 py-3 text-sm text-left ${
                  activeTab === item.name

                    ? 'bg-blue-600 text-white'

                    : 'text-slate-300 hover:bg-slate-800'
                }`}
              >

                <Icon size={19} />

                {item.name}

              </button>

            )
          })}

        </nav>


        <div className="p-4">

          <div className="rounded-xl bg-slate-900 border border-slate-800 p-4 mb-5">

            <Bot
              size={24}
              className="text-blue-400 mb-3"
            />

            <h3 className="text-sm font-semibold text-white">
              Your AI Digital Broker
            </h3>

            <p className="text-xs text-slate-400 leading-relaxed mt-2">
              Manage properties and buyer enquiries
              with intelligent assistance.
            </p>

            <p className="text-xs text-amber-300 mt-3">
              Copilot simulation mode
            </p>

          </div>


          <button
            onClick={signOut}
            className="flex items-center gap-3 text-slate-300 hover:text-white px-4 py-3 text-sm"
          >

            <LogOut size={19} />

            Sign out

          </button>

        </div>

      </aside>


      {/* Main workspace */}

      <main className="flex-1 min-w-0 lg:ml-64">

        <header className="bg-white border-b border-slate-200 px-5 md:px-8 py-5 flex items-center justify-between gap-3">

          <div className="flex items-center gap-3">

            <button
              onClick={() => setMobileMenu(true)}
              className="lg:hidden"
            >
              <Menu size={24} />
            </button>

            <div>

              <h1 className="text-xl md:text-2xl font-bold text-slate-900">
                {activeTab}
              </h1>

              <p className="text-xs md:text-sm text-slate-500 mt-1">
                Manage your real estate workspace.
              </p>

            </div>

          </div>


          <div className="flex items-center gap-3">

            <button
              onClick={() => openTab('Verification')}
              className="relative bg-white border border-slate-200 rounded-xl p-3"
              aria-label="Verification notifications"
            >

              <Bell size={19} />

              {pendingCount > 0 && (

                <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-red-500" />

              )}

            </button>

            <button
              onClick={() => openTab('Settings')}
              className="flex items-center gap-2 border border-slate-200 rounded-xl px-3 py-3"
            >

              <UserRound
                size={18}
                className="text-blue-600"
              />

              <span className="hidden sm:block text-sm font-medium">
                {userName.split(' ')[0]}
              </span>

            </button>

          </div>

        </header>


        <div className="p-4 md:p-8 max-w-[1600px] mx-auto space-y-6">


          {/* System messages */}

          {notice && (

            <div className="flex items-center justify-between gap-3 rounded-xl bg-emerald-50 border border-emerald-200 p-4 text-emerald-800 text-sm">

              <div className="flex items-center gap-2">

                <CheckCircle2 size={19} />

                {notice}

              </div>

              <button onClick={() => setNotice('')}>
                <X size={17} />
              </button>

            </div>

          )}


          {propertyError && (

            <div className="rounded-xl bg-red-50 border border-red-200 p-4 text-red-700 text-sm flex items-center justify-between gap-3">

              <div className="flex items-center gap-2">

                <AlertTriangle size={19} />

                {propertyError}

              </div>

              <button onClick={() => setPropertyError('')}>
                <X size={17} />
              </button>

            </div>

          )}


          {/* Overview */}

          {activeTab === 'Overview' && (

            <>

              <div className="rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-800">

                Property management uses the live database.
                Buyer enquiries and AI Copilot activities below
                are simulated.

              </div>


              <section className="rounded-2xl bg-slate-900 text-white p-7 md:p-10 relative overflow-hidden">

                <div className="relative z-10">

                  <div className="flex items-center gap-2 text-blue-300 text-sm mb-4">

                    <Sparkles size={19} />

                    YOUR AI REAL ESTATE WORKSPACE

                  </div>

                  <h2 className="text-3xl md:text-4xl font-bold text-white">

                    Welcome, {userName.split(' ')[0]}

                  </h2>

                  <p className="text-slate-300 mt-3 max-w-xl">

                    List your properties, manage enquiries
                    and connect with suitable buyers through
                    EstatePilot AI.

                  </p>


                  <div className="flex flex-wrap gap-3 mt-7">

                    <Link
                      to="/add-property"
                      className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-xl font-semibold"
                    >

                      <Plus size={19} />

                      Add New Property

                    </Link>


                    <button
                      onClick={() => openTab('AI Copilot')}
                      className="inline-flex items-center gap-2 bg-slate-800 border border-slate-700 text-white px-5 py-3 rounded-xl"
                    >

                      <Bot size={19} />

                      Open AI Copilot

                    </button>

                  </div>

                </div>

                <Building2
                  size={220}
                  className="absolute right-5 bottom-0 text-slate-800 opacity-60 hidden md:block"
                />

              </section>


              <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-5">

                <StatCard
                  title="Total Properties"
                  value={propertyLoading ? '...' : properties.length}
                  icon={Building2}
                  color="bg-blue-50 text-blue-600"
                />

                <StatCard
                  title="Published Listings"
                  value={propertyLoading ? '...' : publishedCount}
                  icon={CheckCircle2}
                  color="bg-emerald-50 text-emerald-600"
                />

                <StatCard
                  title="Draft Properties"
                  value={propertyLoading ? '...' : draftCount}
                  icon={House}
                  color="bg-purple-50 text-purple-600"
                />

                <StatCard
                  title="Demo Approved Replies"
                  value={approvedCount}
                  icon={MessageSquare}
                  color="bg-amber-50 text-amber-600"
                />

              </div>


              {/* Recent properties */}

              <section>

                <div className="flex items-center justify-between mb-5">

                  <h2 className="text-lg font-bold text-slate-900">
                    Your Recent Properties
                  </h2>

                  <button
                    onClick={() => openTab('My Properties')}
                    className="flex items-center gap-2 text-blue-600 text-sm font-medium"
                  >

                    View all

                    <ArrowRight size={16} />

                  </button>

                </div>


                {propertyLoading ? (

                  <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center">

                    <LoaderCircle
                      className="animate-spin mx-auto text-blue-600"
                      size={30}
                    />

                  </div>

                ) : propertyError ? (

                  <EmptyState
                    icon={AlertTriangle}
                    title="Unable to load properties"
                    description="Check the backend connection and retry."
                  >

                    <button
                      onClick={loadProperties}
                      className="bg-blue-600 text-white px-5 py-3 rounded-xl"
                    >
                      Retry
                    </button>

                  </EmptyState>

                ) : properties.length === 0 ? (

                  <EmptyState
                    icon={House}
                    title="Add your first property"
                    description="Your published and draft properties will appear here."
                  >

                    <Link
                      to="/add-property"
                      className="inline-flex items-center gap-2 bg-blue-600 text-white px-5 py-3 rounded-xl font-medium"
                    >

                      <Plus size={18} />

                      Add New Property

                    </Link>

                  </EmptyState>

                ) : (

                  <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-5">

                    {properties.slice(0, 3).map(property => (

                      <PropertyCard
                        key={property.id}
                        property={property}
                        onEdit={setEditingProperty}
                        onStatusChange={changePropertyStatus}
                        onClose={closeProperty}
                        busy={busy}
                      />

                    ))}

                  </div>

                )}

              </section>


              {/* Demo enquiries */}

              <section className="bg-white border border-slate-200 rounded-2xl p-5">

                <div className="flex items-center justify-between mb-5">

                  <div>

                    <h2 className="font-bold text-slate-900">
                      Recent Demo Enquiries
                    </h2>

                    <p className="text-xs text-slate-500 mt-1">
                      Fictional enquiries for testing the AI workflow.
                    </p>

                  </div>

                  <button
                    onClick={() => openTab('Enquiries')}
                    className="text-blue-600 text-sm"
                  >
                    View all
                  </button>

                </div>


                <div className="divide-y divide-slate-100">

                  {leads.map(lead => (

                    <div
                      key={lead.id}
                      className="flex flex-wrap items-center justify-between gap-4 py-4"
                    >

                      <div className="flex items-center gap-3">

                        <div className="w-11 h-11 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center font-bold">

                          {lead.name.charAt(0)}

                        </div>

                        <div>

                          <h3 className="text-sm font-semibold">
                            {lead.name}
                          </h3>

                          <p className="text-xs text-slate-500 mt-1">
                            {lead.property}
                          </p>

                        </div>

                      </div>

                      <StatusBadge status={lead.status} />

                      <button
                        onClick={() => {
                          selectLead(lead.id)
                          openTab('AI Copilot')
                        }}
                        className="text-blue-600 text-sm font-medium"
                      >
                        Review enquiry
                      </button>

                    </div>

                  ))}

                </div>

              </section>

            </>

          )}


          {/* My Properties */}

          {activeTab === 'My Properties' && (

            <>

              <div className="flex flex-wrap items-center justify-between gap-4">

                <div>

                  <h2 className="text-2xl font-bold text-slate-900">
                    My Properties
                  </h2>

                  <p className="text-sm text-slate-500 mt-2">
                    Manage your actual property listings.
                  </p>

                </div>

                <Link
                  to="/add-property"
                  className="inline-flex items-center gap-2 bg-blue-600 text-white px-5 py-3 rounded-xl font-medium"
                >

                  <Plus size={19} />

                  Add New Property

                </Link>

              </div>


              <div className="flex flex-col md:flex-row gap-3 bg-white rounded-2xl border border-slate-200 p-4">

                <input
                  value={propertySearch}
                  onChange={event =>
                    setPropertySearch(event.target.value)
                  }
                  placeholder="Search your properties..."
                  className={inputClass}
                />

                <select
                  value={propertyFilter}
                  onChange={event =>
                    setPropertyFilter(event.target.value)
                  }
                  className="rounded-xl border border-slate-200 px-4 py-3 bg-white"
                >

                  <option value="all">All Statuses</option>
                  <option value="published">Published</option>
                  <option value="draft">Draft</option>
                  <option value="paused">Paused</option>
                  <option value="closed">Closed</option>

                </select>

                <button
                  onClick={loadProperties}
                  disabled={propertyLoading}
                  className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-3"
                >

                  <RefreshCw
                    size={18}
                    className={
                      propertyLoading
                        ? 'animate-spin'
                        : ''
                    }
                  />

                  Refresh

                </button>

              </div>


              {propertyLoading ? (

                <div className="p-12 text-center">

                  <LoaderCircle
                    size={35}
                    className="animate-spin text-blue-600 mx-auto"
                  />

                </div>

              ) : propertyError ? (

                <EmptyState
                  icon={AlertTriangle}
                  title="Could not retrieve properties"
                  description="Retry the database request."
                >

                  <button
                    onClick={loadProperties}
                    className="bg-blue-600 text-white px-5 py-3 rounded-xl"
                  >
                    Retry
                  </button>

                </EmptyState>

              ) : filteredProperties.length === 0 ? (

                <EmptyState
                  icon={House}
                  title="No properties found"
                  description="Add a property or change your search filters."
                >

                  <Link
                    to="/add-property"
                    className="inline-flex items-center gap-2 bg-blue-600 text-white px-5 py-3 rounded-xl"
                  >

                    <Plus size={18} />

                    Add Property

                  </Link>

                </EmptyState>

              ) : (

                <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-5">

                  {filteredProperties.map(property => (

                    <PropertyCard
                      key={property.id}
                      property={property}
                      onEdit={setEditingProperty}
                      onStatusChange={changePropertyStatus}
                      onClose={closeProperty}
                      busy={busy}
                    />

                  ))}

                </div>

              )}

            </>

          )}


          {/* Enquiries */}

          
          {activeTab === 'Enquiries' && (
            <LiveEnquiries />
          )}

          {/* AI Copilot */}

          {activeTab === 'AI Copilot' && (

            <>

              <div className="rounded-2xl bg-slate-900 text-white p-6">

                <div className="flex items-center gap-3">

                  <Bot size={30} className="text-blue-400" />

                  <div>

                    <h2 className="text-xl font-bold text-white">
                      EstatePilot AI Copilot
                    </h2>

                    <p className="text-sm text-slate-300 mt-1">
                      Evidence-based drafts with owner approval.
                    </p>

                  </div>

                </div>

                <p className="text-xs text-amber-300 mt-4">
                  Simulation mode — no external messages are sent.
                </p>

              </div>


              <div className="grid xl:grid-cols-[280px_1fr] gap-5">

                {/* Lead inbox */}

                <section className="rounded-2xl bg-white border border-slate-200 p-4">

                  <h3 className="font-bold text-slate-900 mb-4">
                    Demo Lead Inbox
                  </h3>

                  <div className="space-y-3">

                    {leads.map(lead => (

                      <button
                        key={lead.id}
                        disabled={generating}
                        onClick={() => selectLead(lead.id)}
                        className={`w-full text-left rounded-xl border p-4 ${
                          selectedId === lead.id

                            ? 'border-blue-500 bg-blue-50'

                            : 'border-slate-200 bg-white'
                        }`}
                      >

                        <h4 className="font-semibold text-sm">
                          {lead.name}
                        </h4>

                        <p className="text-xs text-slate-500 mt-2 mb-3">
                          {lead.property}
                        </p>

                        <StatusBadge status={lead.status} />

                      </button>

                    ))}

                  </div>

                </section>


                {/* Draft workspace */}

                {selectedLead && (

                  <section className="rounded-2xl bg-white border border-slate-200 p-5 md:p-6 space-y-5">

                    <div>

                      <h3 className="text-lg font-bold text-slate-900">
                        Buyer Enquiry
                      </h3>

                      <p className="text-sm text-slate-500 mt-1">
                        {selectedLead.name}
                      </p>

                    </div>

                    <div className="rounded-xl bg-slate-100 p-4 text-sm leading-relaxed">

                      {selectedLead.message}

                    </div>


                    <div className="flex flex-wrap gap-3">

                      <button
                        disabled={
                          generating ||
                          Boolean(sentReplies[selectedId])
                        }
                        onClick={() => generateDraft(false)}
                        className="flex items-center gap-2 bg-blue-600 text-white rounded-xl px-4 py-3 text-sm"
                      >

                        <Sparkles size={18} />

                        Generate AI Draft

                      </button>

                      <button
                        disabled={
                          generating ||
                          Boolean(sentReplies[selectedId])
                        }
                        onClick={() => generateDraft(true)}
                        className="flex items-center gap-2 border border-amber-300 bg-amber-50 text-amber-800 rounded-xl px-4 py-3 text-sm"
                      >

                        <AlertTriangle size={17} />

                        Simulate Failure

                      </button>

                    </div>


                    {generating && (

                      <div className="rounded-xl bg-blue-50 p-5 flex items-center gap-3 text-blue-700">

                        <LoaderCircle
                          className="animate-spin"
                          size={23}
                        />

                        Checking simulated property inventory...

                      </div>

                    )}


                    {failure && (

                      <div className="rounded-xl border border-red-200 bg-red-50 p-5">

                        <h4 className="font-semibold text-red-800">
                          Inventory lookup failed
                        </h4>

                        <p className="text-sm text-red-700 mt-2">
                          The AI cannot safely confirm the property
                          details. Take over manually.
                        </p>

                        <button
                          onClick={startManualReply}
                          className="mt-4 bg-slate-900 text-white px-4 py-3 rounded-xl text-sm"
                        >
                          Take Over Manually
                        </button>

                      </div>

                    )}


                    {/* Evidence panel */}

                    <div className="rounded-xl border border-slate-200 overflow-hidden">

                      <button
                        onClick={() =>
                          setShowEvidence(!showEvidence)
                        }
                        className="w-full flex items-center justify-between p-4 bg-slate-50"
                      >

                        <span className="flex items-center gap-2 font-semibold text-sm">

                          <Database size={18} />

                          Inspect Evidence

                        </span>

                        <Eye size={18} />

                      </button>


                      {showEvidence && (

                        <div className="p-4 space-y-4 text-sm">

                          <p className="text-xs text-slate-500">
                            Source: Fictional inventory record #{selectedId}
                          </p>

                          <div className="flex justify-between gap-3">

                            <span className="text-slate-500">
                              Advertised price
                            </span>

                            <strong>
                              {selectedLead.price}
                            </strong>

                          </div>

                          <div className="flex justify-between items-center">

                            <span className="text-slate-500">
                              Availability
                            </span>

                            <StatusBadge
                              status={selectedLead.availability}
                            />

                          </div>

                          <div className="flex justify-between items-center">

                            <span className="text-slate-500">
                              Parking
                            </span>

                            <StatusBadge
                              status={selectedLead.parking}
                            />

                          </div>

                          <div className="flex justify-between">

                            <span className="text-slate-500">
                              Negotiation
                            </span>

                            <strong>

                              {selectedLead.negotiable
                                ? 'Enabled'
                                : 'Disabled'}

                            </strong>

                          </div>


                          {(
                            selectedLead.availability !== 'Confirmed' ||
                            selectedLead.parking === 'Unknown'
                          ) && (

                            <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 text-amber-800">

                              <p className="font-semibold">
                                Human confirmation required
                              </p>

                              <p className="text-xs mt-2">
                                Do not present stale or missing
                                information as confirmed.
                              </p>

                              <button
                                onClick={requestVerification}
                                className="mt-3 rounded-lg bg-amber-100 text-amber-900 px-3 py-2 text-xs font-semibold"
                              >
                                Request Verification
                              </button>

                            </div>

                          )}

                        </div>

                      )}

                    </div>


                    {/* Reply editor */}

                    {(draft || manualMode) && (

                      <div className="space-y-4">

                        <div className="flex justify-between items-center">

                          <h3 className="font-bold text-slate-900">

                            {manualMode
                              ? 'Manual Reply'
                              : 'AI Generated Draft'}

                          </h3>

                          <span className="text-xs text-slate-500">
                            Owner editable
                          </span>

                        </div>


                        <textarea
                          rows={8}
                          value={draft}
                          readOnly={Boolean(sentReplies[selectedId])}
                          onChange={event => {
                            setDraft(event.target.value)
                            setReviewed(false)
                          }}
                          className={inputClass}
                        />


                        {originalDraft && originalDraft !== draft && (

                          <details className="rounded-xl border border-slate-200 p-4">

                            <summary className="cursor-pointer text-sm font-semibold">
                              Compare original and edited draft
                            </summary>

                            <div className="grid md:grid-cols-2 gap-3 mt-4">

                              <div className="rounded-xl bg-red-50 p-4 text-sm">

                                <h4 className="font-semibold text-red-700 mb-2">
                                  Original Draft
                                </h4>

                                {originalDraft}

                              </div>

                              <div className="rounded-xl bg-emerald-50 p-4 text-sm">

                                <h4 className="font-semibold text-emerald-700 mb-2">
                                  Edited Draft
                                </h4>

                                {draft}

                              </div>

                            </div>

                          </details>

                        )}


                        {!sentReplies[selectedId] ? (

                          <>

                            <label className="flex items-start gap-3 rounded-xl bg-slate-50 p-4 text-sm">

                              <input
                                type="checkbox"
                                checked={reviewed}
                                onChange={event =>
                                  setReviewed(event.target.checked)
                                }
                                className="mt-1 accent-blue-600"
                              />

                              <span>

                                I have reviewed the evidence,
                                checked the reply and confirmed
                                that it does not make unsupported
                                property claims.

                              </span>

                            </label>


                            <button
                              disabled={
                                !reviewed ||
                                !draft.trim() ||
                                generating
                              }
                              onClick={approveReply}
                              className="flex items-center gap-2 bg-emerald-600 text-white px-5 py-3 rounded-xl font-semibold"
                            >

                              <Send size={18} />

                              Approve Demo Reply

                            </button>

                          </>

                        ) : (

                          <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 text-emerald-700 text-sm flex items-center gap-2">

                            <CheckCircle2 size={20} />

                            Reply approved in simulation mode.

                          </div>

                        )}

                      </div>

                    )}

                  </section>

                )}

              </div>

            </>

          )}


          {/* Verification */}

          {activeTab === 'Verification' && (

            <>

              <div className="rounded-xl bg-blue-50 border border-blue-200 p-4 text-sm text-blue-800">

                Demo verification queue. These requests are
                currently stored only in this browser session.

              </div>

              {verificationRequests.length === 0 ? (

                <EmptyState
                  icon={ShieldCheck}
                  title="No verification requests"
                  description="Missing information identified by the simulated AI Copilot will appear here."
                >

                  <button
                    onClick={() => openTab('AI Copilot')}
                    className="bg-blue-600 text-white px-5 py-3 rounded-xl"
                  >
                    Open AI Copilot
                  </button>

                </EmptyState>

              ) : (

                <div className="space-y-4">

                  {verificationRequests.map(request => (

                    <div
                      key={request.id}
                      className="rounded-2xl border border-slate-200 bg-white p-5"
                    >

                      <div className="flex justify-between items-center gap-3">

                        <h3 className="font-semibold">
                          Confirm {request.field}
                        </h3>

                        <StatusBadge status={request.status} />

                      </div>

                      <p className="text-sm text-slate-500 mt-3">
                        {request.property}
                      </p>

                      <p className="text-xs text-slate-400 mt-2">
                        Requested: {request.time}
                      </p>

                      <button
                        onClick={() => {
                          selectLead(request.leadId)
                          openTab('AI Copilot')
                          startManualReply()
                        }}
                        className="text-blue-600 text-sm mt-4"
                      >
                        Review enquiry
                      </button>

                    </div>

                  ))}

                </div>

              )}

            </>

          )}


          {/* Negotiations */}

          {activeTab === 'Negotiations' && (

            <>

              <div className="rounded-2xl bg-white border border-slate-200 p-6">

                <h2 className="text-xl font-bold text-slate-900">
                  Negotiation Preferences
                </h2>

                <p className="text-sm text-slate-500 mt-2">
                  Control whether each property accepts buyer offers.
                  The preferences are saved in the actual database.
                </p>

              </div>

              {properties.length === 0 ? (

                <EmptyState
                  icon={Handshake}
                  title="No properties available"
                  description="Add a property before configuring negotiation."
                >

                  <Link
                    to="/add-property"
                    className="inline-flex bg-blue-600 text-white px-5 py-3 rounded-xl"
                  >
                    Add Property
                  </Link>

                </EmptyState>

              ) : (

                properties
                  .filter(property => property.status !== 'closed')
                  .map(property => (

                    <div
                      key={property.id}
                      className="flex items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5"
                    >

                      <div>

                        <h3 className="font-semibold">
                          {property.title}
                        </h3>

                        <p className="text-sm text-slate-500 mt-2">

                          {property.negotiable
                            ? 'Negotiation enabled'
                            : 'Negotiation disabled'}

                        </p>

                      </div>


                      <button
                        role="switch"
                        aria-label={`Negotiation for ${property.title}`}
                        aria-checked={Boolean(property.negotiable)}
                        disabled={busy}
                        onClick={async () => {

                          setBusy(true)

                          try {

                            await propertyService.updateProperty(
                              property.id,
                              {
                                negotiable: !property.negotiable
                              }
                            )

                            setNotice(
                              'Negotiation preference updated.'
                            )

                            await loadProperties()

                          } catch (error) {

                            setPropertyError(getError(error))

                          } finally {

                            setBusy(false)
                          }
                        }}
                        className={`relative w-14 h-8 rounded-full shrink-0 ${
                          property.negotiable
                            ? 'bg-blue-600'
                            : 'bg-slate-300'
                        }`}
                      >

                        <span className={`absolute top-1 left-1 w-6 h-6 bg-white rounded-full shadow transition-transform ${
                          property.negotiable
                            ? 'translate-x-6'
                            : 'translate-x-0'
                        }`} />

                      </button>

                    </div>

                  ))

              )}

              <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 text-sm text-amber-800">

                Offer submission and counteroffer processing
                will be connected in the next backend phase.
                No AI-generated offer is automatically accepted.

              </div>

            </>

          )}


          {/* Activity history */}

          {activeTab === 'Activity History' && (

            <>

              <div className="rounded-xl bg-blue-50 border border-blue-200 p-4 text-sm text-blue-800">

                Session activity history. Persistent database
                audit logging will be connected separately.

              </div>

              {activity.length === 0 ? (

                <EmptyState
                  icon={History}
                  title="No activity recorded"
                  description="Property updates and Copilot actions will appear here."
                />

              ) : (

                <div className="rounded-2xl border border-slate-200 bg-white p-5 divide-y divide-slate-100">

                  {activity.map(item => (

                    <div
                      key={item.id}
                      className="flex items-start gap-4 py-5"
                    >

                      <div className="rounded-xl bg-blue-50 text-blue-600 p-3">

                        <Clock3 size={20} />

                      </div>

                      <div>

                        <h3 className="font-semibold text-sm">
                          {item.action}
                        </h3>

                        <p className="text-sm text-slate-500 mt-1">
                          {item.description}
                        </p>

                        <p className="text-xs text-slate-400 mt-2">
                          {item.time}
                        </p>

                      </div>

                    </div>

                  ))}

                </div>

              )}

            </>

          )}


          {/* Settings */}

          {activeTab === 'Settings' && (

            <>

              <section className="rounded-2xl border border-slate-200 bg-white p-6">

                <h2 className="text-lg font-bold text-slate-900">
                  Account Information
                </h2>

                <div className="grid md:grid-cols-2 gap-5 mt-6">

                  <div>

                    <p className="text-sm text-slate-500">
                      Full name
                    </p>

                    <p className="font-semibold mt-2">
                      {userName}
                    </p>

                  </div>

                  <div>

                    <p className="text-sm text-slate-500">
                      Email address
                    </p>

                    <p className="font-semibold mt-2 break-all">
                      {email}
                    </p>

                  </div>

                  <div>

                    <p className="text-sm text-slate-500">
                      Account type
                    </p>

                    <p className="font-semibold mt-2">
                      Property Owner
                    </p>

                  </div>

                  <div>

                    <p className="text-sm text-slate-500">
                      Authentication
                    </p>

                    <p className="font-semibold text-emerald-700 mt-2">
                      Verified session
                    </p>

                  </div>

                </div>

              </section>


              <section className="rounded-2xl border border-slate-200 bg-white p-6">

                <h2 className="font-bold text-slate-900">
                  Demo Settings
                </h2>

                <p className="text-sm text-slate-500 mt-2">
                  Reset the simulated enquiries, replies and
                  verification requests. Actual properties will
                  not be deleted.
                </p>

                <button
                  onClick={resetDemo}
                  disabled={generating}
                  className="mt-5 rounded-xl border border-slate-200 px-5 py-3 text-sm font-medium"
                >
                  Reset AI Demo
                </button>

              </section>


              <button
                onClick={signOut}
                className="inline-flex items-center gap-2 rounded-xl bg-red-50 text-red-700 px-5 py-3 font-medium"
              >

                <LogOut size={18} />

                Sign Out

              </button>

            </>

          )}

        </div>

      </main>


      {/* Edit Property Modal */}

      {editingProperty && (

        <div className="fixed inset-0 bg-slate-950/50 z-[100] flex items-center justify-center p-4">

          <div
            role="dialog"
            aria-modal="true"
            aria-label="Edit property"
            className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-xl"
          >

            <div className="flex items-center justify-between p-6 border-b border-slate-200">

              <h2 className="text-xl font-bold">
                Edit Property
              </h2>

              <button
                disabled={busy}
                onClick={() => setEditingProperty(null)}
              >

                <X size={23} />

              </button>

            </div>


            <form
              onSubmit={savePropertyEdit}
              className="p-6 space-y-5"
            >

              <div>

                <label className="text-sm font-medium block mb-2">
                  Property title
                </label>

                <input
                  required
                  value={editingProperty.title}
                  onChange={event =>
                    setEditingProperty(previous => ({
                      ...previous,
                      title: event.target.value
                    }))
                  }
                  className={inputClass}
                />

              </div>


              <div>

                <label className="text-sm font-medium block mb-2">
                  Description
                </label>

                <textarea
                  rows={4}
                  value={editingProperty.description || ''}
                  onChange={event =>
                    setEditingProperty(previous => ({
                      ...previous,
                      description: event.target.value
                    }))
                  }
                  className={inputClass}
                />

              </div>


              <div className="grid md:grid-cols-2 gap-4">

                <div>

                  <label className="text-sm font-medium block mb-2">
                    Price (₹)
                  </label>

                  <input
                    type="number"
                    min="1"
                    required
                    value={editingProperty.price}
                    onChange={event =>
                      setEditingProperty(previous => ({
                        ...previous,
                        price: event.target.value
                      }))
                    }
                    className={inputClass}
                  />

                </div>


                <div>

                  <label className="text-sm font-medium block mb-2">
                    City
                  </label>

                  <input
                    required
                    value={editingProperty.city}
                    onChange={event =>
                      setEditingProperty(previous => ({
                        ...previous,
                        city: event.target.value
                      }))
                    }
                    className={inputClass}
                  />

                </div>


                <div>

                  <label className="text-sm font-medium block mb-2">
                    Locality
                  </label>

                  <input
                    required
                    value={editingProperty.locality}
                    onChange={event =>
                      setEditingProperty(previous => ({
                        ...previous,
                        locality: event.target.value
                      }))
                    }
                    className={inputClass}
                  />

                </div>


                <div>

                  <label className="text-sm font-medium block mb-2">
                    Availability
                  </label>

                  <select
                    value={editingProperty.availability}
                    onChange={event =>
                      setEditingProperty(previous => ({
                        ...previous,
                        availability: event.target.value
                      }))
                    }
                    className={inputClass}
                  >

                    <option value="unknown">
                      Not confirmed
                    </option>

                    <option value="available">
                      Available
                    </option>

                    <option value="unavailable">
                      Unavailable
                    </option>

                  </select>

                </div>


                <div>

                  <label className="text-sm font-medium block mb-2">
                    Parking
                  </label>

                  <select
                    value={editingProperty.parking}
                    onChange={event =>
                      setEditingProperty(previous => ({
                        ...previous,
                        parking: event.target.value
                      }))
                    }
                    className={inputClass}
                  >

                    <option value="unknown">
                      Not confirmed
                    </option>

                    <option value="included">
                      Included
                    </option>

                    <option value="not_included">
                      Not included
                    </option>

                    <option value="not_applicable">
                      Not applicable
                    </option>

                  </select>

                </div>

              </div>


              <label className="flex items-center gap-3 rounded-xl bg-slate-50 p-4 text-sm">

                <input
                  type="checkbox"
                  checked={Boolean(editingProperty.negotiable)}
                  onChange={event =>
                    setEditingProperty(previous => ({
                      ...previous,
                      negotiable: event.target.checked
                    }))
                  }
                  className="accent-blue-600"
                />

                Allow price negotiation

              </label>


              {propertyError && (

                <div className="rounded-xl bg-red-50 text-red-700 p-4 text-sm">
                  {propertyError}
                </div>

              )}


              <div className="flex justify-end gap-3">

                <button
                  type="button"
                  disabled={busy}
                  onClick={() => setEditingProperty(null)}
                  className="rounded-xl border border-slate-200 px-5 py-3"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={busy}
                  className="flex items-center gap-2 bg-blue-600 text-white px-5 py-3 rounded-xl"
                >

                  {busy && (

                    <LoaderCircle
                      size={18}
                      className="animate-spin"
                    />

                  )}

                  Save Changes

                </button>

              </div>

            </form>

          </div>

        </div>

      )}

    </div>
  )
}