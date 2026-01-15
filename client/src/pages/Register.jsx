import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { register, reset } from '../features/auth/authSlice';
import { useToast } from '../context/ToastContext';

export default function Register() {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        confirmPassword: '',
        businessName: '',
        gstin: '',
        phone: '',
        address: {
            street: '',
            city: '',
            state: '',
            pincode: '',
        },
    });

    const { name, email, password, confirmPassword, businessName, gstin, phone, address } = formData;

    const navigate = useNavigate();
    const dispatch = useDispatch();
    const { showToast } = useToast();

    const { user, isLoading, isError, isSuccess, message } = useSelector(
        (state) => state.auth
    );

    useEffect(() => {
        if (isError) {
            showToast(message, 'error');
        }

        if (isSuccess || user) {
            navigate('/');
        }

        dispatch(reset());
    }, [user, isError, isSuccess, message, navigate, dispatch, showToast]);

    const onChange = (e) => {
        if (e.target.name.startsWith('address.')) {
            const field = e.target.name.split('.')[1];
            setFormData((prevState) => ({
                ...prevState,
                address: {
                    ...prevState.address,
                    [field]: e.target.value,
                },
            }));
        } else {
            setFormData((prevState) => ({
                ...prevState,
                [e.target.name]: e.target.value,
            }));
        }
    };

    const onSubmit = (e) => {
        e.preventDefault();

        if (password !== confirmPassword) {
            showToast('Passwords do not match', 'error');
        } else {
            const userData = {
                name,
                email,
                password,
                businessName,
                gstin,
                phone,
                address,
            };

            dispatch(register(userData));
        }
    };

    if (isLoading) {
        return <div className="flex justify-center items-center h-screen">Loading...</div>;
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-md w-full space-y-8 bg-white p-8 rounded-lg shadow-md">
                <div>
                    <h2 className="mt-6 text-center text-3xl font-extrabold text-slate-900">
                        Register your Business
                    </h2>
                </div>
                <form className="mt-8 space-y-6" onSubmit={onSubmit}>
                    <div className="rounded-md shadow-sm -space-y-px">
                        <div className="mb-4">
                            <h3 className="text-lg font-medium text-slate-900 mb-2">Personal Details</h3>
                            <input
                                id="name"
                                name="name"
                                type="text"
                                required
                                className="appearance-none rounded relative block w-full px-3 py-2 border border-slate-300 placeholder-slate-500 text-slate-900 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 focus:z-10 sm:text-sm mb-2"
                                placeholder="Full Name"
                                value={name}
                                onChange={onChange}
                            />
                            <input
                                id="email-address"
                                name="email"
                                type="email"
                                autoComplete="email"
                                required
                                className="appearance-none rounded relative block w-full px-3 py-2 border border-slate-300 placeholder-slate-500 text-slate-900 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 focus:z-10 sm:text-sm mb-2"
                                placeholder="Email address"
                                value={email}
                                onChange={onChange}
                            />
                            <input
                                id="password"
                                name="password"
                                type="password"
                                required
                                className="appearance-none rounded relative block w-full px-3 py-2 border border-slate-300 placeholder-slate-500 text-slate-900 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 focus:z-10 sm:text-sm mb-2"
                                placeholder="Password"
                                value={password}
                                onChange={onChange}
                            />
                            <input
                                id="confirmPassword"
                                name="confirmPassword"
                                type="password"
                                required
                                className="appearance-none rounded relative block w-full px-3 py-2 border border-slate-300 placeholder-slate-500 text-slate-900 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 focus:z-10 sm:text-sm mb-2"
                                placeholder="Confirm Password"
                                value={confirmPassword}
                                onChange={onChange}
                            />
                        </div>

                        <div className="mb-4">
                            <h3 className="text-lg font-medium text-slate-900 mb-2">Business Details</h3>
                            <input
                                id="businessName"
                                name="businessName"
                                type="text"
                                required
                                className="appearance-none rounded relative block w-full px-3 py-2 border border-slate-300 placeholder-slate-500 text-slate-900 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 focus:z-10 sm:text-sm mb-2"
                                placeholder="Legal Business Name"
                                value={businessName}
                                onChange={onChange}
                            />
                            <input
                                id="gstin"
                                name="gstin"
                                type="text"
                                required
                                className="appearance-none rounded relative block w-full px-3 py-2 border border-slate-300 placeholder-slate-500 text-slate-900 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 focus:z-10 sm:text-sm mb-2"
                                placeholder="GSTIN"
                                value={gstin}
                                onChange={onChange}
                            />
                            <input
                                id="phone"
                                name="phone"
                                type="text"
                                required
                                className="appearance-none rounded relative block w-full px-3 py-2 border border-slate-300 placeholder-slate-500 text-slate-900 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 focus:z-10 sm:text-sm mb-2"
                                placeholder="Contact Phone Number"
                                value={phone}
                                onChange={onChange}
                            />
                            <input
                                id="street"
                                name="address.street"
                                type="text"
                                required
                                className="appearance-none rounded relative block w-full px-3 py-2 border border-slate-300 placeholder-slate-500 text-slate-900 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 focus:z-10 sm:text-sm mb-2"
                                placeholder="Street Address"
                                value={address.street}
                                onChange={onChange}
                            />
                            <div className="flex gap-2 mb-2">
                                <input
                                    id="city"
                                    name="address.city"
                                    type="text"
                                    required
                                    className="appearance-none rounded relative block w-1/3 px-3 py-2 border border-slate-300 placeholder-slate-500 text-slate-900 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 focus:z-10 sm:text-sm"
                                    placeholder="City"
                                    value={address.city}
                                    onChange={onChange}
                                />
                                <input
                                    id="state"
                                    name="address.state"
                                    type="text"
                                    required
                                    className="appearance-none rounded relative block w-1/3 px-3 py-2 border border-slate-300 placeholder-slate-500 text-slate-900 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 focus:z-10 sm:text-sm"
                                    placeholder="State"
                                    value={address.state}
                                    onChange={onChange}
                                />
                                <input
                                    id="pincode"
                                    name="address.pincode"
                                    type="text"
                                    required
                                    className="appearance-none rounded relative block w-1/3 px-3 py-2 border border-slate-300 placeholder-slate-500 text-slate-900 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 focus:z-10 sm:text-sm"
                                    placeholder="Pincode"
                                    value={address.pincode}
                                    onChange={onChange}
                                />
                            </div>
                        </div>
                    </div>

                    <div>
                        <button
                            type="submit"
                            className="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                        >
                            Register Business
                        </button>
                    </div>
                </form>
                <div className="text-center">
                    <p className="text-sm text-slate-600">
                        Already have an account?{' '}
                        <Link to="/login" className="font-medium text-indigo-600 hover:text-indigo-500">
                            Login here
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
}
