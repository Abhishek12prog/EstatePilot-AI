import { useEffect, useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";

import {
    Building2,
    Sparkles,
    Menu,
    X,
    UserCircle,
    LogOut,
    ArrowLeftRight,
    Plus
} from "lucide-react";

import { supabase } from "../../services/supabaseClient";

export default function Navbar() {

    const navigate = useNavigate();
    const location = useLocation();

    const [user, setUser] = useState(null);
    const [mobileMenu, setMobileMenu] = useState(false);
    const [loading, setLoading] = useState(true);

    const [workspace, setWorkspace] = useState(
        sessionStorage.getItem("estatepilot_workspace") || "buyer"
    );

    useEffect(() => {

        if (!supabase) {
            setLoading(false);
            return;
        }

        supabase.auth.getSession().then(({ data }) => {
            setUser(data.session?.user || null);
            setLoading(false);
        });

        const { data } = supabase.auth.onAuthStateChange(
            (event, session) => {
                setUser(session?.user || null);
                setLoading(false);
            }
        );

        return () => {
            data.subscription.unsubscribe();
        };

    }, []);

    useEffect(() => {

        setWorkspace(
            sessionStorage.getItem("estatepilot_workspace") || "buyer"
        );

        setMobileMenu(false);

    }, [location.pathname, location.search]);

    const switchWorkspace = () => {

        const nextWorkspace =
            workspace === "buyer" ? "owner" : "buyer";

        sessionStorage.setItem(
            "estatepilot_workspace",
            nextWorkspace
        );

        setWorkspace(nextWorkspace);
        setMobileMenu(false);

        navigate(
            nextWorkspace === "owner" ? "/owner" : "/buyer"
        );
    };

    const handleLogout = async () => {

        if (supabase) {
            const { error } = await supabase.auth.signOut();

            if (error) {
                alert("Unable to sign out. Please try again.");
                return;
            }
        }

        sessionStorage.removeItem("estatepilot_workspace");

        setUser(null);
        setWorkspace("buyer");
        setMobileMenu(false);

        navigate("/login");
    };

    const guestLinks = [
        { name: "Buy", path: "/properties?type=buy" },
        { name: "Rent", path: "/properties?type=rent" },
        { name: "AI Assistant", path: "/ai-search" }
    ];

    const buyerLinks = [
        { name: "Dashboard", path: "/buyer" },
        { name: "Buy", path: "/properties?type=buy" },
        { name: "Rent", path: "/properties?type=rent" },
        { name: "AI Broker", path: "/ai-search" },
        { name: "Saved Properties", path: "/saved-properties" }
    ];

    const sellerLinks = [
        { name: "Dashboard", path: "/owner" },
        { name: "Add Property", path: "/add-property" }
    ];

    const links = !user
        ? guestLinks
        : workspace === "owner"
        ? sellerLinks
        : buyerLinks;

    const fullName =
        user?.user_metadata?.full_name ||
        user?.email?.split("@")[0] ||
        "User";

    const firstName = fullName.split(" ")[0];

    const homePath = user
        ? workspace === "owner" ? "/owner" : "/buyer"
        : "/";

    return (

        <header className="sticky top-0 z-50 border-b border-slate-200 bg-white">

            <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">

                {/* LOGO */}

                <Link
                    to={homePath}
                    className="flex items-center gap-3"
                >

                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600 text-white">
                        <Building2 size={24} />
                    </div>

                    <div>
                        <h1 className="text-xl font-bold text-slate-900">
                            EstatePilot
                            <span className="text-blue-600"> AI</span>
                        </h1>

                        <p className="text-xs text-slate-500">
                            {!user
                                ? "Your intelligent property partner"
                                : workspace === "owner"
                                ? "Seller Workspace"
                                : "Buyer Workspace"}
                        </p>
                    </div>

                </Link>

                {/* DESKTOP NAVIGATION */}

                <nav className="hidden items-center gap-6 lg:flex">

                    {!loading && links.map((link) => (

                        <Link
                            key={link.path}
                            to={link.path}
                            className="flex items-center gap-2 text-sm font-medium text-slate-600 transition hover:text-blue-600"
                        >

                            {link.name.includes("AI") && (
                                <Sparkles size={16} />
                            )}

                            {link.name === "Add Property" && (
                                <Plus size={16} />
                            )}

                            {link.name}

                        </Link>

                    ))}

                </nav>

                {/* DESKTOP ACCOUNT ACTIONS */}

                <div className="hidden items-center gap-3 lg:flex">

                    {!loading && (

                        user ? (

                            <>

                                <button
                                    onClick={switchWorkspace}
                                    className="flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
                                >
                                    <ArrowLeftRight size={16} />

                                    {workspace === "buyer"
                                        ? "Switch to Seller"
                                        : "Switch to Buyer"}
                                </button>

                                <Link
                                    to={homePath}
                                    className="flex items-center gap-2 rounded-xl bg-blue-50 px-4 py-2.5 text-blue-700"
                                >
                                    <UserCircle size={20} />
                                    {firstName}
                                </Link>

                                <button
                                    onClick={handleLogout}
                                    title="Sign out"
                                    className="rounded-xl p-3 text-slate-500 hover:bg-red-50 hover:text-red-600"
                                >
                                    <LogOut size={19} />
                                </button>

                            </>

                        ) : (

                            <Link
                                to="/login"
                                className="rounded-xl bg-slate-900 px-6 py-3 text-sm font-semibold !text-white hover:bg-slate-800"
                            >
                                Get Started
                            </Link>

                        )

                    )}

                </div>

                {/* MOBILE MENU BUTTON */}

                <button
                    onClick={() => setMobileMenu(!mobileMenu)}
                    className="rounded-lg p-2 text-slate-700 lg:hidden"
                    aria-label="Toggle navigation"
                    aria-expanded={mobileMenu}
                >
                    {mobileMenu ? <X /> : <Menu />}
                </button>

            </div>

            {/* MOBILE NAVIGATION */}

            {mobileMenu && !loading && (

                <div className="space-y-3 border-t border-slate-200 bg-white p-5 lg:hidden">

                    {links.map((link) => (

                        <Link
                            key={link.path}
                            to={link.path}
                            onClick={() => setMobileMenu(false)}
                            className="block rounded-xl px-4 py-3 text-sm font-medium text-slate-700 hover:bg-blue-50 hover:text-blue-600"
                        >
                            {link.name}
                        </Link>

                    ))}

                    {user ? (

                        <>

                            <div className="flex items-center gap-3 border-t border-slate-200 pt-4">
                                <UserCircle size={24} />
                                <span>{firstName}</span>
                            </div>

                            <button
                                onClick={switchWorkspace}
                                className="flex w-full items-center gap-2 rounded-xl bg-blue-50 px-4 py-3 text-blue-700"
                            >
                                <ArrowLeftRight size={18} />

                                {workspace === "buyer"
                                    ? "Switch to Seller"
                                    : "Switch to Buyer"}
                            </button>

                            <button
                                onClick={handleLogout}
                                className="flex w-full items-center gap-2 rounded-xl bg-red-50 px-4 py-3 text-red-600"
                            >
                                <LogOut size={18} />
                                Sign out
                            </button>

                        </>

                    ) : (

                        <Link
                            to="/login"
                            className="block rounded-xl bg-slate-900 px-4 py-3 text-center !text-white"
                        >
                            Get Started
                        </Link>

                    )}

                </div>

            )}

        </header>

    );
}