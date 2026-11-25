import useProperties from './hooks/useProperties';
import PropertyList from './components/PropertyList';
import PropertyForm from './components/PropertyForm';

const App = () => {
  const { properties, loading, error, add, remove } = useProperties();

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-4">LeaseFlow</h1>
      <PropertyForm onAdd={add} />
      <PropertyList
        properties={properties}
        loading={loading}
        error={error}
        remove={remove}
      />
    </div>
  );
};

export default App;