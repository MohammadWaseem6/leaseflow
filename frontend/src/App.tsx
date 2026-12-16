import { Link, useLocation, useNavigate } from 'react-router-dom'
import AppRoutes from './routes/AppRoutes'

const OWN_NAV = ['/', '/dashboard', '/login', '/register']

const App = () => {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const token = localStorage.getItem('token')
  const showNav = !OWN_NAV.includes(pathname)

  const handleLogout = () => {
    localStorage.removeItem('token')
    navigate('/')
  }

  return (
    <div className='min-h-screen bg-[#04100e] text-white'>
      {showNav && (
        <nav className='sticky top-0 z-10 border-b border-white/10 bg-black/40 backdrop-blur-xl'>
          <div className='mx-auto flex h-16 max-w-7xl items-center justify-between px-6'>
            <Link to='/' className='flex items-center gap-2 text-lg font-bold tracking-tight'>
              <span className='grid h-8 w-8 place-items-center rounded-lg bg-[#c6f432] text-sm font-black text-black'>L</span>
              LeaseFlow
            </Link>

            <div className='flex items-center gap-5 text-sm'>
              {token ? (
                <>
                  <Link to='/dashboard' className='font-medium text-white/70 hover:text-white'>Dashboard</Link>
                  <button
                    onClick={handleLogout}
                    className='rounded-full border border-white/15 px-4 py-1.5 font-medium hover:bg-white/10'
                  >
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link to='/login' className='font-medium text-white/70 hover:text-white'>Login</Link>
                  <Link
                    to='/register'
                    className='rounded-full bg-[#c6f432] px-4 py-1.5 font-bold text-black hover:brightness-110'
                  >
                    Sign up
                  </Link>
                </>
              )}
            </div>
          </div>
        </nav>
      )}

      <AppRoutes />
    </div>
  )
}

export default App
