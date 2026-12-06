import { Button } from '@/components/ui/button'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'

const LandingPage = () => {
  return (
    <div className='min-h-screen bg-white'>
      {/* herosection goes from here */}
      <section className='max-w-7xl mx-auto px-6 pt-24 pb-20 text-center'>
        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.15 }}
          className='text-5xl md:text-6xl font-bold tracking-tight'
        >
          Property Managemanet simplified
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.15 }}
          className='mt-6 text-xl text-gray-600 max-w-2xl mx-auto"'
        >
          {' '}
          Track properties, tenants, and rent payments in one place. Built for
          small landlords who are tired of spreadsheets.
        </motion.p>
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className='mt-10 flex gap-4 justify-center'
        >
          <Link to='/register'>
            <Button size='lg'>Get Started free</Button>
          </Link>
          <Link to='/login'>
            <button size='lg' variant='outline'>
              Sign in
            </button>
          </Link>
        </motion.div>
      </section>
      {/* features when scroll will go from here */}
    </div>
  )
}

export default LandingPage
