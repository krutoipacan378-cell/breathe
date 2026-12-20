import { Link } from 'react-router-dom'
import { Screen } from '../components/Screen'

export const NotFound = () => (
  <Screen title="Не нашлось">
    <h1 className="title pt-16">Такой практики нет</h1>
    <p className="mt-3 text-secondary">Возможно, она удалена. Остальные на месте.</p>
    <Link to="/library" className="btn btn-primary mt-8">К практикам</Link>
  </Screen>
)
