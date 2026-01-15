import { useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { getInvoices, reset } from '../features/invoices/invoiceSlice';
import { Link } from 'react-router-dom';

export default function Dashboard() {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const { user } = useSelector((state) => state.auth);
    const { invoices, isLoading, isError, message } = useSelector(
        (state) => state.invoices
    );

    useEffect(() => {
        if (!user) {
            navigate('/login');
        } else {
            dispatch(getInvoices());
        }

        return () => {
            dispatch(reset());
        };
    }, [user, navigate, dispatch]);

    const { incomingInvoices, outgoingInvoices, newInvoicesCount, totalRevenue, amountPayable, totalAmountPaid, pendingCount } = useMemo(() => {
        if (!invoices || !user?._id) return {
            incomingInvoices: [],
            outgoingInvoices: [],
            newInvoicesCount: 0,
            totalRevenue: 0,
            amountPayable: 0,
            totalAmountPaid: 0,
            pendingCount: 0
        };

        // Fix: Handle both ObjectId strings and populated objects
        const incoming = invoices.filter(inv => {
            const buyerId = inv.buyer?._id || inv.buyer;
            return buyerId === user._id;
        });

        const outgoing = invoices.filter(inv => {
            const sellerId = inv.user?._id || inv.user;
            return sellerId === user._id;
        });

        const newInvoices = incoming.filter(inv => inv.status === 'Created').length;

        // Revenue: Sum of Verified payment outgoing invoices (seller view)
        const revenue = outgoing
            .filter(inv => inv.paymentStatus === 'Verified')
            .reduce((acc, inv) => {
                const total = inv.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
                return acc + total;
            }, 0);

        // Amount Payable: Sum of Accepted but pending payment incoming invoices (buyer view)
        const payable = incoming
            .filter(inv => inv.status === 'Accepted' && inv.paymentStatus === 'Pending')
            .reduce((acc, inv) => {
                const total = inv.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
                return acc + total;
            }, 0);

        // Total Amount Paid: Sum of invoices buyer has paid (Paid or Verified)
        const amountPaid = incoming
            .filter(inv => ['Paid', 'Verified'].includes(inv.paymentStatus))
            .reduce((acc, inv) => {
                const total = inv.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
                return acc + total;
            }, 0);

        // Pending: Created invoices that need action
        const pending = outgoing.filter(inv => inv.status === 'Created').length +
            incoming.filter(inv => inv.status === 'Created').length;

        return {
            incomingInvoices: incoming,
            outgoingInvoices: outgoing,
            newInvoicesCount: newInvoices,
            totalRevenue: revenue,
            amountPayable: payable,
            totalAmountPaid: amountPaid,
            pendingCount: pending
        };
    }, [invoices, user]);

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
                    {newInvoicesCount > 0 && (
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
            {newInvoicesCount > 0 && (
                <div className="bg-blue-50 border-l-4 border-blue-400 p-4">
                    <div className="flex">
                        <div className="flex-shrink-0">
                            <svg className="h-5 w-5 text-blue-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                            </svg>
                        </div>
                        <div className="ml-3">
                            <p className="text-sm text-blue-700">
                                You have {newInvoicesCount} new invoice{newInvoicesCount > 1 ? 's' : ''} waiting for action.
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
                                    <dd className="text-3xl font-semibold text-slate-900">{outgoingInvoices.length}</dd>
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
                                    <dd className="text-3xl font-semibold text-slate-900">{incomingInvoices.length}</dd>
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
                                    <dd className="text-3xl font-semibold text-slate-900">{pendingCount}</dd>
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
                                    <dd className="text-3xl font-semibold text-slate-900">₹{totalRevenue.toFixed(2)}</dd>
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
                                    <dd className="text-3xl font-semibold text-slate-900">₹{totalAmountPaid.toFixed(2)}</dd>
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
                                    <dd className="text-3xl font-semibold text-slate-900">₹{amountPayable.toFixed(2)}</dd>
                                </dl>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
