
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

import {
  Search,
  Sparkles,
  Building2,
  House,
  Map,
  Building,
  ShieldCheck,
  Clock3,
  Handshake,
  ArrowRight,
  Bot,
  MessageSquare,
  TrendingUp,
  CheckCircle2,
  Users,
  MapPin,
  CalendarDays,
  Wallet,
  ChevronRight
} from 'lucide-react'

import PropertyCard from '../components/property/PropertyCard'
import { properties } from '../data/properties'

export default function Home() {

  const navigate = useNavigate()

  const [mode, setMode] = useState('rent')
  const [query, setQuery] = useState('')

  const categories = [
    {
      title: 'Apartments',
      type: 'Apartment',
      description: 'Modern spaces for everyday living',
      icon: Building2,
      color: 'bg-blue-50 text-blue-600'
    },
    {
      title: 'Independent Villas',
      type: 'Villa',
      description: 'Premium homes and private spaces',
      icon: House,
      color: 'bg-emerald-50 text-emerald-600'
    },
    {
      title: 'Open Plots',
      type: 'Plot',
      description: 'Find land for your future plans',
      icon: Map,
      color: 'bg-amber-50 text-amber-600'
    },
    {
      title: 'Commercial',
      type: 'Commercial',
      description: 'Spaces designed for business',
      icon: Building,
      color: 'bg-purple-50 text-purple-600'
    }
  ]

  const aiFeatures = [
    {
      icon: Search,
      title: 'Intelligent Property Matching',
      description:
        'Describe your requirements naturally and discover properties that match your budget, location and preferences.'
    },
    {
      icon: MessageSquare,
      title: 'AI-Assisted Communication',
      description:
        'Connect directly with property owners and receive responses assisted by our intelligent AI system.'
    },
    {
      icon: TrendingUp,
      title: 'Smart Price Comparison',
      description:
        'Compare available property prices and make more informed decisions using available listing information.'
    },
    {
      icon: Handshake,
      title: 'Smart Negotiation',
      description:
        'Receive negotiation assistance when the property owner has explicitly enabled negotiation.'
    },
    {
      icon: Clock3,
      title: 'Real-Time Enquiry Tracking',
      description:
        'Track enquiries, owner confirmations and follow-ups from a single dashboard.'
    },
    {
      icon: ShieldCheck,
      title: 'Evidence-Based Assistance',
      description:
        'Identify missing or outdated property information and request confirmation before making decisions.'
    }
  ]

  const steps = [
    {
      number: '01',
      icon: Search,
      title: 'Tell us what you need',
      description:
        'Enter your preferred location, budget, property type and other requirements.'
    },
    {
      number: '02',
      icon: Bot,
      title: 'Let AI find your matches',
      description:
        'Our digital property assistant helps identify relevant properties and compare available information.'
    },
    {
      number: '03',
      icon: MessageSquare,
      title: 'Connect directly',
      description:
        'Send enquiries to property owners without requiring a traditional broker.'
    },
    {
      number: '04',
      icon: Handshake,
      title: 'Make your decision',
      description:
        'Confirm details, negotiate when permitted and arrange your next steps directly with the owner.'
    }
  ]

  function handleSearch(e) {

    e.preventDefault()

    if (mode === 'sell') {
      navigate(`/add-property?q=${encodeURIComponent(query)}`)
      return
    }

    navigate(
      `/properties?type=${mode}&q=${encodeURIComponent(query)}`
    )
  }

  function handleAISearch() {

    if (query.trim()) {
      navigate(`/ai-search?q=${encodeURIComponent(query.trim())}`)
    } else {
      navigate('/ai-search')
    }
  }

  return (

    <main className="bg-slate-50">

      {/* ================= HERO SECTION ================= */}

      <section className="relative overflow-hidden bg-slate-950">

        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?w=1800&auto=format&fit=crop')"
          }}
        />

        <div className="absolute inset-0 bg-gradient-to-r from-slate-950/95 via-slate-950/80 to-slate-950/35"/>

        <div className="relative max-w-7xl mx-auto px-6 lg:px-10 py-24 lg:py-32">

          <div className="max-w-3xl">

            <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 rounded-full px-4 py-2 mb-6">

              <Sparkles size={16} className="text-blue-300"/>

              <span className="text-sm text-white font-medium">
                Your AI-powered digital property broker
              </span>

            </div>

            <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold leading-tight tracking-tight text-white">

              Find your next

              <span className="block text-blue-300">
                perfect place.
              </span>

            </h1>

            <p className="text-lg text-slate-200 mt-6 leading-relaxed max-w-2xl">

              Discover, compare, buy, sell and rent properties
              with intelligent AI assistance. Connect directly
              with property owners without a mandatory
              human broker.

            </p>

            {/* Search Container */}

            <div className="bg-white rounded-2xl shadow-2xl p-3 mt-10">

              <div className="flex gap-2 p-1 mb-3">

                {[
                  { id: 'buy', label: 'Buy' },
                  { id: 'rent', label: 'Rent' },
                  { id: 'sell', label: 'Sell' }
                ].map(item => (

                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setMode(item.id)}
                    className={`px-6 py-2.5 rounded-lg font-semibold ${
                      mode === item.id
                        ? 'bg-slate-900 text-white'
                        : 'bg-white text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {item.label}
                  </button>

                ))}

              </div>

              <form
                onSubmit={handleSearch}
                className="flex flex-col sm:flex-row gap-3"
              >

                <div className="relative flex-1">

                  <MapPin
                    size={21}
                    className="absolute left-4 top-4 text-slate-400"
                  />

                  <input
                    type="text"
                    aria-label="Property search"
                    value={query}
                    onChange={e => setQuery(e.target.value)}
                    placeholder={
                      mode === 'sell'
                        ? 'Enter your property location'
                        : 'Enter location, property or requirements'
                    }
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-12 pr-4 py-4 text-slate-900 placeholder:text-slate-400"
                  />

                </div>

                <button
                  type="submit"
                  className="flex justify-center items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl px-7 py-4 font-semibold"
                >

                  {mode === 'sell'
                    ? <Building2 size={20}/>
                    : <Search size={20}/>
                  }

                  {mode === 'sell'
                    ? 'List Property'
                    : 'Search'
                  }

                </button>

              </form>

            </div>

            {/* AI Search Button */}

            <button
              type="button"
              onClick={handleAISearch}
              className="mt-5 flex items-center gap-3 bg-white/10 hover:bg-white/20 border border-white/25 rounded-xl px-5 py-3.5 text-white"
            >

              <Sparkles size={20} className="text-blue-300"/>

              <span className="font-medium">
                Search with AI Assistant
              </span>

              <ArrowRight size={18}/>

            </button>

            <div className="flex flex-wrap gap-x-6 gap-y-3 mt-8">

              {[
                'Direct owner connection',
                'AI-powered discovery',
                'Human-controlled decisions'
              ].map(item => (

                <div
                  key={item}
                  className="flex items-center gap-2 text-sm text-slate-200"
                >

                  <CheckCircle2
                    size={17}
                    className="text-emerald-400"
                  />

                  {item}

                </div>

              ))}

            </div>

          </div>

        </div>

      </section>

      {/* ================= PLATFORM BENEFITS ================= */}

      <section className="bg-white border-b border-slate-200">

        <div className="max-w-7xl mx-auto px-6 py-8">

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">

            {[
              {
                icon: Users,
                title: 'Direct Connection',
                description: 'Buyer to owner'
              },
              {
                icon: Bot,
                title: 'AI Assistance',
                description: 'Intelligent property support'
              },
              {
                icon: Wallet,
                title: 'No Mandatory Broker',
                description: 'Reduce intermediary costs'
              },
              {
                icon: ShieldCheck,
                title: 'Human Control',
                description: 'You make final decisions'
              }
            ].map(item => {

              const Icon = item.icon

              return (

                <div
                  key={item.title}
                  className="flex items-center gap-3"
                >

                  <div className="bg-blue-50 text-blue-600 p-3 rounded-xl shrink-0">

                    <Icon size={25}/>

                  </div>

                  <div>

                    <h3 className="font-semibold text-slate-900 text-sm">
                      {item.title}
                    </h3>

                    <p className="text-xs text-slate-500 mt-1">
                      {item.description}
                    </p>

                  </div>

                </div>

              )

            })}

          </div>

        </div>

      </section>

      {/* ================= PROPERTY CATEGORIES ================= */}

      <section className="max-w-7xl mx-auto px-6 py-16 lg:py-20">

        <div className="mb-9">

          <p className="text-blue-600 font-semibold text-sm mb-2">
            EXPLORE PROPERTIES
          </p>

          <h2 className="text-3xl md:text-4xl font-bold text-slate-900">
            Find a space that suits you
          </h2>

          <p className="text-slate-500 mt-3">
            Explore different property categories based on your needs.
          </p>

        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">

          {categories.map(category => {

            const Icon = category.icon

            return (

              <Link
                key={category.type}
                to={`/properties?category=${encodeURIComponent(category.type)}`}
                className="group bg-white border border-slate-200 rounded-2xl p-6 hover:border-blue-300 hover:shadow-lg transition-all"
              >

                <div className={`w-14 h-14 rounded-xl flex items-center justify-center mb-5 ${category.color}`}>

                  <Icon size={28}/>

                </div>

                <h3 className="text-lg font-semibold text-slate-900">
                  {category.title}
                </h3>

                <p className="text-sm text-slate-500 mt-2 leading-relaxed">
                  {category.description}
                </p>

                <div className="flex items-center gap-2 text-blue-600 text-sm font-semibold mt-5">

                  Explore

                  <ArrowRight
                    size={16}
                    className="group-hover:translate-x-1 transition-transform"
                  />

                </div>

              </Link>

            )

          })}

        </div>

      </section>

      {/* ================= FEATURED PROPERTIES ================= */}

      <section className="bg-white border-y border-slate-200">

        <div className="max-w-7xl mx-auto px-6 py-16 lg:py-20">

          <div className="flex flex-wrap justify-between items-end gap-4 mb-9">

            <div>

              <p className="text-blue-600 font-semibold text-sm mb-2">
                DISCOVER YOUR NEXT PROPERTY
              </p>

              <h2 className="text-3xl md:text-4xl font-bold text-slate-900">
                Featured properties
              </h2>

              <p className="text-slate-500 mt-3">
                Explore sample properties across popular locations.
              </p>

            </div>

            <Link
              to="/properties"
              className="flex items-center gap-2 border border-slate-300 bg-white text-slate-900 rounded-xl px-5 py-3 font-semibold hover:bg-slate-50"
            >

              View all properties

              <ArrowRight size={18}/>

            </Link>

          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

            {properties.slice(0, 3).map(property => (

              <PropertyCard
                key={property.id}
                property={property}
              />

            ))}

          </div>

          <p className="text-xs text-slate-500 mt-6">

            Prototype notice: Property listings currently use
            fictional demonstration data.

          </p>

        </div>

      </section>

      {/* ================= BUILT-IN AI AGENT ================= */}

      <section className="bg-slate-950">

        <div className="max-w-7xl mx-auto px-6 py-20">

          <div className="grid lg:grid-cols-2 gap-12 items-center">

            <div>

              <div className="inline-flex items-center gap-2 bg-blue-500/15 border border-blue-400/20 text-blue-300 px-4 py-2 rounded-full mb-6">

                <Bot size={18}/>

                <span className="text-sm font-medium">
                  MEET YOUR DIGITAL BROKER
                </span>

              </div>

              <h2 className="text-4xl md:text-5xl font-bold text-white leading-tight">

                One intelligent assistant.

                <span className="block text-blue-300 mt-2">
                  No mandatory middleman.
                </span>

              </h2>

              <p className="text-slate-300 mt-6 text-lg leading-relaxed">

                EstatePilot AI is designed to handle repetitive
                property discovery, communication and follow-up
                activities traditionally performed by brokers.

              </p>

              <p className="text-slate-400 mt-4 leading-relaxed">

                Buyers and owners remain in control of pricing,
                property confirmations, negotiations and final
                agreements.

              </p>

              <Link
                to="/ai-search"
                className="inline-flex items-center gap-3 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3.5 rounded-xl font-semibold mt-8"
              >

                <Sparkles size={20}/>

                Explore AI Assistant

                <ArrowRight size={18}/>

              </Link>

            </div>

            {/* Illustrative AI Conversation */}

            <div className="bg-white rounded-3xl shadow-2xl overflow-hidden">

              <div className="bg-slate-900 p-5 flex items-center gap-3">

                <div className="bg-blue-600 text-white p-3 rounded-xl">

                  <Bot size={26}/>

                </div>

                <div>

                  <h3 className="text-white font-semibold">
                    EstatePilot AI
                  </h3>

                  <p className="text-slate-300 text-xs mt-1">
                    Property intelligence assistant
                  </p>

                </div>

              </div>

              <div className="p-5 space-y-5 bg-slate-50">

                <div className="flex justify-end">

                  <div className="bg-blue-600 text-white rounded-2xl rounded-tr-sm px-4 py-3 max-w-[85%] text-sm leading-relaxed">

                    Find me a 2BHK apartment in Gachibowli
                    under ₹30,000 per month with parking.

                  </div>

                </div>

                <div className="flex items-start gap-3">

                  <div className="bg-blue-100 text-blue-600 rounded-lg p-2 shrink-0">

                    <Bot size={20}/>

                  </div>

                  <div className="bg-white border border-slate-200 rounded-2xl rounded-tl-sm p-4 flex-1">

                    <p className="text-slate-700 text-sm leading-relaxed">

                      I found a matching property in our
                      demonstration inventory.

                    </p>

                    <div className="border border-slate-200 rounded-xl p-4 mt-3">

                      <p className="font-semibold text-slate-900">
                        Modern 2BHK Apartment
                      </p>

                      <p className="text-sm text-slate-500 mt-1">
                        Gachibowli, Hyderabad
                      </p>

                      <p className="text-blue-600 font-bold text-lg mt-2">
                        ₹23,000/month
                      </p>

                      <div className="flex flex-wrap gap-2 mt-3">

                        <span className="bg-emerald-50 text-emerald-700 rounded-full px-3 py-1 text-xs">
                          Within budget
                        </span>

                        <span className="bg-blue-50 text-blue-700 rounded-full px-3 py-1 text-xs">
                          Parking listed
                        </span>

                      </div>

                    </div>

                    <p className="text-xs text-slate-500 mt-3 leading-relaxed">

                      Current availability and property details
                      should be confirmed with the owner.

                    </p>

                  </div>

                </div>

                <Link
                  to="/property/1"
                  className="flex justify-center items-center gap-2 bg-slate-900 text-white rounded-xl py-3 font-medium"
                >

                  View Property

                  <ChevronRight size={18}/>

                </Link>

                <p className="text-center text-xs text-slate-500">

                  Illustrative AI conversation · Demo data

                </p>

              </div>

            </div>

          </div>

        </div>

      </section>

      {/* ================= AI FEATURES ================= */}

      <section className="max-w-7xl mx-auto px-6 py-16 lg:py-20">

        <div className="text-center max-w-3xl mx-auto mb-12">

          <p className="text-blue-600 font-semibold text-sm mb-3">
            INTELLIGENT REAL ESTATE
          </p>

          <h2 className="text-3xl md:text-4xl font-bold text-slate-900">

            Everything you need, powered by AI

          </h2>

          <p className="text-slate-500 mt-4 leading-relaxed">

            Our digital property assistant is designed to simplify
            the entire property discovery and enquiry experience.

          </p>

        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

          {aiFeatures.map(feature => {

            const Icon = feature.icon

            return (

              <div
                key={feature.title}
                className="bg-white border border-slate-200 rounded-2xl p-7 hover:shadow-lg hover:border-blue-200 transition-all"
              >

                <div className="bg-blue-50 text-blue-600 w-14 h-14 flex items-center justify-center rounded-xl mb-5">

                  <Icon size={27}/>

                </div>

                <h3 className="font-semibold text-lg text-slate-900">

                  {feature.title}

                </h3>

                <p className="text-sm text-slate-500 mt-3 leading-relaxed">

                  {feature.description}

                </p>

              </div>

            )

          })}

        </div>

      </section>

      {/* ================= HOW IT WORKS ================= */}

      <section className="bg-white border-y border-slate-200">

        <div className="max-w-7xl mx-auto px-6 py-16 lg:py-20">

          <div className="text-center mb-12">

            <p className="text-blue-600 font-semibold text-sm mb-3">
              SIMPLE AND INTELLIGENT
            </p>

            <h2 className="text-3xl md:text-4xl font-bold text-slate-900">
              How EstatePilot AI works
            </h2>

            <p className="text-slate-500 mt-4">
              From property discovery to direct owner communication.
            </p>

          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-7">

            {steps.map(step => {

              const Icon = step.icon

              return (

                <div
                  key={step.number}
                  className="relative bg-slate-50 border border-slate-200 rounded-2xl p-6"
                >

                  <span className="absolute top-4 right-5 text-4xl font-bold text-slate-200">

                    {step.number}

                  </span>

                  <div className="bg-blue-600 text-white rounded-xl w-12 h-12 flex items-center justify-center mb-5">

                    <Icon size={25}/>

                  </div>

                  <h3 className="text-lg font-semibold text-slate-900">

                    {step.title}

                  </h3>

                  <p className="text-sm text-slate-500 leading-relaxed mt-3">

                    {step.description}

                  </p>

                </div>

              )

            })}

          </div>

        </div>

      </section>

      {/* ================= BUYER AND OWNER PORTALS ================= */}

      <section className="max-w-7xl mx-auto px-6 py-16 lg:py-20">

        <div className="text-center mb-10">

          <p className="text-blue-600 font-semibold text-sm mb-3">
            BUILT FOR EVERYONE
          </p>

          <h2 className="text-3xl md:text-4xl font-bold text-slate-900">
            Your property journey starts here
          </h2>

          <p className="text-slate-500 mt-4">

            Two types of users. One intelligent AI assistant.

          </p>

        </div>

        <div className="grid md:grid-cols-2 gap-6">

          {/* Buyer Portal */}

          <div className="bg-white border border-slate-200 rounded-3xl p-8 lg:p-10">

            <div className="bg-blue-50 text-blue-600 rounded-2xl w-16 h-16 flex items-center justify-center mb-6">

              <Search size={32}/>

            </div>

            <h3 className="text-2xl font-bold text-slate-900">
              For Buyers & Tenants
            </h3>

            <p className="text-slate-500 mt-3 leading-relaxed">

              Find your ideal property with intelligent recommendations
              and direct access to property owners.

            </p>

            <div className="space-y-4 mt-7">

              {[
                'AI-powered property discovery',
                'Compare properties and prices',
                'Connect directly with owners',
                'Smart negotiation assistance',
                'Track enquiries and property visits'
              ].map(item => (

                <div
                  key={item}
                  className="flex items-center gap-3"
                >

                  <CheckCircle2
                    size={19}
                    className="text-emerald-600 shrink-0"
                  />

                  <span className="text-sm text-slate-700">

                    {item}

                  </span>

                </div>

              ))}

            </div>

            <Link
              to="/buyer?demo=true"
              className="mt-8 flex justify-center items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl py-3.5 font-semibold"
            >

              Explore Buyer Dashboard

              <ArrowRight size={18}/>

            </Link>

          </div>

          {/* Owner Portal */}

          <div className="bg-slate-900 rounded-3xl p-8 lg:p-10">

            <div className="bg-white/10 text-blue-300 rounded-2xl w-16 h-16 flex items-center justify-center mb-6">

              <House size={32}/>

            </div>

            <h3 className="text-2xl font-bold text-white">

              For Property Owners

            </h3>

            <p className="text-slate-300 mt-3 leading-relaxed">

              Sell or rent your properties directly while EstatePilot AI
              assists with repetitive sales and communication tasks.

            </p>

            <div className="space-y-4 mt-7">

              {[
                'AI-assisted property listing',
                'Manage incoming buyer enquiries',
                'Generate intelligent reply drafts',
                'Approve replies before sending',
                'Control negotiation and follow-ups'
              ].map(item => (

                <div
                  key={item}
                  className="flex items-center gap-3"
                >

                  <CheckCircle2
                    size={19}
                    className="text-emerald-400 shrink-0"
                  />

                  <span className="text-sm text-slate-200">

                    {item}

                  </span>

                </div>

              ))}

            </div>

            <Link
              to="/owner?demo=true"
              className="mt-8 flex justify-center items-center gap-2 bg-white hover:bg-slate-100 text-slate-900 rounded-xl py-3.5 font-semibold"
            >

              Explore Owner Dashboard

              <ArrowRight size={18}/>

            </Link>

          </div>

        </div>

      </section>

      {/* ================= TRUST AND SAFETY ================= */}

      <section className="bg-blue-50 border-y border-blue-100">

        <div className="max-w-7xl mx-auto px-6 py-14">

          <div className="grid lg:grid-cols-2 gap-10 items-center">

            <div>

              <div className="bg-white text-blue-600 rounded-xl w-14 h-14 flex items-center justify-center mb-5">

                <ShieldCheck size={30}/>

              </div>

              <h2 className="text-3xl font-bold text-slate-900">

                Intelligent assistance.
                <br/>
                Your decisions.

              </h2>

              <p className="text-slate-600 mt-4 leading-relaxed">

                EstatePilot AI is designed to assist rather than
                make unauthorized commitments. Buyers and owners
                retain control over important property decisions.

              </p>

            </div>

            <div className="grid sm:grid-cols-2 gap-4">

              {[
                {
                  icon: ShieldCheck,
                  title: 'Evidence awareness',
                  description: 'Missing details are flagged for confirmation.'
                },
                {
                  icon: Handshake,
                  title: 'Permission-based negotiation',
                  description: 'Owners decide whether negotiation is allowed.'
                },
                {
                  icon: Users,
                  title: 'Human approval',
                  description: 'Owners review AI-drafted commitments and replies.'
                },
                {
                  icon: CalendarDays,
                  title: 'Transparent tracking',
                  description: 'Follow the progress of your property enquiries.'
                }
              ].map(item => {

                const Icon = item.icon

                return (

                  <div
                    key={item.title}
                    className="bg-white border border-blue-100 rounded-xl p-5"
                  >

                    <Icon
                      size={24}
                      className="text-blue-600 mb-3"
                    />

                    <h3 className="font-semibold text-slate-900 text-sm">

                      {item.title}

                    </h3>

                    <p className="text-xs text-slate-500 mt-2 leading-relaxed">

                      {item.description}

                    </p>

                  </div>

                )

              })}

            </div>

          </div>

        </div>

      </section>

      {/* ================= FINAL CTA ================= */}

      <section className="max-w-7xl mx-auto px-6 py-16 lg:py-20">

        <div className="relative overflow-hidden bg-blue-600 rounded-3xl px-7 py-14 lg:p-16 text-center">

          <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-white/5"/>

          <div className="absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-white/5"/>

          <div className="relative">

            <Bot size={48} className="text-white mx-auto mb-5"/>

            <h2 className="text-3xl md:text-5xl font-bold text-white">

              A smarter way to real estate.

            </h2>

            <p className="text-blue-100 max-w-2xl mx-auto mt-5 leading-relaxed">

              Discover properties, connect directly with owners
              and experience the convenience of intelligent
              property assistance.

            </p>

            <div className="flex flex-wrap justify-center gap-4 mt-8">

              <Link
                to="/register"
                className="flex items-center justify-center gap-2 bg-white text-blue-700 hover:bg-blue-50 px-7 py-3.5 rounded-xl font-semibold"
              >

                Create Free Account

                <ArrowRight size={18}/>

              </Link>

              <Link
                to="/ai-search"
                className="flex items-center justify-center gap-2 border border-white/50 bg-blue-700 hover:bg-blue-800 text-white px-7 py-3.5 rounded-xl font-semibold"
              >

                <Sparkles size={18}/>

                Try AI Assistant

              </Link>

            </div>

          </div>

        </div>

      </section>

      {/* ================= FOOTER ================= */}

      <footer className="bg-slate-950 text-white">

        <div className="max-w-7xl mx-auto px-6 py-12">

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">

            <div>

              <Link to="/" className="flex items-center gap-3">

                <div className="bg-blue-600 text-white p-2.5 rounded-xl">

                  <Building2 size={25}/>

                </div>

                <h3 className="text-xl font-bold text-white">

                  EstatePilot
                  <span className="text-blue-400"> AI</span>

                </h3>

              </Link>

              <p className="text-sm text-slate-400 mt-5 leading-relaxed">

                Your intelligent digital property broker.
                Connecting buyers and owners through AI-powered
                assistance.

              </p>

            </div>

            <div>

              <h4 className="font-semibold text-white mb-5">
                Explore
              </h4>

              <div className="space-y-3 text-sm">

                <Link
                  to="/properties?type=buy"
                  className="block text-slate-400 hover:text-white"
                >
                  Buy Properties
                </Link>

                <Link
                  to="/properties?type=rent"
                  className="block text-slate-400 hover:text-white"
                >
                  Rent Properties
                </Link>

                <Link
                  to="/add-property"
                  className="block text-slate-400 hover:text-white"
                >
                  Sell Properties
                </Link>

                <Link
                  to="/ai-search"
                  className="block text-slate-400 hover:text-white"
                >
                  AI Property Assistant
                </Link>

              </div>

            </div>

            <div>

              <h4 className="font-semibold text-white mb-5">
                Your Account
              </h4>

              <div className="space-y-3 text-sm">

                <Link
                  to="/buyer"
                  className="block text-slate-400 hover:text-white"
                >
                  Buyer Dashboard
                </Link>

                <Link
                  to="/owner"
                  className="block text-slate-400 hover:text-white"
                >
                  Owner Dashboard
                </Link>

                <Link
                  to="/saved-properties"
                  className="block text-slate-400 hover:text-white"
                >
                  Saved Properties
                </Link>

                <Link
                  to="/tracking"
                  className="block text-slate-400 hover:text-white"
                >
                  Track Enquiries
                </Link>

              </div>

            </div>

            <div>

              <h4 className="font-semibold text-white mb-5">
                Our Approach
              </h4>

              <div className="space-y-3 text-sm text-slate-400">

                <p>AI-powered assistance</p>

                <p>Direct buyer-owner connection</p>

                <p>Human-controlled decisions</p>

                <p>Transparent property information</p>

              </div>

            </div>

          </div>

          <div className="border-t border-slate-800 mt-10 pt-6 flex flex-col md:flex-row justify-between gap-4">

            <p className="text-sm text-slate-400">

              © 2026 EstatePilot AI. All rights reserved.

            </p>

            <p className="text-xs text-slate-500">

              Product prototype · Fictional property data ·
              AI features under development

            </p>

          </div>

        </div>

      </footer>

    </main>

  )
}
