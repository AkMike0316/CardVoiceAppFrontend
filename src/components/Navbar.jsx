import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Search, User, LogOut, UserCircle, Crown, Zap, Menu, X } from 'lucide-react';
import { useState, useEffect } from 'react';

const Navbar = () => {
    const { user, logout } = useAuth();
    const location = useLocation();
    const navigate = useNavigate();
    const [searchTerm, setSearchTerm] = useState('');
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    // Protección de renderizado
    if (user === undefined) {
        return (
            <nav className="bg-slate-900 text-white p-4 flex items-center justify-between sticky top-0 z-50">
                <Link to="/" className="text-xl md:text-2xl font-bold text-blue-400">CardVoice</Link>
                <div className="flex-1 mx-4 md:mx-8 relative">
                    <input
                        type="text"
                        placeholder="Buscar tarjetas..."
                        className="w-full bg-slate-800 rounded-full py-2 px-10 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <Search className="absolute left-3 top-2.5 text-slate-400" size={18} />
                </div>
                <div className="flex items-center gap-4 md:gap-6">
                    <div className="inline-block animate-spin rounded-full h-5 w-5 border-b-2 border-blue-400"></div>
                </div>
            </nav>
        );
    }

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    // Manejar búsqueda desde el navbar
    const handleSearch = (e) => {
        const value = e.target.value;
        setSearchTerm(value);

        // Si estamos en la página principal, actualizar la búsqueda
        if (location.pathname === '/') {
            const event = new CustomEvent('searchCards', { detail: value });
            window.dispatchEvent(event);
        }
    };

    const handleSearchKeyPress = (e) => {
        if (e.key === 'Enter' && searchTerm.trim()) {
            // Navegar a la página principal con el término de búsqueda
            navigate(`/?search=${encodeURIComponent(searchTerm.trim())}`);
            setIsMobileMenuOpen(false);
        }
    };

    const toggleMobileMenu = () => {
        setIsMobileMenuOpen(!isMobileMenuOpen);
    };

    return (
        <nav className="bg-slate-900 text-white p-4 sticky top-0 z-50">
            <div className="max-w-7xl mx-auto">
                <div className="flex items-center justify-between">
                    {/* Logo */}
                    <Link to="/" className="text-xl md:text-2xl font-bold text-blue-400">CardVoice</Link>

                    {/* Desktop Menu */}
                    <div className="hidden md:flex items-center flex-1 mx-8">
                        {/* Buscador */}
                        <div className="flex-1 relative">
                            <input
                                type="text"
                                placeholder="Buscar tarjetas..."
                                value={searchTerm}
                                onChange={handleSearch}
                                onKeyPress={handleSearchKeyPress}
                                className="w-full bg-slate-800 rounded-full py-2 px-10 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                            <Search className="absolute left-3 top-2.5 text-slate-400" size={18} />
                        </div>

                        {/* Navigation Links */}
                        <div className="flex items-center gap-6 ml-8">
                            {/* Planes button - visible for everyone */}
                            <Link
                                to="/planes"
                                className={`flex items-center gap-2 px-3 py-2 rounded-lg transition ${location.pathname === '/planes'
                                    ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white'
                                    : 'hover:bg-blue-600 text-white'
                                    }`}
                            >
                                <Crown size={16} />
                                <span className="hidden lg:inline">Plans</span>
                            </Link>

                            {user ? (
                                <>
                                    <Link to="/perfil" className="flex items-center gap-2 hover:text-blue-400">
                                        {user?.avatar ? (
                                            <img
                                                src={user.avatar}
                                                className="w-8 h-8 rounded-full border border-blue-500 object-contain bg-slate-100"
                                                alt="avatar"
                                                onError={(e) => {
                                                    e.target.style.display = 'none';
                                                    e.target.nextElementSibling.style.display = 'flex';
                                                }}
                                            />
                                        ) : (
                                            <div
                                                className="w-8 h-8 rounded-full border border-blue-500 bg-slate-300 flex items-center justify-center"
                                            >
                                                <User size={16} className="text-slate-600" />
                                            </div>
                                        )}
                                        <span className="hidden lg:inline">{user?.username || "Usuario"}</span>
                                    </Link>
                                    <Link to="/lector" className="hover:text-blue-400 hidden lg:inline">PDF reader</Link>
                                    <Link to="/admin/services" className="flex items-center gap-2 hover:text-blue-400">
                                        <Zap size={16} />
                                        <span className="hidden lg:inline">Services</span>
                                    </Link>
                                    {user?.role === 'admin' && <Link to="/admin" className="text-orange-400 font-bold hidden lg:inline">Admin</Link>}
                                    <button onClick={handleLogout} className="hover:text-red-400">
                                        <LogOut size={20} />
                                    </button>
                                    <Link to="/grabaciones" className="hover:text-blue-400">
                                        <span className="hidden lg:inline">My Recordings</span>
                                    </Link>
                                </>
                            ) : (
                                <>
                                    {location.pathname === '/registro' ? (
                                        <Link to="/login" className="bg-blue-600 px-3 py-2 rounded-lg hover:bg-blue-700 transition text-sm">Login</Link>
                                    ) : location.pathname === '/login' ? (
                                        <Link to="/registro" className="bg-blue-600 px-3 py-2 rounded-lg hover:bg-blue-700 transition text-sm">Registro</Link>
                                    ) : (
                                        <>
                                            <Link to="/login" className="bg-blue-600 px-3 py-2 rounded-lg hover:bg-blue-700 transition text-sm">Login</Link>
                                            <Link to="/registro" className="bg-blue-600 px-3 py-2 rounded-lg hover:bg-blue-700 transition text-sm">Registro</Link>
                                        </>
                                    )}
                                </>
                            )}
                        </div>
                    </div>

                    {/* Mobile Menu Button */}
                    <button
                        onClick={toggleMobileMenu}
                        className="md:hidden p-2 rounded-lg hover:bg-slate-800 transition"
                    >
                        {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
                    </button>
                </div>

                {/* Mobile Menu */}
                {isMobileMenuOpen && (
                    <div className="md:hidden absolute top-full left-0 right-0 bg-slate-800 border-t border-slate-700 p-4">
                        {/* Mobile Search */}
                        <div className="relative mb-4">
                            <input
                                type="text"
                                placeholder="Buscar tarjetas..."
                                value={searchTerm}
                                onChange={handleSearch}
                                onKeyPress={handleSearchKeyPress}
                                className="w-full bg-slate-700 rounded-lg py-3 px-10 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                            <Search className="absolute left-3 top-3 text-slate-400" size={18} />
                        </div>

                        {/* Mobile Navigation Links */}
                        <div className="space-y-3">
                            <Link
                                to="/planes"
                                onClick={() => setIsMobileMenuOpen(false)}
                                className={`flex items-center gap-2 px-4 py-3 rounded-lg transition block ${location.pathname === '/planes'
                                    ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white'
                                    : 'hover:bg-slate-700 text-white'
                                    }`}
                            >
                                <Crown size={16} />
                                Plans
                            </Link>

                            {user ? (
                                <>
                                    <Link
                                        to="/perfil"
                                        onClick={() => setIsMobileMenuOpen(false)}
                                        className="flex items-center gap-2 px-4 py-3 rounded-lg hover:bg-slate-700 text-white block"
                                    >
                                        <UserCircle size={16} />
                                        Profile
                                    </Link>
                                    <Link
                                        to="/lector"
                                        onClick={() => setIsMobileMenuOpen(false)}
                                    >
                                        PDF reader
                                    </Link>
                                    <Link
                                        to="/admin/services"
                                        onClick={() => setIsMobileMenuOpen(false)}
                                        className="flex items-center gap-2 px-4 py-3 rounded-lg hover:bg-slate-700 text-white block"
                                    >
                                        <Zap size={16} />
                                        Services
                                    </Link>
                                    <button
                                        onClick={() => {
                                            handleLogout();
                                            setIsMobileMenuOpen(false);
                                        }}
                                        className="flex items-center gap-2 px-4 py-3 rounded-lg hover:bg-slate-700 text-red-400 w-full text-left"
                                    >
                                        <LogOut size={16} />
                                        Cerrar Sesión
                                    </button>
                                </>
                            ) : (
                                <>
                                    <Link
                                        to="/login"
                                        onClick={() => setIsMobileMenuOpen(false)}
                                        className="bg-blue-600 px-4 py-3 rounded-lg hover:bg-blue-700 transition text-white block text-center mb-2"
                                    >
                                        Login
                                    </Link>
                                    <Link
                                        to="/registro"
                                        onClick={() => setIsMobileMenuOpen(false)}
                                        className="bg-blue-600 px-4 py-3 rounded-lg hover:bg-blue-700 transition text-white block text-center"
                                    >
                                        Registro
                                    </Link>
                                </>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </nav>
    );
};

export default Navbar;