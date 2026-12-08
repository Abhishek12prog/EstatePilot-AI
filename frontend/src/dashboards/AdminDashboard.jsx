import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

import {
    ShieldCheck,
    LayoutDashboard,
    Users,
    Building2,
    MessageSquare,
    Bot,
    Flag,
    History,
    Settings,
    LogOut,
    RefreshCw,
    Loader2,
    AlertCircle,
    CheckCircle,
    Search,
    Menu,
    X
} from "lucide-react";

import api from "../services/api";
import { supabase } from "../services/supabaseClient";


const navigation = [
    { name: "Overview", icon: LayoutDashboard },
    { name: "Users", icon: Users, endpoint: "users" },
    { name: "Properties", icon: Building2, endpoint: "properties" },
    { name: "Enquiries", icon: MessageSquare, endpoint: "enquiries" },
    { name: "Verification", icon: ShieldCheck, endpoint: "verification" },
    { name: "AI Monitoring", icon: Bot, endpoint: "ai-activity" },
    { name: "Reports", icon: Flag, endpoint: "reports" },
    { name: "Activity History", icon: History, endpoint: "ai-activity" },
    { name: "Settings", icon: Settings }
];


const metrics = [
    { label: "Total Users", key: "total_users", icon: Users },
    { label: "Total Properties", key: "total_properties", icon: Building2 },
    { label: "Published Listings", key: "published_properties", icon: CheckCircle },
    { label: "Total Enquiries", key: "total_enquiries", icon: MessageSquare },
    { label: "Pending Verification", key: "pending_verifications", icon: ShieldCheck },
    { label: "Recorded AI Activities", key: "ai_activities", icon: Bot },
    { label: "AI Failures", key: "ai_failures", icon: AlertCircle },
    { label: "Open Reports", key: "open_reports", icon: Flag }
];


function formatValue(key, value) {

    if (value === null || value === undefined) {
        return "Not available";
    }

    if (key === "price") {
        return "₹" + Number(value).toLocaleString("en-IN");
    }

    if (
        key.endsWith("_at") ||
        key === "created_at"
    ) {
        return new Date(value).toLocaleString("en-IN");
    }

    if (typeof value === "boolean") {
        return value ? "Yes" : "No";
    }

    return String(value).replaceAll("_", " ");
}


export default function AdminDashboard() {

    const navigate = useNavigate();

    const [authorized, setAuthorized] = useState(false);
    const [checking, setChecking] = useState(true);
    const [activeTab, setActiveTab] = useState("Overview");
    const [stats, setStats] = useState({});
    const [records, setRecords] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");
    const [mobileMenu, setMobileMenu] = useState(false);


    useEffect(() => {

        async function initialize() {

            try {

                const response = await api.get("/admin/overview");

                setStats(response.data);
                setAuthorized(true);

            } catch (err) {

                if ([401, 403].includes(err.response?.status)) {
                    navigate("/admin/login", { replace: true });
                } else {
                    setError("Unable to connect to the admin backend.");
                }

            } finally {

                setChecking(false);

            }
        }

        initialize();

    }, [navigate]);


    useEffect(() => {

        if (authorized) loadData();

    }, [activeTab, authorized]);


    async function loadData() {

        setLoading(true);
        setError("");
        setRecords([]);

        try {

            if (activeTab === "Overview") {

                const response = await api.get("/admin/overview");

                setStats(response.data);

            } else {

                const item = navigation.find(
                    item => item.name === activeTab
                );

                if (item?.endpoint) {

                    const response = await api.get(
                        `/admin/${item.endpoint}`
                    );

                    setRecords(response.data.records || []);
                }
            }

        } catch (err) {

            if ([401, 403].includes(err.response?.status)) {
                setAuthorized(false);
                navigate("/admin/login", { replace: true });
            } else {
                setError("Unable to retrieve records. Please retry.");
            }

        } finally {

            setLoading(false);

        }
    }


    async function signOut() {

        await supabase.auth.signOut();

        navigate("/admin/login", { replace: true });
    }


    const filteredRecords = records.filter(record =>
        JSON.stringify(record)
            .toLowerCase()
            .includes(search.toLowerCase())
    );

    const columns = records.length
        ? Object.keys(records[0])
        : [];


    if (checking) {

        return (
            <div className="flex min-h-screen items-center justify-center">
                <Loader2 size={40} className="animate-spin text-blue-600" />
            </div>
        );
    }


    if (!authorized) {

        return (
            <div className="flex min-h-screen flex-col items-center justify-center gap-4">
                <ShieldCheck size={45} className="text-slate-400" />
                <h2 className="text-xl font-bold">Admin access unavailable</h2>
                <p>{error}</p>
                <button
                    onClick={() => navigate("/admin/login")}
                    className="rounded-xl bg-blue-600 px-6 py-3 text-white"
                >
                    Return to login
                </button>
            </div>
        );
    }


    return (

        <div className="min-h-screen bg-slate-50">

            {mobileMenu && (
                <div
                    onClick={() => setMobileMenu(false)}
                    className="fixed inset-0 z-30 bg-black/50 lg:hidden"
                />
            )}

            <aside className={`
                fixed inset-y-0 left-0 z-40 flex w-64 flex-col
                bg-slate-950 p-4 text-white transition-transform
                lg:translate-x-0
                ${mobileMenu ? "translate-x-0" : "-translate-x-full"}
            `}>

                <div className="mb-8 flex items-center gap-3 px-2 py-4">

                    <div className="rounded-xl bg-blue-600 p-3">
                        <ShieldCheck size={25} />
                    </div>

                    <div className="flex-1">
                        <h1 className="font-bold">EstatePilot AI</h1>
                        <p className="text-xs text-slate-400">
                            Admin Console
                        </p>
                    </div>

                    <button
                        onClick={() => setMobileMenu(false)}
                        className="lg:hidden"
                    >
                        <X size={20} />
                    </button>

                </div>

                <p className="mb-3 px-3 text-xs uppercase text-slate-500">
                    Platform Management
                </p>

                <nav className="flex-1 space-y-1 overflow-y-auto">

                    {navigation.map(item => {

                        const Icon = item.icon;

                        return (
                            <button
                                key={item.name}
                                onClick={() => {
                                    setActiveTab(item.name);
                                    setSearch("");
                                    setMobileMenu(false);
                                }}
                                className={`
                                    flex w-full items-center gap-3
                                    rounded-xl px-4 py-3 text-left text-sm
                                    ${activeTab === item.name
                                        ? "bg-blue-600 text-white"
                                        : "text-slate-300 hover:bg-slate-800"}
                                `}
                            >
                                <Icon size={19} />
                                {item.name}
                            </button>
                        );
                    })}

                </nav>

                <div className="my-5 rounded-xl border border-slate-800 bg-slate-900 p-4">
                    <ShieldCheck className="text-blue-400" />
                    <p className="mt-2 text-sm font-semibold">
                        Administrator Access
                    </p>
                    <p className="mt-2 text-xs text-slate-400">
                        Monitor and manage the EstatePilot platform.
                    </p>
                </div>

                <button
                    onClick={signOut}
                    className="flex items-center gap-3 px-4 py-3 text-sm text-slate-300"
                >
                    <LogOut size={19} />
                    Sign out
                </button>

            </aside>


            <main className="lg:ml-64">

                <header className="flex items-center justify-between border-b border-slate-200 bg-white px-6 py-5">

                    <div className="flex items-center gap-3">

                        <button
                            onClick={() => setMobileMenu(true)}
                            className="lg:hidden"
                        >
                            <Menu />
                        </button>

                        <div>
                            <h2 className="text-xl font-bold text-slate-900">
                                {activeTab}
                            </h2>
                            <p className="text-sm text-slate-500">
                                EstatePilot Platform Administration
                            </p>
                        </div>

                    </div>

                    <div className="flex items-center gap-2 rounded-xl bg-blue-50 px-4 py-3 text-sm font-medium text-blue-700">
                        <ShieldCheck size={18} />
                        Admin
                    </div>

                </header>


                <div className="space-y-6 p-6">

                    {error && (
                        <div className="rounded-xl bg-red-50 p-4 text-red-700">
                            {error}
                        </div>
                    )}


                    {activeTab === "Overview" && (

                        <>

                            <div className="rounded-2xl bg-slate-900 p-8 text-white">

                                <p className="text-sm text-blue-300">
                                    ESTATEPILOT ADMIN CONSOLE
                                </p>

                                <h1 className="mt-3 text-3xl font-bold">
                                    Welcome, Administrator
                                </h1>

                                <p className="mt-3 max-w-xl text-slate-300">
                                    Monitor users, property listings,
                                    buyer enquiries and AI operations
                                    from one secure workspace.
                                </p>

                                <button
                                    onClick={loadData}
                                    disabled={loading}
                                    className="mt-6 flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3"
                                >
                                    <RefreshCw
                                        size={17}
                                        className={loading ? "animate-spin" : ""}
                                    />
                                    Refresh statistics
                                </button>

                            </div>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

                                {metrics.map(metric => {

                                    const Icon = metric.icon;

                                    return (

                                        <div
                                            key={metric.key}
                                            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
                                        >

                                            <div className="inline-flex rounded-xl bg-blue-50 p-3 text-blue-600">
                                                <Icon size={23} />
                                            </div>

                                            <p className="mt-4 text-sm text-slate-500">
                                                {metric.label}
                                            </p>

                                            <h3 className="mt-2 text-3xl font-bold text-slate-900">
                                                {stats[metric.key] ?? "—"}
                                            </h3>

                                        </div>
                                    );
                                })}

                            </div>

                            <div className="rounded-2xl border border-slate-200 bg-white p-6">

                                <h3 className="text-lg font-bold">
                                    Platform Connections
                                </h3>

                                <div className="mt-5 flex items-center gap-3 text-sm">
                                    <CheckCircle className="text-emerald-600" size={20} />
                                    Admin authorization verified
                                </div>

                                <div className="mt-4 flex items-center gap-3 text-sm">
                                    <CheckCircle className="text-emerald-600" size={20} />
                                    Database statistics retrieved
                                </div>

                                <p className="mt-5 text-sm text-slate-500">
                                    AI activity counts reflect recorded logs.
                                    They do not represent all API requests
                                    unless logging is enabled.
                                </p>

                            </div>

                        </>
                    )}


                    {activeTab !== "Overview" &&
                     activeTab !== "Settings" && (

                        <div className="rounded-2xl border border-slate-200 bg-white p-6">

                            <div className="flex flex-wrap items-center justify-between gap-4">

                                <div>
                                    <h3 className="text-xl font-bold">
                                        {activeTab}
                                    </h3>

                                    <p className="mt-1 text-sm text-slate-500">
                                        {filteredRecords.length} records displayed
                                    </p>
                                </div>

                                <button
                                    onClick={loadData}
                                    disabled={loading}
                                    className="flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm"
                                >
                                    <RefreshCw size={17} />
                                    Refresh
                                </button>

                            </div>

                            <div className="my-5 flex items-center gap-3 rounded-xl border border-slate-200 px-4">
                                <Search size={19} className="text-slate-400" />

                                <input
                                    value={search}
                                    onChange={e => setSearch(e.target.value)}
                                    placeholder="Search records..."
                                    className="w-full py-3 outline-none"
                                />
                            </div>

                            {loading ? (

                                <div className="p-12 text-center">
                                    <Loader2 className="mx-auto animate-spin text-blue-600" size={35} />
                                </div>

                            ) : filteredRecords.length === 0 ? (

                                <div className="p-12 text-center text-slate-500">
                                    {error ? "Records unavailable" : "No records found"}
                                </div>

                            ) : (

                                <div className="overflow-x-auto">

                                    <table className="w-full text-left text-sm">

                                        <thead className="bg-slate-100">

                                            <tr>

                                                {columns.map(column => (
                                                    <th
                                                        key={column}
                                                        className="whitespace-nowrap px-4 py-4 capitalize"
                                                    >
                                                        {column.replaceAll("_", " ")}
                                                    </th>
                                                ))}

                                            </tr>

                                        </thead>

                                        <tbody>

                                            {filteredRecords.map((record, index) => (

                                                <tr
                                                    key={record.id || index}
                                                    className="border-b border-slate-100 hover:bg-slate-50"
                                                >

                                                    {columns.map(column => (

                                                        <td
                                                            key={column}
                                                            className="max-w-xs break-words px-4 py-4 text-slate-700"
                                                        >

                                                            {column === "status" ? (

                                                                <span className="rounded-full bg-blue-50 px-3 py-1 text-xs capitalize text-blue-700">
                                                                    {formatValue(column, record[column])}
                                                                </span>

                                                            ) : (

                                                                formatValue(column, record[column])

                                                            )}

                                                        </td>

                                                    ))}

                                                </tr>

                                            ))}

                                        </tbody>

                                    </table>

                                </div>

                            )}

                        </div>
                    )}


                    {activeTab === "Settings" && (

                        <div className="rounded-2xl border border-slate-200 bg-white p-6">

                            <h3 className="text-xl font-bold">
                                Administrator Settings
                            </h3>

                            <p className="mt-4 text-sm text-slate-500">
                                Administrator permissions are managed securely
                                through Supabase.
                            </p>

                            <div className="mt-6 space-y-4">

                                {[
                                    "Restricted administrator access",
                                    "Backend authorization enabled",
                                    "Public admin registration disabled",
                                    "Read-only monitoring enabled"
                                ].map(item => (

                                    <div key={item} className="flex items-center gap-3">
                                        <CheckCircle size={20} className="text-emerald-600" />
                                        <span className="text-sm">{item}</span>
                                    </div>

                                ))}

                            </div>

                            <button
                                onClick={signOut}
                                className="mt-8 rounded-xl bg-red-600 px-5 py-3 text-white"
                            >
                                Sign out
                            </button>

                        </div>

                    )}

                </div>

            </main>

        </div>
    );
}
