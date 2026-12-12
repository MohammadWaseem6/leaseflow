import Panel from '../Panel'
import PropertyList from '@/components/properties/PropertyList'
import type { Property } from '@/types'

type Props = {
  properties: Property[]
  loading: boolean
  error: string | null
  remove: (id: string) => Promise<void>
  edit: (
    id: string,
    data: Partial<Omit<Property, 'id' | 'owner_id'>>
  ) => Promise<void>
}

const PropertiesView = ({
  properties,
  loading,
  error,
  remove,
  edit
}: Props) => (
  <Panel title='Properties'>
    <PropertyList
      properties={properties}
      loading={loading}
      error={error}
      remove={remove}
      edit={edit}
    />
  </Panel>
)

export default PropertiesView