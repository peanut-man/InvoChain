import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import invoiceService from '../features/invoices/invoiceService';

export default function Dashboard() {
    const navigate = useNavigate();
    const { user } = useSelector((state) => state.auth);
    const [summary, setSummary] = useState({
        incomingInvoicesCount: 0,
        outgoingInvoicesCount: 0,
        newInvoicesCount: 0,
        totalRevenue: 0,
        amountPayable: 0,
        totalAmountPaid: 0,
        pendingCount: 0,
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!user) {
            navigate('/login');
        } else {
            let active = true;

            invoiceService
                .getSummary()
                .then((data) => {
                    if (active) {
                        setSummary(data);
                    }
                })
                .catch(() => {
                    if (active) {
                        setSummary({
                            incomingInvoicesCount: 0,
                            outgoingInvoicesCount: 0,
                            newInvoicesCount: 0,
                            totalRevenue: 0,
                            amountPayable: 0,
                            totalAmountPaid: 0,
                            pendingCount: 0,
                        });
                    }
                })
                .finally(() => {
                    if (active) {
                        setLoading(false);
                    }
                });

            return () => {
                active = false;
            };
        };
    }, [user, navigate, dispatch]);

    if (loading) {
        return <div className="p-8 text-slate-500">Loading dashboard...</div>;
    }

    return (
        <div className="space-y-6">
            {/* Header & Business Profile */}
            <header className="bg-white shadow rounded-lg p-6">
                <div className="flex justify-between items-center">
                    <div>
                        <h1 className="text-3xl font-bold text-slate-900">
                            Welcome back, {user && user.name}
                        </h1>
                        <p className="mt-2 text-slate-600">
                            {user?.businessName ? user.businessName : 'Complete your profile'}
                            {user?.gstin && <span className="ml-4 text-sm bg-indigo-100 text-indigo-800 py-1 px-2 rounded-full font-mono">GSTIN: {user.gstin}</span>}
                        </p>
                    </div>
                    {/* Notification Icon */}
                    {summary.newInvoicesCount > 0 && (
                        <Link to="/invoices?filter=incoming" className="relative p-2 bg-indigo-50 rounded-full hover:bg-indigo-100 transition-colors">
                            <span className="absolute top-0 right-0 block h-3 w-3 rounded-full ring-2 ring-white bg-red-500"></span>
                            <svg className="h-6 w-6 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                            </svg>
                        </Link>
                    )}
                </div>
            </header>

            {/* Notification Alert */}
            {summary.newInvoicesCount > 0 && (
                <div className="bg-blue-50 border-l-4 border-blue-400 p-4">
                    <div className="flex">
                        <div className="flex-shrink-0">
                            <svg className="h-5 w-5 text-blue-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                            </svg>
                        </div>
                        <div className="ml-3">
                            <p className="text-sm text-blue-700">
                                You have {summary.newInvoicesCount} new invoice{summary.newInvoicesCount > 1 ? 's' : ''} waiting for action.
                                <Link to="/invoices" className="font-medium underline hover:text-blue-600 ml-1">View Invoices</Link>
                            </p>
                        </div>
                    </div>
                </div>
            )}

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {/* Stats Cards */}
                <div className="bg-white overflow-hidden shadow rounded-lg">
                    <div className="p-5">
                        <div className="flex items-center">
                            <div className="flex-shrink-0 bg-indigo-500 rounded-md p-3">
                                <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                                </svg>
                            </div>
                            <div className="ml-5 w-0 flex-1">
                                <dl>
                                    <dt className="text-sm font-medium text-slate-500 truncate">Sent Invoices</dt>
                                    <dd className="text-3xl font-semibold text-slate-900">{summary.outgoingInvoicesCount}</dd>
                                </dl>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="bg-white overflow-hidden shadow rounded-lg">
                    <div className="p-5">
                        <div className="flex items-center">
                            <div className="flex-shrink-0 bg-blue-500 rounded-md p-3">
                                <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16l-4-4m0 0l4-4m-4 4h18" />
                                </svg>
                            </div>
                            <div className="ml-5 w-0 flex-1">
                                <dl>
                                    <dt className="text-sm font-medium text-slate-500 truncate">Received Invoices</dt>
                                    <dd className="text-3xl font-semibold text-slate-900">{summary.incomingInvoicesCount}</dd>
                                </dl>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="bg-white overflow-hidden shadow rounded-lg">
                    <div className="p-5">
                        <div className="flex items-center">
                            <div className="flex-shrink-0 bg-yellow-500 rounded-md p-3">
                                <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                            </div>
                            <div className="ml-5 w-0 flex-1">
                                <dl>
                                    <dt className="text-sm font-medium text-slate-500 truncate">Pending Actions</dt>
                                    <dd className="text-3xl font-semibold text-slate-900">{summary.pendingCount}</dd>
                                </dl>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="bg-white overflow-hidden shadow rounded-lg">
                    <div className="p-5">
                        <div className="flex items-center">
                            <div className="flex-shrink-0 bg-green-500 rounded-md p-3">
                                <span className="text-white font-bold text-xl">₹</span>
                            </div>
                            <div className="ml-5 w-0 flex-1">
                                <dl>
                                    <dt className="text-sm font-medium text-slate-500 truncate">Total Revenue Collected</dt>
                                    <dd className="text-3xl font-semibold text-slate-900">₹{Number(summary.totalRevenue).toFixed(2)}</dd>
                                </dl>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="bg-white overflow-hidden shadow rounded-lg">
                    <div className="p-5">
                        <div className="flex items-center">
                            <div className="flex-shrink-0 bg-purple-500 rounded-md p-3">
                                <span className="text-white font-bold text-xl">₹</span>
                            </div>
                            <div className="ml-5 w-0 flex-1">
                                <dl>
                                    <dt className="text-sm font-medium text-slate-500 truncate">Total Amount Paid</dt>
                                    <dd className="text-3xl font-semibold text-slate-900">₹{Number(summary.totalAmountPaid).toFixed(2)}</dd>
                                </dl>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="bg-white overflow-hidden shadow rounded-lg">
                    <div className="p-5">
                        <div className="flex items-center">
                            <div className="flex-shrink-0 bg-orange-500 rounded-md p-3">
                                <span className="text-white font-bold text-xl">₹</span>
                            </div>
                            <div className="ml-5 w-0 flex-1">
                                <dl>
                                    <dt className="text-sm font-medium text-slate-500 truncate">Amount Payable</dt>
                                    <dd className="text-3xl font-semibold text-slate-900">₹{Number(summary.amountPayable).toFixed(2)}</dd>
                                </dl>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
