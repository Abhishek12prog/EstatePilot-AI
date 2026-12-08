import { useState, useRef, useEffect } from "react";
import { Link } from "react-router-dom";

import {
    Bot,
    Sparkles,
    Send,
    User,
    MapPin,
    BedDouble,
    ArrowUpRight,
    Loader2,
    AlertCircle,
    RefreshCw,
    ShieldCheck,
    Building2,
    Search
} from "lucide-react";

import aiService from "../services/aiService";

const suggestions = [
    "Find a 2BHK in Gachibowli under ₹25,000 for rent",
    "Show me villas in Kokapet under ₹2 crore",
    "Find apartments in Hyderabad with parking",
    "Show me commercial properties for rent"
];

const welcome = {
    role: "ai",
    text: "Hello! I am your personal EstatePilot AI Broker. Are you looking for an apartment, villa, plot or commercial property? Tell me what you need, and I will guide you step by step.",
    properties: []
};

function formatPrice(property) {
    const price = Number(property.price);

    return "₹" + price.toLocaleString("en-IN")
        + (property.listing_type === "rent" ? "/month" : "");
}

function ResultCard({ property }) {
    return (
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
            <div className="flex items-start justify-between gap-3">
                <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                    <Building2 size={23} />
                </div>

                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs uppercase text-slate-600">
                    {property.listing_type}
                </span>
            </div>

            <h3 className="mt-4 font-semibold text-slate-900">
                {property.title}
            </h3>

            <div className="mt-2 flex items-center gap-2 text-sm text-slate-500">
                <MapPin size={15} />
                {property.locality}, {property.city}
            </div>

            <div className="mt-3 text-xl font-bold text-blue-600">
                {formatPrice(property)}
            </div>

            <div className="mt-3 flex flex-wrap gap-2 text-xs text-slate-600">
                {property.bedrooms > 0 && (
                    <span className="flex items-center gap-1 rounded-lg bg-slate-100 px-2 py-1">
                        <BedDouble size={14} />
                        {property.bedrooms} BHK
                    </span>
                )}

                <span className="rounded-lg bg-slate-100 px-2 py-1">
                    Parking: {property.parking === "included"
                        ? "Included"
                        : property.parking === "not_included"
                        ? "Not included"
                        : property.parking === "not_applicable"
                        ? "Not applicable"
                        : "Unconfirmed"}
                </span>
            </div>

            <Link
                to={"/property/" + property.id}
                className="mt-4 flex items-center justify-between rounded-xl bg-slate-900 px-4 py-3 text-sm font-medium !text-white"
            >
                View property
                <ArrowUpRight size={16} />
            </Link>
        </div>
    );
}

export default function AIPropertySearch({ embedded = false, initialQuery = "" } = {}) {
    const [messages, setMessages] = useState([welcome]);
    const [input, setInput] = useState("");
    const [loading, setLoading] = useState(false);
    const [lastQuery, setLastQuery] = useState("");
    const [requirements, setRequirements] = useState({});
    const submittedInitialQuery = useRef("");

    useEffect(() => {
        const text = initialQuery.trim();

        if (text && submittedInitialQuery.current !== text) {
            submittedInitialQuery.current = text;
            sendMessage(text);
        }
    }, [initialQuery]);

    const bottomRef = useRef(null);
    const busyRef = useRef(false);

    useEffect(() => {
        bottomRef.current?.scrollIntoView({
            behavior: "smooth"
        });
    }, [messages, loading]);

    async function sendMessage(value) {
        const message = value.trim();

        if (!message || busyRef.current) return;

        busyRef.current = true;
        setLastQuery(message);
        setInput("");
        setLoading(true);

        setMessages(previous => [
            ...previous,
            { role: "user", text: message }
        ]);

        try {
            const result = await aiService.chat(
                message,
                requirements
            );

            setRequirements(
                result.requirements || requirements
            );

            setMessages(previous => [
                ...previous,
                {
                    role: "ai",
                    text: result.reply,
                    properties: result.properties || [],
                    externalResults: result.external_results || [],
                    model: result.model,
                    quickReplies: result.quick_replies || [],
                    stage: result.stage
                }
            ]);
        } catch (error) {
            const unauthorized =
                error.response?.status === 401;

            setMessages(previous => [
                ...previous,
                {
                    role: "error",
                    text: unauthorized
                        ? "Please sign in to use the AI Broker."
                        : "AI assistance is temporarily unavailable. Retry or continue with manual property search.",
                    unauthorized
                }
            ]);
        } finally {
            busyRef.current = false;
            setLoading(false);
        }
    }

    function resetChat() {
        if (busyRef.current) return;

        setMessages([welcome]);
        setRequirements({});
        submittedInitialQuery.current = "";
        setInput("");
        setLastQuery("");
    }

    return (
        <div className="min-h-screen bg-slate-50">

            <section className="bg-slate-950 px-5 py-12 text-white">
                <div className="mx-auto max-w-6xl">

                    <div className="flex items-center gap-2 text-sm text-blue-300">
                        <Sparkles size={17} />
                        AI-POWERED REAL ESTATE
                    </div>

                    <h1 className="mt-4 text-4xl font-bold md:text-5xl">
                        Your personal AI Broker
                    </h1>

                    <p className="mt-4 max-w-2xl text-slate-300">
                        Describe your ideal property.
                        EstatePilot searches published listings
                        and helps you discover relevant options.
                    </p>

                    <div className="mt-6 flex flex-wrap gap-3 text-sm">
                        <span className="rounded-full bg-white/10 px-4 py-2">
                            Powered by Gemini
                        </span>

                        <span className="flex items-center gap-2 rounded-full bg-white/10 px-4 py-2">
                            <ShieldCheck size={16} />
                            Live internet property discovery
                        </span>
                    </div>
                </div>
            </section>

            <main className="mx-auto grid max-w-6xl gap-6 px-4 py-8 lg:grid-cols-[280px_1fr]">

                <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-5">

                    {Object.values(requirements).some(value =>
                        Array.isArray(value) ? value.length > 0 : Boolean(value)
                    ) && (
                        <div className="mb-6 rounded-xl border border-blue-100 bg-blue-50 p-4">
                            <h3 className="font-bold text-slate-900">
                                Your requirements
                            </h3>

                            <div className="mt-3 space-y-3 text-sm">

                                {[
                                    ["Property", requirements.property_type],
                                    ["Purpose", requirements.listing_type],
                                    ["Location", requirements.location],
                                    ["Budget", typeof requirements.budget === "number"
                                        ? "₹" + requirements.budget.toLocaleString("en-IN")
                                          + (requirements.listing_type === "rent" ? "/month" : "")
                                        : requirements.budget],
                                    ["Bedrooms", requirements.bedrooms],
                                    ["Parking", requirements.parking],
                                    ["Furnishing", requirements.furnishing],
                                    ["Amenities", requirements.amenities?.join(", ")]
                                ].map(([label, value]) => (
                                    <div key={label}>
                                        <p className="text-xs text-slate-500">
                                            {label}
                                        </p>
                                        <p className="font-medium capitalize text-slate-800">
                                            {value
                                                ? String(value).replaceAll("_", " ")
                                                : "Not specified"}
                                        </p>
                                    </div>
                                ))}
                            </div>

                            <button
                                disabled={loading}
                                onClick={resetChat}
                                className="mt-4 w-full rounded-lg border border-blue-200 bg-white p-2 text-sm text-blue-700"
                            >
                                Clear requirements
                            </button>
                        </div>
                    )}

                    <h2 className="font-bold text-slate-900">
                        Try asking
                    </h2>

                    <p className="mt-2 text-sm text-slate-500">
                        Select an example to begin.
                    </p>

                    <div className="mt-5 space-y-3">
                        {suggestions.map(suggestion => (
                            <button
                                key={suggestion}
                                disabled={loading}
                                onClick={() => sendMessage(suggestion)}
                                className="w-full rounded-xl border border-slate-200 p-3 text-left text-sm text-slate-700 hover:border-blue-400 hover:bg-blue-50 disabled:opacity-50"
                            >
                                {suggestion}
                            </button>
                        ))}
                    </div>

                    <div className="mt-6 rounded-xl bg-blue-50 p-4 text-xs leading-relaxed text-blue-800">
                        Property availability and parking
                        may require confirmation from the owner.
                        I remember your preferences throughout this conversation.
                    </div>

                    <Link
                        to="/properties"
                        className="mt-5 flex items-center gap-2 text-sm font-medium !text-blue-600"
                    >
                        <Search size={16} />
                        Manual property search
                    </Link>

                </aside>

                <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

                    <header className="flex items-center justify-between border-b border-slate-200 p-5">
                        <div className="flex items-center gap-3">
                            <div className="rounded-xl bg-blue-600 p-3 text-white">
                                <Bot size={24} />
                            </div>

                            <div>
                                <h2 className="font-bold">
                                    EstatePilot AI
                                </h2>
                                <p className="text-xs text-slate-500">
                                    Property search assistant
                                </p>
                            </div>
                        </div>

                        <button
                            disabled={loading}
                            onClick={resetChat}
                            className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm disabled:opacity-50"
                        >
                            <RefreshCw size={15} />
                            New chat
                        </button>
                    </header>

                    <div className="h-[520px] space-y-6 overflow-y-auto p-5">

                        {messages.map((message, index) => (
                            <div
                                key={index}
                                className={
                                    message.role === "user"
                                    ? "flex justify-end gap-3"
                                    : "flex gap-3"
                                }
                            >
                                {message.role !== "user" && (
                                    <div className="h-fit shrink-0 rounded-xl bg-blue-50 p-2 text-blue-600">
                                        {message.role === "error"
                                            ? <AlertCircle size={20} />
                                            : <Bot size={20} />}
                                    </div>
                                )}

                                <div className={
                                    message.role === "user"
                                    ? "max-w-[85%] rounded-2xl bg-blue-600 p-4 text-white"
                                    : "min-w-0 flex-1 rounded-2xl bg-slate-50 p-4 text-slate-800"
                                }>
                                    <p className="whitespace-pre-wrap text-sm leading-7">
                                        {message.text}
                                    </p>

                                    {message.quickReplies?.length > 0 &&
                                      index === messages.length - 1 && (
                                        <div className="mt-4 flex flex-wrap gap-2">
                                            {message.quickReplies.map(option => (
                                                <button
                                                    key={option}
                                                    disabled={loading}
                                                    onClick={() => sendMessage(option)}
                                                    className="rounded-full border border-blue-200 bg-white px-4 py-2 text-sm font-medium text-blue-700 hover:bg-blue-100 disabled:opacity-50"
                                                >
                                                    {option}
                                                </button>
                                            ))}
                                        </div>
                                    )}

                                    {message.model && (
                                        <p className="mt-3 text-xs text-slate-400">
                                            AI-generated response
                                        </p>
                                    )}

                                    {message.properties?.length > 0 && (
                                        <div className="mt-4 grid gap-3 xl:grid-cols-2">
                                            {message.properties.map(property => (
                                                <ResultCard
                                                    key={property.id}
                                                    property={property}
                                                />
                                            ))}
                                        </div>
                                    )}

                                    {message.externalResults?.length > 0 && (
                                        <div className="mt-6 space-y-3">

                                            <h3 className="text-lg font-bold text-slate-900">
                                                Recommended properties
                                            </h3>

                                            <p className="text-xs text-slate-500">
                                                External results are not verified.
                                                Check price, availability and details
                                                on the original website.
                                            </p>

                                            {message.externalResults.map((result, index) => (
                                                <div
                                                    key={result.url}
                                                    className="rounded-xl border border-slate-200 bg-white p-4"
                                                >
                                                    <div className="flex flex-wrap items-center gap-2">
                                                        <span className="rounded-lg bg-blue-50 px-3 py-1 text-xs text-blue-700">
                                                            {result.source}
                                                        </span>

                                                        <span className="text-xs text-slate-500">
                                                            Advertised property
                                                        </span>
                                                    </div>

                                                    <h4 className="mt-3 font-semibold text-slate-900">
                                                        {index + 1}. {result.title}
                                                    </h4>

                                                    <p className="mt-2 text-sm leading-7 text-slate-600 whitespace-pre-line">
                                                        {result.description}
                                                    </p>

                                                    <p className="mt-2 text-xs text-slate-500">
                                                        Retrieved: {new Date(result.retrieved_at).toLocaleString()}
                                                    </p>

                                                    <a
                                                        href={result.url}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="mt-4 flex items-center justify-between rounded-xl bg-slate-900 px-4 py-3 text-sm font-medium !text-white"
                                                    >
                                                        View property source
                                                        <ArrowUpRight size={16} />
                                                    </a>
                                                </div>
                                            ))}
                                        </div>
                                    )}

                                    {message.role === "error" && (
                                        <div className="mt-4 flex flex-wrap gap-3">

                                            {message.unauthorized ? (
                                                <Link
                                                    to="/login"
                                                    className="font-medium !text-blue-600"
                                                >
                                                    Sign in
                                                </Link>
                                            ) : (
                                                <button
                                                    disabled={loading}
                                                    onClick={() => sendMessage(lastQuery)}
                                                    className="rounded-lg bg-blue-600 px-4 py-2 text-sm text-white"
                                                >
                                                    Retry
                                                </button>
                                            )}

                                            <Link
                                                to="/properties"
                                                className="rounded-lg border border-slate-300 px-4 py-2 text-sm"
                                            >
                                                Manual search
                                            </Link>
                                        </div>
                                    )}
                                </div>

                                {message.role === "user" && (
                                    <div className="h-fit shrink-0 rounded-xl bg-slate-100 p-2 text-slate-600">
                                        <User size={20} />
                                    </div>
                                )}
                            </div>
                        ))}

                        {loading && (
                            <div className="flex items-center gap-3 rounded-xl bg-blue-50 p-4 text-sm text-blue-700">
                                <Loader2
                                    size={20}
                                    className="animate-spin"
                                />
                                Understanding your requirements and finding suitable options...
                            </div>
                        )}

                        <div ref={bottomRef} />
                    </div>

                    <form
                        onSubmit={event => {
                            event.preventDefault();
                            sendMessage(input);
                        }}
                        className="border-t border-slate-200 p-4"
                    >
                        <div className="flex gap-3">

                            <input
                                value={input}
                                onChange={event => setInput(event.target.value)}
                                placeholder="Describe your ideal property..."
                                maxLength={2000}
                                disabled={loading}
                                className="min-w-0 flex-1 rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
                            />

                            <button
                                type="submit"
                                disabled={loading || !input.trim()}
                                className="rounded-xl bg-blue-600 px-5 text-white disabled:opacity-50"
                            >
                                <Send size={20} />
                            </button>
                        </div>

                        <p className="mt-3 text-center text-xs text-slate-400">
                            AI can make mistakes. Confirm important details with the property owner.
                        </p>
                    </form>
                </section>
            </main>
        </div>
    );
}
