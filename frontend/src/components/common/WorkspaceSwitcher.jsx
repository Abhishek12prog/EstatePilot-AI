
import { useNavigate } from 'react-router-dom'
import { Search, House, ArrowLeftRight } from 'lucide-react'

export default function WorkspaceSwitcher({
  current = 'buyer'
}) {

  const navigate = useNavigate()

  const switchWorkspace = (workspace) => {

    sessionStorage.setItem(
      'estatepilot_workspace',
      workspace
    )

    navigate(
      workspace === 'owner' ? '/owner' : '/buyer'
    )

  }

  return (

    <div className="rounded-xl border border-slate-700 bg-slate-800 p-3">

      <div className="flex items-center gap-2 mb-3">

        <ArrowLeftRight
          size={15}
          className="text-slate-400"
        />

        <span className="text-xs font-medium text-slate-400">
          SWITCH WORKSPACE
        </span>

      </div>

      <div className="grid grid-cols-2 gap-2">

        <button
          type="button"
          aria-pressed={current === 'buyer'}
          onClick={() => switchWorkspace('buyer')}
          className={`rounded-lg px-3 py-2 flex items-center justify-center gap-2 text-sm ${
            current === 'buyer'
              ? 'bg-blue-600 text-white'
              : 'bg-slate-900 text-slate-300 hover:bg-slate-700'
          }`}
        >

          <Search size={16} />
          Buyer

        </button>

        <button
          type="button"
          aria-pressed={current === 'owner'}
          onClick={() => switchWorkspace('owner')}
          className={`rounded-lg px-3 py-2 flex items-center justify-center gap-2 text-sm ${
            current === 'owner'
              ? 'bg-blue-600 text-white'
              : 'bg-slate-900 text-slate-300 hover:bg-slate-700'
          }`}
        >

          <House size={16} />
          Seller

        </button>

      </div>

    </div>

  )
}
