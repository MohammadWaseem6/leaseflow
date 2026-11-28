import useProperties from './hooks/useProperties'
import PropertyList from './components/PropertyList'
import PropertyDialog from './components/PropertyDialog'

const App = () => {
  const { properties, loading, error, add, remove, edit } = useProperties()

  return (
    <div className='p-8'>
      <div className='flex justify-between items-center mb-6'>
        <h1 className='text-2xl font-bold'>LeaseFlow</h1>
        <PropertyDialog onSave={add} />
      </div>
      <PropertyList
        properties={properties}
        loading={loading}
        error={error}
        remove={remove}
        edit={edit}
      />
    </div>
  )
}

export default App
