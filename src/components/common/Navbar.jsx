import { useEffect, useState } from "react"
import { AiOutlineShoppingCart } from "react-icons/ai"
import { BsChevronDown } from "react-icons/bs"
import { FiChevronRight, FiBookOpen } from "react-icons/fi"
import { VscDashboard, VscSettingsGear, VscSignOut } from "react-icons/vsc"
import { useDispatch, useSelector } from "react-redux"
import { Link, matchPath, useLocation, useNavigate } from "react-router-dom"

import Logo from "./Logo"
import { NavbarLinks } from "../../data/navbar-links"
import { apiConnector } from "../../services/apiConnector"
import { categories } from "../../services/apis"
import { logout } from "../../services/operations/authAPI"
import { ACCOUNT_TYPE } from "../../utils/constants"
import ConfirmationModal from "./ConfirmationModal"
import ProfileDropDown from "../core/Auth/ProfileDropDown"

function Navbar() {
  const { token } = useSelector((state) => state.auth)
  const { user } = useSelector((state) => state.profile)
  const { totalItems } = useSelector((state) => state.cart)
  const location = useLocation()
  const navigate = useNavigate()
  const dispatch = useDispatch()

  const [subLinks, setSubLinks] = useState([])
  const [loading, setLoading] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [mobileCatalogOpen, setMobileCatalogOpen] = useState(false)
  const [confirmationModal, setConfirmationModal] = useState(null)
  const [isScrolled, setIsScrolled] = useState(false)

  // Track scroll position for subtle translucent header styling
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10)
    }
    window.addEventListener("scroll", handleScroll, { passive: true })
    handleScroll()
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  useEffect(() => {
    ;(async () => {
      setLoading(true)
      try {
        const res = await apiConnector("GET", categories.CATEGORIES_API)
        setSubLinks(res.data.data)
      } catch (error) {
        console.log("Could not fetch Categories.", error)
      }
      setLoading(false)
    })()
  }, [])

  // Close mobile drawer on route change
  useEffect(() => {
    setMobileMenuOpen(false)
    setMobileCatalogOpen(false)
  }, [location.pathname])

  // Close drawer if window is resized above mobile breakpoint (768px)
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 768) {
        setMobileMenuOpen(false)
      }
    }
    window.addEventListener("resize", handleResize)
    return () => window.removeEventListener("resize", handleResize)
  }, [])

  // Lock body scroll when mobile drawer is open
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = "hidden"
    } else {
      document.body.style.overflow = "unset"
    }
    return () => {
      document.body.style.overflow = "unset"
    }
  }, [mobileMenuOpen])

  const matchRoute = (route) => {
    return matchPath({ path: route }, location.pathname)
  }

  return (
    <>
      {/* ─── MINDCLOUD STYLE TRANSLUCENT HEADER ─── */}
      <header
        className={`sticky top-0 z-40 w-full transition-all duration-300 ${
          isScrolled
            ? "border-b border-white/[0.08] bg-richblack-900/85 backdrop-blur-xl shadow-[0_4px_30px_rgba(0,0,0,0.5)]"
            : "border-b border-white/[0.04] bg-richblack-900/60 backdrop-blur-md"
        }`}
      >
        <div className="mx-auto flex h-14 md:h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          
          {/* ─── LEFT: BRAND LOGO ─── */}
          <Link
            to="/"
            aria-label="EduNexa home"
            className="group flex items-center transition-transform hover:opacity-95"
          >
            <Logo size="md" />
          </Link>

          {/* ─── CENTER: MINDCLOUD STYLE DESKTOP NAVIGATION ─── */}
          <nav className="hidden md:flex items-center gap-1 lg:gap-2" aria-label="Primary navigation">
            {NavbarLinks.map((link, index) => (
              <div key={index} className="relative">
                {link.title === "Catalog" ? (
                  <div className="group relative">
                    <button
                      type="button"
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[13px] font-medium tracking-tight transition-colors duration-200 ${
                        matchRoute("/catalog/:catalogName")
                          ? "text-yellow-50 bg-white/[0.06]"
                          : "text-richblack-200 hover:text-white hover:bg-white/[0.04]"
                      }`}
                    >
                      <span>{link.title}</span>
                      <BsChevronDown className="w-3 h-3 text-richblack-400 group-hover:text-white group-hover:rotate-180 transition-transform duration-200" />
                    </button>

                    {/* MindCloud Style Floating Mega-Menu Dropdown */}
                    <div className="invisible opacity-0 group-hover:visible group-hover:opacity-100 transition-all duration-200 transform translate-y-2 group-hover:translate-y-0 absolute left-1/2 -translate-x-1/2 top-full pt-2 z-50 pointer-events-none group-hover:pointer-events-auto">
                      <div className="w-[360px] sm:w-[400px] rounded-2xl border border-richblack-700/80 bg-richblack-800/95 backdrop-blur-2xl p-2.5 shadow-[0_20px_50px_rgba(0,0,0,0.7),inset_0_1px_1px_rgba(255,255,255,0.08)]">
                        
                        {/* Section Header */}
                        <div className="px-3 pt-2 pb-1.5 border-b border-richblack-700/50 mb-1">
                          <p className="text-[11px] font-semibold uppercase tracking-wider text-richblack-400 font-inter">
                            Explore Categories
                          </p>
                        </div>

                        {/* Category Items */}
                        <div className="flex flex-col gap-1 max-h-[340px] overflow-y-auto pr-1">
                          {loading ? (
                            <p className="px-3 py-3 text-xs text-richblack-400">Loading categories...</p>
                          ) : subLinks?.length ? (
                            subLinks.map((subLink, i) => (
                              <Link
                                key={i}
                                to={`/catalog/${subLink.name.split(" ").join("-").toLowerCase()}`}
                                className="group/item flex items-center gap-3 rounded-xl p-2.5 transition-all duration-150 hover:bg-white/[0.06]"
                              >
                                {/* Left Squircle Icon */}
                                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-richblack-700 bg-richblack-900/60 text-yellow-50 shadow-sm transition-all duration-200 group-hover/item:border-yellow-50/40 group-hover/item:bg-yellow-50/10">
                                  <FiBookOpen className="h-4 w-4" />
                                </div>
                                {/* Copy: Title & Tag */}
                                <div className="flex flex-col min-w-0">
                                  <span className="truncate text-[13px] font-medium text-richblack-25 group-hover/item:text-yellow-50 transition-colors">
                                    {subLink.name}
                                  </span>
                                  <span className="truncate text-[11px] text-richblack-400 group-hover/item:text-richblack-300">
                                    View curriculum & courses
                                  </span>
                                </div>
                              </Link>
                            ))
                          ) : (
                            <p className="px-3 py-3 text-xs text-richblack-400">No categories found</p>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <Link
                    to={link.path}
                    className={`inline-flex items-center px-3 py-1.5 rounded-lg text-[13px] font-medium tracking-tight transition-colors duration-200 ${
                      matchRoute(link.path)
                        ? "text-yellow-50 bg-white/[0.06]"
                        : "text-richblack-200 hover:text-white hover:bg-white/[0.04]"
                    }`}
                  >
                    {link.title}
                  </Link>
                )}
              </div>
            ))}
          </nav>

          {/* ─── RIGHT: AUTH & ACTIONS (MINDCLOUD STYLE) ─── */}
          <div className="hidden md:flex items-center gap-3">
            {/* Cart Icon for Students */}
            {user && user?.accountType !== ACCOUNT_TYPE.INSTRUCTOR && (
              <Link
                to="/dashboard/cart"
                aria-label="Shopping Cart"
                className="relative p-2 rounded-lg text-richblack-200 hover:text-white hover:bg-white/[0.04] transition-colors"
              >
                <AiOutlineShoppingCart className="text-xl" />
                {totalItems > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-yellow-50 text-[10px] font-bold text-richblack-900 shadow-sm">
                    {totalItems}
                  </span>
                )}
              </Link>
            )}

            {/* Unauthenticated: Sign in & Get started */}
            {token === null && (
              <>
                <Link
                  to="/login"
                  className="px-3 py-1.5 text-[13px] font-medium text-richblack-200 hover:text-white transition-colors duration-200"
                >
                  Sign in
                </Link>

                {/* MindCloud Primary CTA Button */}
                <Link
                  to="/signup"
                  className="group inline-flex items-center gap-1.5 rounded-lg bg-yellow-50 px-3.5 py-1.5 text-[13px] font-semibold text-richblack-900 shadow-[0_1px_2px_rgba(0,0,0,0.1),inset_0_1px_0_rgba(255,255,255,0.5)] transition-all duration-200 hover:bg-yellow-100 hover:scale-[1.02] active:scale-[0.98]"
                >
                  <span>Get started</span>
                  <FiChevronRight className="h-3.5 w-3.5 stroke-[2.5] transition-transform duration-200 group-hover:translate-x-0.5" />
                </Link>
              </>
            )}

            {/* Authenticated: User Avatar DropDown */}
            {token !== null && <ProfileDropDown />}
          </div>

          {/* ─── MOBILE RIGHT CONTROLS (CART + MINDCLOUD 2-LINE HAMBURGER) ─── */}
          <div className="flex md:hidden items-center gap-2">
            {user && user?.accountType !== ACCOUNT_TYPE.INSTRUCTOR && (
              <Link
                to="/dashboard/cart"
                aria-label="Shopping Cart"
                className="relative p-2 text-richblack-200 hover:text-white"
              >
                <AiOutlineShoppingCart className="text-xl" />
                {totalItems > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-yellow-50 text-[10px] font-bold text-richblack-900">
                    {totalItems}
                  </span>
                )}
              </Link>
            )}

            {/* MindCloud Signature 2-Line Toggle Icon */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              aria-expanded={mobileMenuOpen}
              className="flex h-9 w-9 items-center justify-center rounded-lg text-richblack-200 hover:text-white hover:bg-white/[0.04] transition-colors focus:outline-none"
            >
              <svg
                className="h-5 w-5"
                viewBox="0 0 20 20"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              >
                <path
                  d="M4 7H16"
                  className={`transition-all duration-300 origin-center ${
                    mobileMenuOpen ? "translate-y-[3px] rotate-45" : ""
                  }`}
                />
                <path
                  d="M4 13H16"
                  className={`transition-all duration-300 origin-center ${
                    mobileMenuOpen ? "-translate-y-[3px] -rotate-45" : ""
                  }`}
                />
              </svg>
            </button>
          </div>
        </div>
      </header>

      {/* ─── MINDCLOUD STYLE FULLSCREEN MOBILE DRAWER ─── */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 top-14 z-50 flex flex-col justify-between overflow-y-auto bg-richblack-900/98 backdrop-blur-2xl px-6 py-6 md:hidden animate-in fade-in duration-200">
          <div className="flex flex-col space-y-6">
            
            {/* Navigation Eyebrow */}
            <p className="text-[11px] font-semibold uppercase tracking-wider text-richblack-400 font-inter">
              Navigation
            </p>

            {/* Navigation Links Accordion */}
            <nav className="flex flex-col space-y-1" aria-label="Mobile navigation">
              {NavbarLinks.map((link, index) => (
                <div key={index} className="border-b border-richblack-800/80 pb-1">
                  {link.title === "Catalog" ? (
                    <div>
                      <button
                        type="button"
                        onClick={() => setMobileCatalogOpen((prev) => !prev)}
                        className={`flex w-full items-center justify-between py-2.5 text-[15px] font-medium ${
                          matchRoute("/catalog/:catalogName")
                            ? "text-yellow-50"
                            : "text-richblack-100 hover:text-white"
                        }`}
                      >
                        <span>{link.title}</span>
                        <BsChevronDown
                          className={`h-4 w-4 text-richblack-400 transition-transform duration-200 ${
                            mobileCatalogOpen ? "rotate-180" : ""
                          }`}
                        />
                      </button>

                      {/* Accordion Content Panel */}
                      {mobileCatalogOpen && (
                        <div className="ml-2 mb-2 flex flex-col space-y-1.5 border-l border-richblack-700/80 pl-3 pt-1">
                          {loading ? (
                            <p className="py-1 text-xs text-richblack-400">Loading categories...</p>
                          ) : subLinks?.length ? (
                            subLinks.map((subLink, i) => (
                              <Link
                                key={i}
                                to={`/catalog/${subLink.name.split(" ").join("-").toLowerCase()}`}
                                onClick={() => setMobileMenuOpen(false)}
                                className="py-1.5 text-sm text-richblack-300 hover:text-yellow-50 transition-colors"
                              >
                                {subLink.name}
                              </Link>
                            ))
                          ) : (
                            <p className="py-1 text-xs text-richblack-400">No categories found</p>
                          )}
                        </div>
                      )}
                    </div>
                  ) : (
                    <Link
                      to={link.path}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`block py-2.5 text-[15px] font-medium transition-colors ${
                        matchRoute(link.path)
                          ? "text-yellow-50"
                          : "text-richblack-100 hover:text-white"
                      }`}
                    >
                      {link.title}
                    </Link>
                  )}
                </div>
              ))}
            </nav>

            {/* Logged In User Profile Card */}
            {token !== null && (
              <div className="flex flex-col space-y-3 pt-2">
                <div className="flex items-center gap-3 rounded-xl border border-richblack-700/80 bg-richblack-800/80 p-3">
                  <img
                    src={user?.image}
                    alt={user?.firstName}
                    className="aspect-square w-11 rounded-full object-cover border border-richblack-600"
                  />
                  <div className="flex flex-col min-w-0">
                    <p className="truncate text-sm font-semibold text-richblack-5">
                      {user?.firstName} {user?.lastName}
                    </p>
                    <p className="truncate text-xs text-richblack-300">
                      {user?.email}
                    </p>
                    <span className="mt-1 w-fit rounded-full bg-richblack-700 px-2 py-0.5 text-[10px] font-medium text-yellow-50 capitalize">
                      {user?.accountType?.toLowerCase()}
                    </span>
                  </div>
                </div>

                <div className="flex flex-col space-y-1 text-sm text-richblack-200">
                  <Link
                    to="/dashboard/my-profile"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-2.5 rounded-lg px-3 py-2 hover:bg-richblack-800 hover:text-white transition-colors"
                  >
                    <VscDashboard className="text-yellow-50" />
                    <span>Dashboard</span>
                  </Link>
                  <Link
                    to="/dashboard/settings"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-2.5 rounded-lg px-3 py-2 hover:bg-richblack-800 hover:text-white transition-colors"
                  >
                    <VscSettingsGear className="text-richblack-400" />
                    <span>Settings</span>
                  </Link>
                </div>
              </div>
            )}
          </div>

          {/* ─── BOTTOM ACTIONS (MINDCLOUD MOBILE STYLE) ─── */}
          <div className="pt-6 border-t border-richblack-800 flex flex-col gap-3">
            {token === null ? (
              <>
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full text-center py-2.5 text-sm font-semibold text-richblack-200 hover:text-white transition-colors rounded-lg border border-richblack-700 bg-richblack-800"
                >
                  Sign in
                </Link>
                <Link
                  to="/signup"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-yellow-50 py-2.5 text-sm font-semibold text-richblack-900 shadow-sm transition-all hover:bg-yellow-100"
                >
                  <span>Get started</span>
                  <FiChevronRight className="h-4 w-4 stroke-[2.5]" />
                </Link>
              </>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false)
                  setConfirmationModal({
                    text1: "Are you sure?",
                    text2: "You will be logged out of your account.",
                    btn1Text: "Logout",
                    btn2Text: "Cancel",
                    btn1Handler: () => dispatch(logout(navigate)),
                    btn2Handler: () => setConfirmationModal(null),
                  })
                }}
                className="flex w-full items-center justify-center gap-2 rounded-lg border border-pink-700/50 bg-pink-900/20 py-2.5 text-sm font-semibold text-pink-200 hover:bg-pink-900/40 transition-colors"
              >
                <VscSignOut className="text-base" />
                <span>Logout</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Confirmation Modal for Mobile Logout */}
      {confirmationModal && <ConfirmationModal modalData={confirmationModal} />}
    </>
  )
}

export default Navbar
