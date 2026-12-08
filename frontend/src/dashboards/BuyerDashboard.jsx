import AIPropertySearch from "../pages/AIPropertySearch";
import WorkspaceSwitcher from '../components/common/WorkspaceSwitcher'
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

import {
  Building2,
  LayoutDashboard,
  Search,
  Bot,
  Heart,
  MessageSquare,
  Handshake,
  Bell,
  UserRound,
  LogOut,
  Sparkles,
  ArrowRight,
  House,
  MapPin,
  Send,
  Menu,
  X,
  LoaderCircle,
  ShieldCheck,
  CheckCircle2
} from 'lucide-react'

import { supabase } from '../services/supabaseClient'
import { properties } from '../data/properties'
import PropertyCard from '../components/property/PropertyCard'

const navigation = [
  { name: 'Overview', icon: LayoutDashboard },
  { name: 'Explore Properties', icon: Search },
  { name: 'AI Broker', icon: Bot },
  { name: 'Saved Properties', icon: Heart },
  { name: 'My Enquiries', icon: MessageSquare },
  { name: 'My Offers', icon: Handshake },
  { name: 'Notifications', icon: Bell },
  { name: 'My Profile', icon: UserRound }
]

function Panel({ children, className = '' }) {
  return (
    <div className={`bg-white border border-slate-200 rounded-2xl p-5 ${className}`}>
      {children}
    </div>
  )
}

function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <Panel className="text-center py-16">
      <div className="bg-blue-50 text-blue-600 rounded-2xl w-16 h-16 flex items-center justify-center mx-auto mb-5">
        <Icon size={30}/>
      </div>

      <h2 className="text-xl font-bold text-slate-900">
        {title}
      </h2>

      <p className="text-slate-500 text-sm mt-3 max-w-md mx-auto">
        {description}
      </p>

      {action}
    </Panel>
  )
}

function readSavedProperties() {
  try {
    return JSON.parse(
      localStorage.getItem('savedProperties') || '[]'
    )
  } catch {
    return []
  }
}

export default function BuyerDashboard() {
  const navigate = useNavigate()

  const [activeTab, setActiveTab] = useState('Overview')
  const [liveQuery, setLiveQuery] = useState('')
  const [mobileMenu, setMobileMenu] = useState(false)
  const [userName, setUserName] = useState('Buyer')
  const [email, setEmail] = useState('')
  const [query, setQuery] = useState('')
  const [search, setSearch] = useState('')
  const [mode, setMode] = useState('all')
  const [category, setCategory] = useState('all')
  const [savedIds, setSavedIds] = useState(readSavedProperties)
  const [enquiries, setEnquiries] = useState([])
  const [notifications, setNotifications] = useState([])
  const [loading, setLoading] = useState(false)
  const [notice, setNotice] = useState('')

  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      text: 'Hello! I am EstatePilot AI, your digital property broker. Tell me your preferred location, budget and property type. I can help you discover suitable properties.'
    }
  ])

  useEffect(() => {
    let active = true

    if (supabase) {
      supabase.auth.getUser().then(({ data }) => {
        if (active && data.user) {
          setUserName(
            data.user.user_metadata?.full_name || 'Buyer'
          )
          setEmail(data.user.email || '')
        }
      })
    }

    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    setSavedIds(readSavedProperties())
  }, [activeTab])

  const savedProperties = properties.filter(
    property => savedIds.includes(property.id)
  )

  const filteredProperties = properties.filter(property => {
    const text = [
      property.title,
      property.location,
      property.category,
      property.type,
      property.priceLabel
    ].join(' ').toLowerCase()

    const propertyCategory =
      property.category || property.propertyType || property.type

    const propertyMode =
      property.listingType || property.mode || property.purpose ||
      (property.priceLabel?.includes('/month') ? 'rent' : 'buy')

    return (
      text.includes(search.toLowerCase()) &&
      (mode === 'all' || propertyMode === mode) &&
      (
        category === 'all' ||
        String(propertyCategory).toLowerCase() === category.toLowerCase()
      )
    )
  })

  function openTab(tab) {
    setActiveTab(tab)
    setMobileMenu(false)
    setNotice('')
    setSavedIds(readSavedProperties())
  }

  function createEnquiry(property) {
    if (enquiries.some(item => item.propertyId === property.id)) {
      setNotice('You already have a demo enquiry for this property.')
      return
    }

    const enquiry = {
      id: crypto.randomUUID(),
      propertyId: property.id,
      property: property.title,
      location: property.location,
      price: property.priceLabel,
      status: 'Awaiting owner confirmation',
      createdAt: new Date().toLocaleString()
    }

    setEnquiries(previous => [enquiry, ...previous])

    setNotifications(previous => [
      {
        id: crypto.randomUUID(),
        text: `Demo enquiry created for ${property.title}.`,
        time: new Date().toLocaleString()
      },
      ...previous
    ])

    setNotice(
      'Demo enquiry created successfully. No real owner has been contacted.'
    )
  }

  function sendMessage(text = query) {
    const message = String(text || '').trim()

    if (!message) return

    setLiveQuery(message)
    setActiveTab('AI Broker')
  }

  async function legacyDemoSendMessage(text = query) {
    const input = text.trim()

    if (!input || loading) return

    setActiveTab('AI Broker')
    setQuery('')
    setLoading(true)

    setMessages(previous => [
      ...previous,
      { role: 'user', text: input }
    ])

    await new Promise(resolve => setTimeout(resolve, 1200))

    const normalized = input.toLowerCase()

    const locations = [
      'gachibowli',
      'kokapet',
      'bandra',
      'shankarpally',
      'hitec city',
      'hyderabad',
      'mumbai'
    ]

    const requestedLocations = locations.filter(
      location => normalized.includes(location)
    )

    const bedroomMatch = normalized.match(/(\d+)\s*bhk/)

    const wantsRent = /\brent\b|monthly|per month|\/month/.test(normalized)
    const wantsBuy = /\bbuy\b|purchase|lakh|crore/.test(normalized)

    const budgetMatch = normalized.match(
      /(?:under|below|budget(?: of)?|up to|within)\s*(?:₹|rs\.?)?\s*([\d,.]+)\s*(crore|cr|lakh|lac|k)?/
    )

    let budget = null

    if (budgetMatch) {
      budget = Number(budgetMatch[1].replace(/,/g, ''))

      const unit = budgetMatch[2]

      if (unit === 'k') budget *= 1000
      if (unit === 'lakh' || unit === 'lac') budget *= 100000
      if (unit === 'crore' || unit === 'cr') budget *= 10000000
    }

    const matches = properties.filter(property => {
      const location = property.location.toLowerCase()

      const propertyMode =
        property.listingType ||
        property.mode ||
        property.purpose ||
        (property.priceLabel?.includes('/month') ? 'rent' : 'buy')

      const locationMatch =
        requestedLocations.length === 0 ||
        requestedLocations.some(item => location.includes(item))

      const roomMatch =
        !bedroomMatch ||
        Number(property.bedrooms) === Number(bedroomMatch[1])

      const budgetOk =
        budget === null || Number(property.price) <= budget

      const modeMatch =
        (!wantsRent && !wantsBuy) ||
        (wantsRent && propertyMode === 'rent') ||
        (wantsBuy && propertyMode === 'buy')

      return locationMatch && roomMatch && budgetOk && modeMatch
    })

    let reply

    if (
      requestedLocations.length === 0 &&
      !bedroomMatch &&
      budget === null &&
      !wantsRent &&
      !wantsBuy
    ) {
      reply = 'Please tell me your preferred location, approximate budget, and whether you want to buy or rent. For example: 2BHK for rent in Gachibowli under ₹30,000.'
    } else if (matches.length === 0) {
      reply = 'I could not find an exact match in the current demo inventory. Try increasing your budget or exploring another location. I will not invent property listings.'
    } else {
      reply = `I found ${matches.length} possible match${matches.length > 1 ? 'es' : ''} in our demo inventory. Please review the properties below. Availability, parking and other uncertain details require owner confirmation.`
    }

    setMessages(previous => [
      ...previous,
      {
        role: 'assistant',
        text: reply,
        properties: matches.length > 0 ? matches : []
      }
    ])

    setLoading(false)
  }

  async function handleLogout() {
    if (supabase) {
      const { error } = await supabase.auth.signOut()

      if (error) {
        setNotice(error.message)
        return
      }
    }

    navigate('/login')
  }

  function PropertyResults({ items }) {
    return (
      <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-5">
        {items.map(property => (
          <div key={property.id}>
            <PropertyCard property={property}/>

            <button
              onClick={() => createEnquiry(property)}
              className="mt-3 w-full bg-blue-600 hover:bg-blue-700 text-white rounded-xl px-4 py-3 flex items-center justify-center gap-2 text-sm"
            >
              <MessageSquare size={17}/>
              Send Demo Enquiry
            </button>
          </div>
        ))}
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50">

      {/* Mobile header */}

      <div className="lg:hidden bg-slate-950 text-white p-4 flex items-center justify-between">
        <span className="font-semibold">EstatePilot AI</span>

        <button
          aria-label="Toggle menu"
          onClick={() => setMobileMenu(!mobileMenu)}
        >
          {mobileMenu ? <X/> : <Menu/>}
        </button>
      </div>

      <div className="flex">

        {/* Sidebar */}

        <aside className={`${
          mobileMenu ? 'block' : 'hidden'
        } lg:block w-64 shrink-0 bg-slate-950 text-white min-h-screen p-5`}>

          <Link to="/" className="flex items-center gap-3 mb-10">

                        <div className="bg-blue-600 text-white p-2.5 rounded-xl">
              <Building2 size={24}/>
            </div>

            <div>
              <p className="font-bold text-white">
                EstatePilot AI
              </p>

              <p className="text-xs text-slate-400">
                Buyer Workspace
              </p>
            </div>

          </Link>

          {/* Workspace Switcher */}

          <div className="px-3 py-4">
            <WorkspaceSwitcher current="buyer" />
          </div>

          <p className="text-xs text-slate-400 mb-4">
            WORKSPACE
          </p>

          <nav className="space-y-2">

            {navigation.map(item => {
              const Icon = item.icon

              return (
                <button
                  key={item.name}
                  onClick={() => openTab(item.name)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm text-left ${
                    activeTab === item.name
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <Icon size={19}/>
                  {item.name}
                </button>
              )
            })}

          </nav>

          <div className="mt-10 bg-slate-900 border border-slate-800 rounded-xl p-4">

            <Bot size={28} className="text-blue-300 mb-3"/>

            <p className="font-semibold text-white text-sm">
              Your AI Digital Broker
            </p>

            <p className="text-xs text-slate-400 mt-2 leading-relaxed">
              Discover properties and connect with owners through intelligent assistance.
            </p>

            <p className="text-xs text-amber-300 mt-3">
              Live AI search
            </p>

          </div>

          <button
            onClick={handleLogout}
            className="mt-8 w-full flex items-center gap-3 px-4 py-3 rounded-xl text-slate-300 hover:bg-slate-800"
          >
            <LogOut size={19}/>
            Sign out
          </button>

        </aside>

        {/* Main content */}

        <main className="flex-1 min-w-0 p-5 lg:p-8">

          <div className="flex flex-wrap justify-between items-center gap-4 mb-6">

            <div>

              <h1 className="text-3xl font-bold text-slate-900">
                {activeTab}
              </h1>

              <p className="text-sm text-slate-500 mt-2">
                Your intelligent property discovery experience.
              </p>

            </div>

            <div className="flex items-center gap-3">

              <button
                onClick={() => openTab('Notifications')}
                className="relative bg-white border border-slate-200 rounded-xl p-3 text-slate-600"
              >
                <Bell size={20}/>

                {notifications.length > 0 && (
                  <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-blue-600 rounded-full"/>
                )}

              </button>

              <button
                onClick={() => openTab('My Profile')}
                className="bg-white border border-slate-200 rounded-xl px-4 py-3 flex items-center gap-2"
              >
                <UserRound size={18} className="text-blue-600"/>
                <span className="text-sm">{userName}</span>
              </button>

            </div>

          </div>

          <div className="bg-blue-50 border border-blue-100 text-blue-800 rounded-xl p-3 mb-6 text-sm">
            AI Broker uses real-world search. Featured demo listings and simulated enquiries are not live.
          </div>

          {notice && (
            <div role="status" className="bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl p-4 mb-5 text-sm">
              {notice}
            </div>
          )}

          {/* OVERVIEW */}

          {activeTab === 'Overview' && (
            <>

              <div className="relative overflow-hidden bg-slate-900 text-white rounded-2xl p-7 lg:p-9 mb-7">

                <div className="absolute inset-0 opacity-15 bg-cover bg-center"
                  style={{
                    backgroundImage:
                      'url(https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?w=1600&auto=format&fit=crop)'
                  }}
                />

                <div className="relative">

                  <div className="flex items-center gap-2 text-blue-300 mb-4">
                    <Sparkles size={20}/>
                    <span className="text-sm">
                      YOUR PERSONAL AI BROKER
                    </span>
                  </div>

                  <h2 className="text-3xl lg:text-4xl font-bold text-white">
                    Welcome, {userName}
                  </h2>

                  <p className="text-slate-300 mt-3">
                    Tell us what your dream property looks like.
                  </p>

                  <form
                    onSubmit={event => {
                      event.preventDefault()
                      sendMessage()
                    }}
                    className="mt-6 flex flex-col sm:flex-row gap-3 max-w-3xl"
                  >

                    <input
                      value={query}
                      onChange={event => setQuery(event.target.value)}
                      placeholder="2BHK for rent in Hyderabad under ₹30,000..."
                      className="flex-1 min-w-0 bg-white text-slate-900 rounded-xl px-4 py-3.5 outline-none"
                    />

                    <button
                      type="submit"
                      disabled={!query.trim() || loading}
                      className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl px-5 py-3.5 flex items-center justify-center gap-2"
                    >
                      <Sparkles size={19}/>
                      Search with AI
                    </button>

                  </form>

                  <p className="text-xs text-slate-400 mt-4">
                    Natural-language property discovery · Internet search
                  </p>

                </div>

              </div>

              <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-7">

                {[
                  {
                    title: 'Available demo listings',
                    value: properties.length,
                    icon: House,
                    color: 'bg-blue-50 text-blue-600'
                  },
                  {
                    title: 'Saved properties',
                    value: savedProperties.length,
                    icon: Heart,
                    color: 'bg-rose-50 text-rose-600'
                  },
                  {
                    title: 'My enquiries',
                    value: enquiries.length,
                    icon: MessageSquare,
                    color: 'bg-purple-50 text-purple-600'
                  },
                  {
                    title: 'Active offers',
                    value: 0,
                    icon: Handshake,
                    color: 'bg-emerald-50 text-emerald-600'
                  }
                ].map(item => {
                  const Icon = item.icon

                  return (
                    <Panel key={item.title}>

                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 ${item.color}`}>
                        <Icon size={24}/>
                      </div>

                      <p className="text-sm text-slate-500">
                        {item.title}
                      </p>

                      <p className="text-3xl font-bold text-slate-900 mt-2">
                        {item.value}
                      </p>

                    </Panel>
                  )
                })}

              </div>

              <div className="flex justify-between items-center mb-5">

                <h2 className="text-xl font-bold text-slate-900">
                  Featured properties
                </h2>

                <button
                  onClick={() => openTab('Explore Properties')}
                  className="flex items-center gap-2 text-blue-600 text-sm font-medium"
                >
                  Explore all
                  <ArrowRight size={17}/>
                </button>

              </div>

              <PropertyResults items={properties.slice(0, 3)}/>

              <Panel className="mt-7">

                <div className="flex items-start gap-4">

                  <ShieldCheck size={30} className="text-emerald-600 shrink-0"/>

                  <div>

                    <h3 className="font-bold text-slate-900">
                      Transparent property information
                    </h3>

                    <p className="text-sm text-slate-500 mt-2">
                      EstatePilot AI distinguishes known information from missing or outdated details. Owners must confirm uncertain property information.
                    </p>

                  </div>

                </div>

              </Panel>

            </>
          )}

          {/* EXPLORE PROPERTIES */}

          {activeTab === 'Explore Properties' && (
            <>

              <Panel className="mb-6">

                <div className="grid md:grid-cols-[1fr_160px_180px] gap-4">

                  <div className="relative">

                    <Search size={19} className="absolute left-4 top-3.5 text-slate-400"/>

                    <input
                      value={search}
                      onChange={event => setSearch(event.target.value)}
                      placeholder="Search location or property..."
                      className="w-full border border-slate-300 rounded-xl pl-11 pr-4 py-3 text-sm"
                    />

                  </div>

                  <select
                    value={mode}
                    onChange={event => setMode(event.target.value)}
                    className="border border-slate-300 bg-white text-slate-800 rounded-xl px-4 py-3 text-sm"
                  >
                    <option value="all">Buy or Rent</option>
                    <option value="buy">Buy</option>
                    <option value="rent">Rent</option>
                  </select>

                  <select
                    value={category}
                    onChange={event => setCategory(event.target.value)}
                    className="border border-slate-300 bg-white text-slate-800 rounded-xl px-4 py-3 text-sm"
                  >
                    <option value="all">All property types</option>
                    <option value="Apartment">Apartment</option>
                    <option value="Villa">Villa</option>
                    <option value="Plot">Plot</option>
                    <option value="Commercial">Commercial</option>
                  </select>

                </div>

              </Panel>

              <p className="text-sm text-slate-500 mb-5">
                {filteredProperties.length} properties found
              </p>

              {filteredProperties.length > 0 ? (
                <PropertyResults items={filteredProperties}/>
              ) : (
                <EmptyState
                  icon={Search}
                  title="No matching properties"
                  description="Try changing your location or property filters."
                />
              )}

            </>
          )}

          {/* AI BROKER */}

          
          {activeTab === 'AI Broker' && (
            <AIPropertySearch
              embedded={true}
              initialQuery={liveQuery}
            />
          )}

          {activeTab === 'Saved Properties' && (

            savedProperties.length > 0 ? (
              <PropertyResults items={savedProperties}/>
            ) : (
              <EmptyState
                icon={Heart}
                title="No saved properties yet"
                description="Save properties you like and revisit them whenever you want."
                action={
                  <button
                    onClick={() => openTab('Explore Properties')}
                    className="mt-5 bg-blue-600 text-white rounded-xl px-5 py-3 text-sm"
                  >
                    Explore Properties
                  </button>
                }
              />
            )

          )}

          {/* MY ENQUIRIES */}

          {activeTab === 'My Enquiries' && (

            enquiries.length === 0 ? (

              <EmptyState
                icon={MessageSquare}
                title="No enquiries yet"
                description="Find a property and create an enquiry to track your interest."
                action={
                  <button
                    onClick={() => openTab('AI Broker')}
                    className="mt-5 bg-blue-600 text-white rounded-xl px-5 py-3 text-sm"
                  >
                    Ask AI Broker
                  </button>
                }
              />

            ) : (

              <div className="space-y-4">

                {enquiries.map(enquiry => (

                  <Panel key={enquiry.id}>

                    <div className="flex flex-wrap justify-between gap-3">

                      <div>

                        <h3 className="font-bold text-lg text-slate-900">
                          {enquiry.property}
                        </h3>

                        <p className="text-sm text-slate-500 mt-2">
                          {enquiry.location}
                        </p>

                        <p className="text-blue-600 font-semibold mt-2">
                          {enquiry.price}
                        </p>

                      </div>

                      <span className="h-fit bg-amber-50 text-amber-800 rounded-full px-3 py-2 text-xs">
                        {enquiry.status}
                      </span>

                    </div>

                    <div className="mt-5 border-t border-slate-200 pt-4">

                      <p className="flex items-center gap-2 text-sm text-emerald-700">
                        <CheckCircle2 size={18}/>
                        Demo enquiry recorded
                      </p>

                      <p className="text-xs text-slate-500 mt-2">
                        {enquiry.createdAt}
                      </p>

                      <p className="text-xs text-slate-500 mt-2">
                        No external notification has been sent.
                      </p>

                    </div>

                  </Panel>

                ))}

              </div>

            )

          )}

          {/* MY OFFERS */}

          {activeTab === 'My Offers' && (

            <EmptyState
              icon={Handshake}
              title="No active offers"
              description="You can make offers on properties where the owner explicitly enables negotiation. Offer submission is not connected in this prototype yet."
            />

          )}

          {/* NOTIFICATIONS */}

          {activeTab === 'Notifications' && (

            notifications.length === 0 ? (

              <EmptyState
                icon={Bell}
                title="You're all caught up"
                description="Your enquiry updates and notifications will appear here."
              />

            ) : (

              <Panel>

                <h2 className="font-bold text-xl mb-5">
                  Recent notifications
                </h2>

                {notifications.map(item => (

                  <div key={item.id} className="flex gap-4 border-b border-slate-100 pb-4 mb-4">

                    <div className="bg-blue-50 text-blue-600 p-3 rounded-xl h-fit">
                      <Bell size={20}/>
                    </div>

                    <div>

                      <p className="text-sm font-medium">
                        {item.text}
                      </p>

                      <p className="text-xs text-slate-500 mt-2">
                        {item.time}
                      </p>

                    </div>

                  </div>

                ))}

              </Panel>

            )

          )}

          {/* MY PROFILE */}

          {activeTab === 'My Profile' && (

            <Panel>

              <div className="flex items-center gap-4 mb-7">

                <div className="bg-blue-50 text-blue-600 rounded-full w-20 h-20 flex items-center justify-center">
                  <UserRound size={38}/>
                </div>

                <div>

                  <h2 className="text-2xl font-bold">
                    {userName}
                  </h2>

                  <p className="text-sm text-slate-500 mt-1">
                    Buyer / Tenant Workspace
                  </p>

                </div>

              </div>

              <div className="grid md:grid-cols-2 gap-5">

                <div>

                  <label className="block text-sm font-medium mb-2">
                    Full name
                  </label>

                  <input
                    readOnly
                    value={userName}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3"
                  />

                </div>

                <div>

                  <label className="block text-sm font-medium mb-2">
                    Email address
                  </label>

                  <input
                    readOnly
                    value={email || 'Demo account'}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3"
                  />

                </div>

              </div>

              <button
                onClick={handleLogout}
                className="mt-7 bg-slate-900 text-white rounded-xl px-5 py-3 flex items-center gap-2"
              >
                <LogOut size={18}/>
                Sign out
              </button>

            </Panel>

          )}

        </main>

      </div>

    </div>
  )
}


