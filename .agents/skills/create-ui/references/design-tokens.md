<!-- TEMPLATE: placeholder herdado da stack laravel-inertia na Fase 5 - substitua pelos valores reais de marca do observatur assim que o design system do projeto for definido. -->

# Design Tokens — Laravel + Inertia Reference Example

**Stack note:** these are illustrative concrete values from one real project on this stack — a specific button/input/card/badge palette and a specific mock-data domain (a marketplace's products). Every project on this stack should have its own `design-tokens.md` with its own brand values; treat this file as a worked example of the *shape* a token reference should take (button variants, input/card/badge states, icon scale, interface-state snippets, mock-data discipline), not as the literal palette to reuse.

Reference for `create-ui`. Within a given project, this is the single canonical location for that project's classes — copy from here, don't re-derive or paste variants of this list into other skills or rule files. If a token needs to change, change it once, here.

## Buttons and actions

- **Primary (one per screen):** `bg-blue-600 hover:bg-blue-700 active:scale-95 text-white font-medium px-4 py-2 rounded-xl transition-all duration-150 shadow-sm shadow-blue-500/20`
- **Secondary (neutral):** `bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700/80 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 font-medium px-4 py-2 rounded-xl transition-all`
- **Destructive:** `bg-rose-600 hover:bg-rose-700 active:scale-95 text-white font-medium px-4 py-2 rounded-xl transition-all`
- **Ghost:** `text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/60 p-2 rounded-lg transition-colors`

## Forms and inputs

- **Input / select:** `w-full px-3.5 py-2.5 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all text-sm`
- **Field label:** `block text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wide mb-1.5`
- **Inertia error message:** `text-xs text-rose-500 font-medium mt-1`

## Surfaces and cards

- **Base card:** `bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm overflow-hidden`
- **Interactive card (hoverable):** `bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-500/40 dark:hover:border-blue-500/40 rounded-2xl shadow-sm hover:shadow-md transition-all duration-200`
- **Section title:** `text-sm font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wide mb-4`

## Status badges

- **Success / active / completed:** `inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-800/50`
- **Warning / pending:** `inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-50 text-amber-700 border border-amber-200 dark:bg-amber-950/40 dark:text-amber-400 dark:border-amber-800/50`
- **Error / cancelled / inactive:** `inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-rose-50 text-rose-700 border border-rose-200 dark:bg-rose-950/40 dark:text-rose-400 dark:border-rose-800/50`
- **Neutral / draft:** `inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-700 border border-slate-200 dark:bg-slate-800/60 dark:text-slate-300 dark:border-slate-700/60`

## Icon scale (`lucide-react` only)

- `w-4 h-4` — inside buttons, badges, inputs, table cells.
- `w-5 h-5` — stat cards, menus, section titles.
- `w-6 h-6` to `w-8 h-8` — feature headers, modals, empty states.

## Interface states — full snippets

### Skeleton loader

```jsx
<div className="grid grid-cols-1 md:grid-cols-4 gap-4">
  {[1, 2, 3, 4].map((i) => (
    <div key={i} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 animate-pulse">
      <div className="h-4 w-24 bg-slate-200 dark:bg-slate-800 rounded mb-3" />
      <div className="h-8 w-32 bg-slate-200 dark:bg-slate-800 rounded" />
    </div>
  ))}
</div>
```

### Empty state

```jsx
<div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-12 text-center flex flex-col items-center justify-center">
  <div className="p-4 bg-slate-100 dark:bg-slate-800 rounded-full mb-4 text-slate-400">
    <Inbox className="w-8 h-8" />
  </div>
  <h3 className="text-base font-semibold text-slate-900 dark:text-white mb-1">
    Nenhum registro encontrado
  </h3>
  <p className="text-sm text-slate-500 dark:text-slate-400 max-w-sm mb-6">
    Não encontramos dados correspondentes aos filtros aplicados ou ainda não há itens cadastrados.
  </p>
  <button onClick={onLimparFiltros} className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium text-sm transition-colors">
    Limpar Filtros
  </button>
</div>
```

### Save button with `processing` feedback

```jsx
<button
  type="submit"
  disabled={processing}
  className="bg-blue-600 hover:bg-blue-700 active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed text-white font-medium px-4 py-2 rounded-xl transition-all duration-150 shadow-sm shadow-blue-500/20 inline-flex items-center"
>
  {processing && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
  Salvar
</button>
```

## Hyper-realistic mock data — reference example

Used for Build mode's contract-first mocks. Never use generic placeholders (`"teste 1"`, `"foo"`) — exercise real edge cases instead: long names, varied currency, explicit nulls, every status variant.

```jsx
const MOCK_PRODUTOS = [
  {
    id: 'p1',
    hashid: 'a1b2c3d4',
    nome: 'Arroz Tipo 1 Grão Nobre 5kg',
    categoria: 'Alimentos & Grãos',
    sku: 'ALM-ARR-001',
    preco: 28.90,
    estoque: 145,
    status: 'ativo',
    criado_em: '2026-08-01T10:30:00Z',
  },
  {
    id: 'p2',
    hashid: 'e5f6g7h8',
    nome: 'Azeite de Oliva Extra Virgem Especial 500ml Importado',
    categoria: 'Óleos & Condimentos',
    sku: 'OLE-AZT-002',
    preco: 42.50,
    estoque: 0,
    status: 'esgotado',
    criado_em: '2026-07-28T14:15:00Z',
  },
  {
    id: 'p3',
    hashid: 'i9j0k1l2',
    nome: 'Feijão Carioca',
    categoria: 'Alimentos & Grãos',
    sku: 'ALM-FEJ-014',
    preco: 8.99,
    estoque: 320,
    status: 'ativo',
    criado_em: null, // exercises the "-" date fallback
  },
];
```
