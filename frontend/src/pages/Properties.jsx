import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import {
    Search,
    Building2,
    MapPin,
    BedDouble,
    Maximize,
    ArrowUpRight,
    Loader2,
    Globe,
    AlertCircle
} from "lucide-react";

import aiService from "../services/aiService";

export default function Properties() {

    const [params] = useSearchParams();

    const [location, setLocation] = useState("");
    const [listingType, setListingType] = useState(
        params.get("type") === "buy" ? "buy" : "rent"
    );

    const [propertyType, setPropertyType] = useState("");
    const [budget, setBudget] = useState("");
    const [bedrooms, setBedrooms] = useState("");

    const [properties, setProperties] = useState([]);
    const [loading, setLoading] = useState(false);
    const [searched, setSearched] = useState(false);
    const [error, setError] = useState("");
    const [summary, setSummary] = useState("");

    useEffect(() => {
        setListingType(
            params.get("type") === "buy" ? "buy" : "rent"
        );
        setProperties([]);
        setSearched(false);
        setSummary("");
        setError("");
    }, [params]);

    async function searchProperties(event) {

        event.preventDefault();

        if (loading) return;

        if (!location.trim()) {
            setError("Please enter a city or locality.");
            return;
        }

        setLoading(true);
        setError("");
        setSearched(true);
        setProperties([]);
        setSummary("");

        const query = [
            "Find individual real-world property listings",
            bedrooms ? `${bedrooms} BHK` : "",
            propertyType || "properties",
            listingType === "rent" ? "for rent" : "for sale",
            `in ${location.trim()}`,
            budget
                ? `within INR ${budget}${listingType === "rent" ? " per month" : ""}`
                : "",
            "Provide advertised prices, location, property details and original source links."
        ].filter(Boolean).join(" ");

        try {

            const result = await aiService.chat(query);

            const listings = (
                result.external_results || []
            ).filter(item =>
                item.result_type === "extracted_property"
            );

            setProperties(listings);
            setSummary(result.reply || "");

        } catch (err) {

            setError(
                err.response?.status === 401
                    ? "Please sign in to search properties."
                    : "Unable to search property websites. Please try again."
            );

        } finally {
            setLoading(false);
        }
    }

    const inputStyle =
        "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none focus:border-blue-500";

    return (

        <main className="min-h-screen bg-slate-50">

            <form onSubmit={searchProperties}>

                {/* HERO SECTION */}

                <section className="bg-[#080e20] px-6 py-16 text-white">

                    <div className="mx-auto max-w-6xl">

                        <p className="mb-3 text-sm font-semibold text-blue-400">
                            ESTATEPILOT MARKETPLACE
                        </p>

                        <h1 className="text-4xl font-bold md:text-5xl">
                            {listingType === "rent"
                                ? "Find your next rental home"
                                : "Find your dream property"}
                        </h1>

                        <p className="mt-4 text-slate-400">
                            Discover advertised properties across real estate websites.
                        </p>

                        <div className="mt-7 flex max-w-3xl flex-col gap-3 sm:flex-row">

                            <div className="flex flex-1 items-center gap-3 rounded-xl bg-white px-4 py-3">

                                <Search
                                    size={21}
                                    className="text-slate-400"
                                />

                                <input
                                    value={location}
                                    onChange={e => setLocation(e.target.value)}
                                    placeholder="Enter city or locality"
                                    className="w-full bg-transparent text-slate-900 outline-none"
                                    required
                                />

                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-7 py-4 font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
                            >
                                {loading
                                    ? <Loader2 className="animate-spin" size={20} />
                                    : <Search size={20} />}

                                Search Properties
                            </button>

                        </div>

                    </div>

                </section>

                {/* FILTERS */}

                <section className="mx-auto max-w-6xl px-5 py-8">

                    <div className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-5 md:grid-cols-4">

                        <select
                            value={listingType}
                            onChange={e => setListingType(e.target.value)}
                            className={inputStyle}
                        >
                            <option value="rent">Rent</option>
                            <option value="buy">Buy</option>
                        </select>

                        <select
                            value={propertyType}
                            onChange={e => setPropertyType(e.target.value)}
                            className={inputStyle}
                        >
                            <option value="">All property types</option>
                            <option value="apartment">Apartment</option>
                            <option value="villa">Villa</option>
                            <option value="independent house">Independent House</option>
                            <option value="plot">Plot</option>
                            <option value="commercial property">Commercial</option>
                        </select>

                        <input
                            type="number"
                            min="1"
                            value={budget}
                            onChange={e => setBudget(e.target.value)}
                            placeholder="Maximum budget in INR"
                            className={inputStyle}
                        />

                        <select
                            value={bedrooms}
                            onChange={e => setBedrooms(e.target.value)}
                            className={inputStyle}
                        >
                            <option value="">Any bedrooms</option>
                            <option value="1">1 BHK</option>
                            <option value="2">2 BHK</option>
                            <option value="3">3 BHK</option>
                            <option value="4">4 BHK</option>
                            <option value="5">5 BHK</option>
                        </select>

                    </div>

                    {/* SEARCH STATUS */}

                    {error && (
                        <div className="mt-5 flex items-center gap-3 rounded-xl bg-red-50 p-4 text-red-700">
                            <AlertCircle size={20} />
                            {error}
                        </div>
                    )}

                    {loading && (

                        <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-12 text-center">

                            <Loader2
                                size={40}
                                className="mx-auto animate-spin text-blue-600"
                            />

                            <h2 className="mt-5 text-xl font-bold text-slate-900">
                                Searching real-world properties
                            </h2>

                            <p className="mt-2 text-slate-500">
                                Exploring property websites and extracting relevant listings.
                            </p>

                        </div>

                    )}

                    {!searched && !loading && (

                        <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-12 text-center">

                            <Globe
                                size={48}
                                className="mx-auto text-blue-500"
                            />

                            <h2 className="mt-5 text-xl font-bold">
                                Explore real-world properties
                            </h2>

                            <p className="mt-2 text-slate-500">
                                Enter a location, choose your filters and click Search Properties.
                            </p>

                        </div>

                    )}

                    {!loading && searched && !error && (

                        <>

                            <div className="my-7">

                                <h2 className="text-2xl font-bold text-slate-900">
                                    {properties.length} Property Results
                                </h2>

                                <p className="mt-2 text-sm text-slate-500">
                                    {summary}
                                </p>

                            </div>

                            {properties.length === 0 && (

                                <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">

                                    <Building2
                                        size={48}
                                        className="mx-auto text-slate-300"
                                    />

                                    <h3 className="mt-4 font-bold">
                                        No matching properties extracted
                                    </h3>

                                    <p className="mt-2 text-slate-500">
                                        Try another locality or adjust your budget.
                                    </p>

                                </div>

                            )}

                            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">

                                {properties.map((property, index) => (

                                    <article
                                        key={`${property.url}-${index}`}
                                        className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-lg"
                                    >

                                        {/* PROPERTY HEADER */}

                                        <div className="flex h-36 flex-col items-center justify-center bg-slate-100">

                                            <Building2
                                                size={44}
                                                className="text-slate-400"
                                            />

                                            <span className="mt-3 rounded-full bg-white px-3 py-1 text-xs text-slate-600">
                                                External property
                                            </span>

                                        </div>

                                        <div className="p-5">

                                            <p className="text-xs font-medium text-blue-600">
                                                {property.source}
                                            </p>

                                            <h3 className="mt-2 text-lg font-bold text-slate-900">
                                                {property.name || property.title}
                                            </h3>

                                            <div className="mt-2 flex items-center gap-2 text-sm text-slate-500">

                                                <MapPin size={16} />

                                                {property.location || "Location not specified"}

                                            </div>

                                            <div className="mt-4 text-2xl font-bold text-blue-600">

                                                {property.price != null
                                                    ? `₹${Number(property.price).toLocaleString("en-IN")}`
                                                    : "Price on request"}

                                                {property.listing_type === "rent" && (
                                                    <span className="text-sm font-normal text-slate-500">
                                                        /month
                                                    </span>
                                                )}

                                            </div>

                                            <div className="my-4 flex flex-wrap gap-4 border-y border-slate-100 py-4 text-sm text-slate-600">

                                                {property.bedrooms != null && (
                                                    <span className="flex items-center gap-2">
                                                        <BedDouble size={17} />
                                                        {property.bedrooms} BHK
                                                    </span>
                                                )}

                                                {property.area && (
                                                    <span className="flex items-center gap-2">
                                                        <Maximize size={17} />
                                                        {property.area}
                                                    </span>
                                                )}

                                            </div>

                                            <p className="text-sm text-slate-600">
                                                Furnishing: {property.furnishing || "Not specified"}
                                            </p>

                                            <p className="mt-2 text-sm text-slate-600">
                                                Parking: {property.parking || "Not specified"}
                                            </p>

                                            {property.deposit != null && (
                                                <p className="mt-2 text-sm text-slate-600">
                                                    Deposit: {property.deposit}
                                                </p>
                                            )}

                                            {Array.isArray(property.highlights) && (

                                                <div className="mt-4 flex flex-wrap gap-2">

                                                    {property.highlights.slice(0, 3).map((item, i) => (

                                                        <span
                                                            key={i}
                                                            className="rounded-lg bg-blue-50 px-3 py-1 text-xs text-blue-700"
                                                        >
                                                            {item}
                                                        </span>

                                                    ))}

                                                </div>

                                            )}

                                            <p className="mt-4 text-xs text-amber-700">
                                                Availability and price require confirmation.
                                            </p>

                                            <a
                                                href={property.url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="mt-5 flex items-center justify-between rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold !text-white"
                                            >

                                                View property source

                                                <ArrowUpRight size={17} />

                                            </a>

                                        </div>

                                    </article>

                                ))}

                            </div>

                        </>

                    )}

                </section>

            </form>

        </main>

    );
}