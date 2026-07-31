import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { logout, reset } from '../features/auth/authSlice';

export default function Navigation() {
    const location = useLocation();
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const { user } = useSelector((state) => state.auth);

    const onLogout = async () => {
        await dispatch(logout());
        dispatch(reset());
        navigate('/login');
    };

    const isActive = (path) => location.pathname === path;

    const navLinkClass = (path) => `
    ${isActive(path)
            ? 'text-slate-900 border-b-2 border-slate-900'
            : 'text-slate-600 hover:text-slate-900 border-b-2 border-transparent'
        } px-4 h-16 flex items-center text-sm font-medium transition-all duration-200
  `;

    // Don't show navigation on login/register pages
    if (['/login', '/register'].includes(location.pathname)) {
        return null;
    }

    return (
        <nav className="bg-white border-b border-slate-200 transition-colors duration-200">
            <div className="max-w-8xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between h-15">
                    <div className="flex">
                        <div className="flex-shrink-0 flex items-center">
                            <Link to="/" className="flex items-center space-x-3">
                                <div className="w-8 h-8 bg-slate-900 rounded flex items-center justify-center transition-colors duration-200">
                                    <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                    </svg>
                                </div>
                                <span className="text-xl font-semibold text-slate-900 tracking-tight transition-colors duration-200">
                                    Invoice Manager
                                </span>
                            </Link>
                        </div>
                        {user && (
                            <div className="hidden sm:ml-12 sm:flex sm:space-x-1">
                                <Link to="/" className={navLinkClass('/')}>Dashboard</Link>
                                <Link to="/invoices" className={navLinkClass('/invoices')}>Invoices</Link>
                                <Link to="/inventory" className={navLinkClass('/inventory')}>Inventory</Link>
                            </div>
                        )}
                    </div>
                    <div className="hidden sm:ml-6 sm:flex sm:items-center space-x-4">
                        {user && (
                            <>
                                {/* User Info */}
                                <div className="hidden md:flex items-center space-x-3 px-3 py-1.5 rounded-lg bg-slate-100">
                                    <div className="text-right">
                                        <p className="text-xs font-medium text-slate-700">
                                            {user.name || 'User'}
                                        </p>
                                        <p className="text-xs text-slate-500">
                                            {user.email || 'No Email'}
                                        </p>
                                    </div>
                                </div>

                                <button
                                    onClick={onLogout}
                                    className="ml-1 px-5 py-1 rounded-lg text-sm font-medium transition-colors bg-red-100 hover:bg-red-200 text-red-700"
                                >
                                    Sign Out
                                </button>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </nav>
    );
}
