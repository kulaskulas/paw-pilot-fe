import { useState } from 'react'
import { Bookmark, ShoppingBag, Star } from 'lucide-react'
import { getPetTheme } from '../../config/petThemes'
import type { PetThemeId } from '../../types/pet'
import { Card } from '../ui'

interface RecommendedProduct {
  id: string
  name: string
  category: string
  price: string
  rating: string
  accentClass: string
}

const DOG_PRODUCTS: RecommendedProduct[] = [
  {
    id: 'dog-salmon-bites',
    name: 'Wild Salmon Training Treats',
    category: 'Treats',
    price: '$14.99',
    rating: '4.9',
    accentClass: 'bg-amber-100 text-amber-700',
  },
  {
    id: 'dog-rope-tug',
    name: 'Durable Cotton Rope Tug Toy',
    category: 'Toys',
    price: '$11.50',
    rating: '4.8',
    accentClass: 'bg-sky-100 text-sky-700',
  },
  {
    id: 'dog-no-pull-harness',
    name: 'Padded No-Pull Walk Harness',
    category: 'Walk Gear',
    price: '$29.00',
    rating: '4.9',
    accentClass: 'bg-emerald-100 text-emerald-700',
  },
]

const CAT_PRODUCTS: RecommendedProduct[] = [
  {
    id: 'cat-feather-wand',
    name: 'Interactive Feather Teaser Wand',
    category: 'Toys',
    price: '$9.99',
    rating: '4.9',
    accentClass: 'bg-rose-100 text-rose-700',
  },
  {
    id: 'cat-freeze-dried',
    name: 'Freeze-Dried Chicken Bites',
    category: 'Treats',
    price: '$13.49',
    rating: '4.8',
    accentClass: 'bg-amber-100 text-amber-700',
  },
  {
    id: 'cat-water-fountain',
    name: 'Whisper-Quiet Water Fountain',
    category: 'Hydration',
    price: '$32.00',
    rating: '4.9',
    accentClass: 'bg-sky-100 text-sky-700',
  },
]

const GENERAL_PRODUCTS: RecommendedProduct[] = [
  {
    id: 'pet-grooming-brush',
    name: 'Gentle Daily Grooming Brush',
    category: 'Grooming',
    price: '$15.99',
    rating: '4.8',
    accentClass: 'bg-violet-100 text-violet-700',
  },
  {
    id: 'pet-ceramic-bowl',
    name: 'Non-Slip Ceramic Food Bowl',
    category: 'Feeding',
    price: '$18.50',
    rating: '4.9',
    accentClass: 'bg-emerald-100 text-emerald-700',
  },
  {
    id: 'pet-cozy-blanket',
    name: 'Ultra-Soft Cozy Nap Blanket',
    category: 'Comfort',
    price: '$22.00',
    rating: '4.9',
    accentClass: 'bg-amber-100 text-amber-700',
  },
]

function getProductsForSpecies(species: string): RecommendedProduct[] {
  const normalized = species.trim().toLowerCase()
  if (normalized.includes('dog') || normalized.includes('pup')) {
    return DOG_PRODUCTS
  }
  if (normalized.includes('cat') || normalized.includes('kit')) {
    return CAT_PRODUCTS
  }
  return GENERAL_PRODUCTS
}

interface RecommendedProductsCardProps {
  petName: string
  petSpecies: string
  petTheme?: PetThemeId | null
}

export function RecommendedProductsCard({
  petName,
  petSpecies,
  petTheme,
}: RecommendedProductsCardProps) {
  const [savedIds, setSavedIds] = useState<Record<string, boolean>>({})
  const theme = getPetTheme(petTheme)
  const products = getProductsForSpecies(petSpecies)

  function toggleSaved(productId: string) {
    setSavedIds((prev) => ({
      ...prev,
      [productId]: !prev[productId],
    }))
  }

  return (
    <Card>
      <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Recommended Products
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Picked for {petName} ({petSpecies})
          </p>
        </div>
        <span
          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${theme.badgeClass}`}
        >
          <ShoppingBag className="h-3 w-3" />
          Shop
        </span>
      </div>

      <ul className="mt-4 space-y-3">
        {products.map((product) => {
          const isSaved = Boolean(savedIds[product.id])
          return (
            <li
              key={product.id}
              className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 p-2.5 transition hover:border-slate-200 hover:bg-slate-50/70"
            >
              <div className="flex min-w-0 items-center gap-3">
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${product.accentClass}`}
                >
                  <ShoppingBag className="h-4 w-4" />
                </div>

                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-slate-900">
                    {product.name}
                  </p>
                  <div className="mt-0.5 flex items-center gap-2 text-xs text-slate-500">
                    <span>{product.category}</span>
                    <span>&bull;</span>
                    <span className="inline-flex items-center gap-0.5 text-amber-600">
                      <Star className="h-3 w-3 fill-current" />
                      {product.rating}
                    </span>
                    <span>&bull;</span>
                    <span className="font-semibold text-slate-700">
                      {product.price}
                    </span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => toggleSaved(product.id)}
                aria-label={
                  isSaved
                    ? `Remove ${product.name} from saved`
                    : `Save ${product.name}`
                }
                aria-pressed={isSaved}
                className={`inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border transition ${
                  isSaved
                    ? 'border-amber-200 bg-amber-50 text-amber-600'
                    : 'border-slate-200 bg-white text-slate-400 hover:bg-slate-50 hover:text-slate-700'
                }`}
              >
                <Bookmark
                  className={`h-3.5 w-3.5 ${isSaved ? 'fill-current' : ''}`}
                />
              </button>
            </li>
          )
        })}
      </ul>
    </Card>
  )
}

