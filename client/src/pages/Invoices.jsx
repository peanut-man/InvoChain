import { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { getInvoices, createInvoice, deleteInvoice, updateInvoiceStatus, reset } from '../features/invoices/invoiceSlice';
import { useToast } from '../context/ToastContext';
import invoiceService from '../features/invoices/invoiceService';
import inventoryService from '../services/inventoryService';

export default function Invoices() {
    const navigate = useNavigate();
    const location = useLocation();
    const dispatch = useDispatch();
    const { showToast } = useToast();

    const { user } = useSelector((state) => state.auth);
    const { invoices, isLoading, isError, message } = useSelector(
        (state) => state.invoices
    );

    const [inventoryItems, setInventoryItems] = useState([]);
    const [buyerGstin, setBuyerGstin] = useState('');
    const [buyerPreview, setBuyerPreview] = useState(null);
    const [dueDate, setDueDate] = useState('');
    const [invoiceItems, setInvoiceItems] = useState([
        { description: '', quantity: 1, price: 0, inventoryItem: '' }
    ]);

    // Filter State: 'outgoing' (Sent) or 'incoming' (Received)
    const [activeTab, setActiveTab] = useState('outgoing');

    useEffect(() => {
        if (isError) {
            showToast(message, 'error');
        }

        if (!user) {
            navigate('/login');
        } else {
            dispatch(getInvoices());
            fetchInventory();
        }

        // Set Tab based on URL query
        const params = new URLSearchParams(location.search);
        const filter = params.get('filter');
        if (filter === 'incoming') setActiveTab('incoming');

        return () => {
            dispatch(reset());
        };
    }, [user, navigate, isError, message, dispatch, showToast, location.search]);

    const fetchInventory = async () => {
        try {
            const data = await inventoryService.getInventory();
            setInventoryItems(data);
        } catch (error) {
            console.error(error);
        }
    };

    const handleGstinBlur = async () => {
        if (!buyerGstin) return;
        try {
            const data = await invoiceService.getBuyerByGstin(buyerGstin);
            setBuyerPreview(data);
            showToast('Buyer found!', 'success');
        } catch (error) {
            setBuyerPreview(null);
            showToast('Buyer not found with this GSTIN', 'error');
        }
    };

    const handleItemChange = (index, field, value) => {
        const newItems = [...invoiceItems];
        newItems[index][field] = value;

        if (field === 'inventoryItem') {
            const selectedItem = inventoryItems.find(i => i._id === value);
            if (selectedItem) {
                newItems[index].description = selectedItem.name;
                newItems[index].price = selectedItem.price;
            }
        }
        setInvoiceItems(newItems);
    };

    const addItemRow = () => {
        setInvoiceItems([...invoiceItems, { description: '', quantity: 1, price: 0, inventoryItem: '' }]);
    };

    const removeItemRow = (index) => {
        const newItems = invoiceItems.filter((_, i) => i !== index);
        setInvoiceItems(newItems);
    };

    const onSubmit = (e) => {
        e.preventDefault();
        if (!buyerPreview) {
            showToast('Please verify GSTIN first', 'error');
            return;
        }

        const invoiceData = {
            buyerGstin,
            items: invoiceItems,
            dueDate,
        };

        dispatch(createInvoice(invoiceData))
            .unwrap()
            .then(() => {
                showToast('Invoice created!', 'success');
                setBuyerGstin('');
                setBuyerPreview(null);
                setDueDate('');
                setInvoiceItems([{ description: '', quantity: 1, price: 0, inventoryItem: '' }]);
                setActiveTab('outgoing');
            })
            .catch((error) => {
                showToast(error, 'error');
            });
    };

    const calculateTotal = (items) => {
        return items.reduce((acc, item) => acc + item.price * item.quantity, 0).toFixed(2);
    };

    // Actions
    const handleStatusUpdate = (id, status, paymentStatus) => {
        dispatch(updateInvoiceStatus({ id, status, paymentStatus }))
            .unwrap()
            .then(() => {
                showToast('Invoice updated', 'success');
            })
            .catch((error) => {
                showToast(error, 'error');
            });
    };

    const filteredInvoices = invoices.filter(inv => {
        if (activeTab === 'incoming') return inv.buyer?._id === user?._id || inv.buyer === user?._id;
        return inv.user?._id === user?._id || inv.user === user?._id;
    });

    if (isLoading) return <div className="p-8">Loading...</div>;

    return (
        <div className="space-y-8">
            {/* Create Invoice Section (Only if on Outgoing Tab?) - Actually usually mostly Sellers create. 
                Let's keep it visible but maybe simplified if viewing Incoming. 
                For now, always visible on top as per original design.
            */}
            <div className="bg-white shadow rounded-lg p-6">
                <h2 className="text-2xl font-bold text-slate-900 mb-4">Create New Invoice</h2>
                <form onSubmit={onSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700">Buyer GSTIN</label>
                            <input
                                type="text"
                                value={buyerGstin}
                                onChange={(e) => setBuyerGstin(e.target.value)}
                                onBlur={handleGstinBlur}
                                placeholder="Enter GSTIN (e.g. 29ABC...)"
                                className="mt-1 block w-full rounded-md border-slate-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm px-4 py-2 border"
                                required
                            />
                            {buyerPreview && (
                                <p className="text-sm text-green-600 mt-1">
                                    Found: {buyerPreview.businessName} ({buyerPreview.email})
                                </p>
                            )}
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700">Due Date</label>
                            <input
                                type="date"
                                value={dueDate}
                                onChange={(e) => setDueDate(e.target.value)}
                                className="mt-1 block w-full rounded-md border-slate-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm px-4 py-2 border"
                                required
                            />
                        </div>
                    </div>

                    <div className="border-t pt-4">
                        <h3 className="text-lg font-medium text-slate-900 mb-2">Items</h3>
                        {invoiceItems.map((item, index) => (
                            <div key={index} className="grid grid-cols-12 gap-2 mb-2 items-center">
                                <div className="col-span-3">
                                    <select
                                        value={item.inventoryItem}
                                        onChange={(e) => handleItemChange(index, 'inventoryItem', e.target.value)}
                                        className="block w-full rounded-md border-slate-300 shadow-sm sm:text-sm px-2 py-1 border"
                                    >
                                        <option value="">Select Inventory</option>
                                        {inventoryItems.map(inv => (
                                            <option key={inv._id} value={inv._id}>{inv.name} - ₹{inv.price}</option>
                                        ))}
                                    </select>
                                </div>
                                <div className="col-span-4">
                                    <input
                                        type="text"
                                        value={item.description}
                                        onChange={(e) => handleItemChange(index, 'description', e.target.value)}
                                        placeholder="Description"
                                        className="block w-full rounded-md border-slate-300 shadow-sm sm:text-sm px-2 py-1 border"
                                        required
                                    />
                                </div>
                                <div className="col-span-2">
                                    <input
                                        type="number"
                                        value={item.quantity}
                                        onChange={(e) => handleItemChange(index, 'quantity', Number(e.target.value))}
                                        placeholder="Qty"
                                        className="block w-full rounded-md border-slate-300 shadow-sm sm:text-sm px-2 py-1 border"
                                        required
                                    />
                                </div>
                                <div className="col-span-2">
                                    <input
                                        type="number"
                                        value={item.price}
                                        onChange={(e) => handleItemChange(index, 'price', Number(e.target.value))}
                                        placeholder="Price"
                                        className="block w-full rounded-md border-slate-300 shadow-sm sm:text-sm px-2 py-1 border"
                                        required
                                    />
                                </div>
                                <div className="col-span-1">
                                    <button
                                        type="button"
                                        onClick={() => removeItemRow(index)}
                                        className="text-red-500 hover:text-red-700"
                                    >
                                        X
                                    </button>
                                </div>
                            </div>
                        ))}
                        <button type="button" onClick={addItemRow} className="mt-2 text-sm text-indigo-600 hover:text-indigo-900">
                            + Add Item
                        </button>
                    </div>

                    <div className="flex justify-between items-center bg-slate-50 p-4 rounded">
                        <span className="font-bold text-lg">Total:</span>
                        <span className="font-bold text-xl">₹{calculateTotal(invoiceItems)}</span>
                    </div>

                    <button
                        type="submit"
                        className="w-full inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 font-semibold"
                    >
                        Create Invoice
                    </button>
                </form>
            </div>

            {/* Invoices List */}
            <div className="bg-white shadow rounded-lg p-6">
                <div className="flex border-b border-slate-200 mb-4">
                    <button
                        className={`py-2 px-4 font-medium text-sm focus:outline-none ${activeTab === 'outgoing' ? 'border-b-2 border-indigo-500 text-indigo-600' : 'text-slate-500 hover:text-slate-700'}`}
                        onClick={() => setActiveTab('outgoing')}
                    >
                        Sent Invoices
                    </button>
                    <button
                        className={`py-2 px-4 font-medium text-sm focus:outline-none ${activeTab === 'incoming' ? 'border-b-2 border-indigo-500 text-indigo-600' : 'text-slate-500 hover:text-slate-700'}`}
                        onClick={() => setActiveTab('incoming')}
                    >
                        Received Invoices
                    </button>
                </div>

                <h2 className="text-xl font-bold text-slate-900 mb-4">
                    {activeTab === 'outgoing' ? 'Invoices You Sent' : 'Invoices You Received'}
                </h2>

                {filteredInvoices.length > 0 ? (
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-slate-300">
                            <thead className="bg-slate-50">
                                <tr>
                                    <th className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-slate-900 sm:pl-6">
                                        {activeTab === 'outgoing' ? 'Bill To (Buyer)' : 'From (Seller)'}
                                    </th>
                                    <th className="px-3 py-3.5 text-left text-sm font-semibold text-slate-900">GSTIN</th>
                                    <th className="px-3 py-3.5 text-left text-sm font-semibold text-slate-900">Date</th>
                                    <th className="px-3 py-3.5 text-left text-sm font-semibold text-slate-900">Amount</th>
                                    <th className="px-3 py-3.5 text-left text-sm font-semibold text-slate-900">Status</th>
                                    <th className="px-3 py-3.5 text-left text-sm font-semibold text-slate-900">Payment</th>
                                    <th className="relative py-3.5 pl-3 pr-4 sm:pr-6"><span className="sr-only">Actions</span></th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-200 bg-white">
                                {filteredInvoices.map((invoice) => (
                                    <tr key={invoice._id}>
                                        <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-slate-900 sm:pl-6">
                                            {activeTab === 'outgoing'
                                                ? (invoice.buyerDetails?.businessName || invoice.buyer?.businessName || 'Unknown')
                                                : (invoice.user?.businessName || invoice.user?.name || 'Unknown Seller')}
                                        </td>
                                        <td className="whitespace-nowrap px-3 py-4 text-sm text-slate-500">
                                            {activeTab === 'outgoing' ? invoice.buyerGstin : (invoice.user?.gstin || 'N/A')}
                                        </td>
                                        <td className="whitespace-nowrap px-3 py-4 text-sm text-slate-500">
                                            {new Date(invoice.createdAt).toLocaleDateString()}
                                        </td>
                                        <td className="whitespace-nowrap px-3 py-4 text-sm text-slate-500">
                                            ₹{invoice.items.reduce((acc, item) => acc + item.price * item.quantity, 0).toFixed(2)}
                                        </td>
                                        <td className="whitespace-nowrap px-3 py-4 text-sm">
                                            <span className={`inline-flex rounded-full px-2 text-xs font-semibold leading-5 ${invoice.status === 'Paid' ? 'bg-green-100 text-green-800' :
                                                    invoice.status === 'Accepted' ? 'bg-green-100 text-green-800' :
                                                        invoice.status === 'Rejected' ? 'bg-red-100 text-red-800' :
                                                            'bg-yellow-100 text-yellow-800'
                                                }`}>
                                                {invoice.status}
                                            </span>
                                        </td>
                                        <td className="whitespace-nowrap px-3 py-4 text-sm">
                                            <span className={`inline-flex rounded-full px-2 text-xs font-semibold leading-5 ${invoice.paymentStatus === 'Verified' ? 'bg-green-100 text-green-800' :
                                                    invoice.paymentStatus === 'Paid' ? 'bg-blue-100 text-blue-800' :
                                                        'bg-slate-100 text-slate-800'
                                                }`}>
                                                {invoice.paymentStatus}
                                            </span>
                                        </td>
                                        <td className="relative whitespace-nowrap py-4 pl-3 pr-4 text-right text-sm font-medium sm:pr-6 space-x-2">
                                            {/* Actions for Received Invoices (Buyer) */}
                                            {activeTab === 'incoming' && (
                                                <>
                                                    {invoice.status === 'Created' && (
                                                        <>
                                                            <button
                                                                onClick={() => handleStatusUpdate(invoice._id, 'Accepted')}
                                                                className="text-green-600 hover:text-green-900 border border-green-600 rounded px-2 py-1 text-xs"
                                                            >
                                                                Accept
                                                            </button>
                                                            <button
                                                                onClick={() => handleStatusUpdate(invoice._id, 'Rejected')}
                                                                className="text-red-600 hover:text-red-900 border border-red-600 rounded px-2 py-1 text-xs"
                                                            >
                                                                Reject
                                                            </button>
                                                        </>
                                                    )}
                                                    {invoice.status === 'Accepted' && invoice.paymentStatus === 'Pending' && (
                                                        <button
                                                            onClick={() => handleStatusUpdate(invoice._id, null, 'Paid')}
                                                            className="text-blue-600 hover:text-blue-900 border border-blue-600 rounded px-2 py-1 text-xs"
                                                        >
                                                            Mark Paid
                                                        </button>
                                                    )}
                                                </>
                                            )}

                                            {/* Actions for Sent Invoices (Seller) */}
                                            {activeTab === 'outgoing' && (
                                                <>
                                                    {invoice.paymentStatus === 'Paid' && (
                                                        <button
                                                            onClick={() => handleStatusUpdate(invoice._id, null, 'Verified')}
                                                            className="text-purple-600 hover:text-purple-900 border border-purple-600 rounded px-2 py-1 text-xs"
                                                        >
                                                            Verify Payment
                                                        </button>
                                                    )}
                                                    <button
                                                        onClick={() => dispatch(deleteInvoice(invoice._id))}
                                                        className="text-slate-400 hover:text-red-600 text-xs ml-2"
                                                        title="Delete"
                                                    >
                                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                        </svg>
                                                    </button>
                                                </>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <p className="text-slate-500 py-4">No invoices found in this category.</p>
                )}
            </div>
        </div>
    );
}
