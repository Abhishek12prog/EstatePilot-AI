import { useState, useEffect } from "react";
import {
    MessageSquare,
    RefreshCw,
    Loader2,
    AlertCircle,
    Clock,
    Building2,
    Bot
} from "lucide-react";

import enquiryService from "../../services/enquiryService";
import propertyService from "../../services/propertyService";

export default function LiveEnquiries({
    onSelectEnquiry
}) {
    const [enquiries, setEnquiries] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    async function loadEnquiries() {
        setLoading(true);
        setError("");

        try {
            const result =
                await enquiryService.getOwnerEnquiries();

            const records = result.enquiries || [];

            const enriched = await Promise.all(
                records.map(async enquiry => {
                    try {
                        const response =
                            await propertyService.getPropertyById(
                                enquiry.property_id
                            );

                        return {
                            ...enquiry,
                            property:
                                response.property || response
                        };
                    } catch {
                        return {
                            ...enquiry,
                            property: null
                        };
                    }
                })
            );

            setEnquiries(enriched);

        } catch (err) {
            setError(
                "Unable to load enquiries. Please try again."
            );
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadEnquiries();
    }, []);

    function formatStatus(status) {
        return String(status || "submitted")
            .replaceAll("_", " ");
    }

    function formatDate(date) {
        return new Date(date).toLocaleString("en-IN");
    }

    return (
        <section className="space-y-5">

            <div className="flex flex-wrap items-center justify-between gap-3">

                <div>
                    <h2 className="text-2xl font-bold text-slate-900">
                        Buyer Enquiries
                    </h2>

                    <p className="mt-1 text-sm text-slate-500">
                        Manage actual enquiries received
                        for your properties.
                    </p>
                </div>

                <button
                    onClick={loadEnquiries}
                    disabled={loading}
                    className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700"
                >
                    <RefreshCw
                        size={17}
                        className={loading ? "animate-spin" : ""}
                    />
                    Refresh
                </button>

            </div>

            {loading && (
                <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
                    <Loader2
                        size={35}
                        className="mx-auto animate-spin text-blue-600"
                    />
                    <p className="mt-4 text-slate-500">
                        Loading buyer enquiries...
                    </p>
                </div>
            )}

            {error && (
                <div className="flex items-center gap-3 rounded-xl bg-red-50 p-4 text-red-700">
                    <AlertCircle size={20} />
                    {error}
                </div>
            )}

            {!loading && !error && enquiries.length === 0 && (
                <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">

                    <MessageSquare
                        size={48}
                        className="mx-auto text-slate-300"
                    />

                    <h3 className="mt-4 text-xl font-bold">
                        No enquiries yet
                    </h3>

                    <p className="mt-2 text-slate-500">
                        When a buyer enquires about your
                        property, their message will appear here.
                    </p>

                </div>
            )}

            {!loading && !error && enquiries.map(enquiry => (

                <article
                    key={enquiry.id}
                    className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
                >

                    <div className="flex flex-wrap items-center justify-between gap-3">

                        <div className="flex items-center gap-3">

                            <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                                <Building2 size={24} />
                            </div>

                            <div>
                                <h3 className="font-bold text-slate-900">
                                    {enquiry.property?.title ||
                                        "Property enquiry"}
                                </h3>

                                <p className="text-sm text-slate-500">
                                    {[
                                        enquiry.property?.locality,
                                        enquiry.property?.city
                                    ].filter(Boolean).join(", ")}
                                </p>
                            </div>

                        </div>

                        <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-medium capitalize text-blue-700">
                            {formatStatus(enquiry.status)}
                        </span>

                    </div>

                    <div className="mt-5 rounded-xl bg-slate-50 p-4">

                        <p className="mb-2 text-xs font-semibold uppercase text-slate-500">
                            Buyer message
                        </p>

                        <p className="whitespace-pre-wrap text-sm leading-7 text-slate-800">
                            {enquiry.message}
                        </p>

                    </div>

                    <div className="mt-5 flex flex-wrap items-center justify-between gap-3">

                        <span className="flex items-center gap-2 text-xs text-slate-500">
                            <Clock size={15} />
                            {formatDate(enquiry.created_at)}
                        </span>

                        {onSelectEnquiry && (
                            <button
                                onClick={() => onSelectEnquiry(enquiry)}
                                className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
                            >
                                <Bot size={18} />
                                Open AI Copilot
                            </button>
                        )}

                    </div>

                </article>

            ))}

        </section>
    );
}
