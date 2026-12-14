import { MapPin, Phone, Star, Stethoscope } from 'lucide-react'
import { getPetTheme } from '../../config/petThemes'
import type { PetThemeId } from '../../types/pet'
import { Card } from '../ui'

interface VetClinic {
  id: string
  name: string
  address: string
  distance: string
  rating: string
  hoursLabel: string
  isEmergency?: boolean
  phone: string
}

const NEARBY_CLINICS: VetClinic[] = [
  {
    id: 'vet-paws-care',
    name: 'Paws & Claws Animal Hospital',
    address: '124 Maple Ave, Suite B',
    distance: '0.8 km',
    rating: '4.9',
    hoursLabel: '24/7 Emergency',
    isEmergency: true,
    phone: '+1-555-0142',
  },
  {
    id: 'vet-greenfield',
    name: 'Greenfield Veterinary Clinic',
    address: '450 Oakridge Blvd',
    distance: '1.4 km',
    rating: '4.8',
    hoursLabel: 'Open until 8:00 PM',
    phone: '+1-555-0198',
  },
  {
    id: 'vet-happy-tails',
    name: 'Happy Tails Wellness & Dental',
    address: '89 Cedar Park Rd',
    distance: '2.1 km',
    rating: '4.9',
    hoursLabel: 'Open until 6:30 PM',
    phone: '+1-555-0175',
  },
]

interface NearbyVetClinicsCardProps {
  petTheme?: PetThemeId | null
}

export function NearbyVetClinicsCard({ petTheme }: NearbyVetClinicsCardProps) {
  const theme = getPetTheme(petTheme)

  return (
    <Card>
      <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Nearby Vet Clinics
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Trusted local &amp; emergency care
          </p>
        </div>
        <span
          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${theme.badgeClass}`}
        >
          <Stethoscope className="h-3 w-3" />
          Care
        </span>
      </div>

      <ul className="mt-4 space-y-3">
        {NEARBY_CLINICS.map((clinic) => (
          <li
            key={clinic.id}
            className="rounded-xl border border-slate-100 p-3 transition hover:border-slate-200 hover:bg-slate-50/70"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-slate-900">
                  {clinic.name}
                </p>
                <p className="mt-0.5 flex items-center gap-1 truncate text-xs text-slate-500">
                  <MapPin className="h-3 w-3 shrink-0 text-slate-400" />
                  <span className="truncate">{clinic.address}</span>
                  <span>&bull;</span>
                  <span className="shrink-0 font-medium text-slate-600">
                    {clinic.distance}
                  </span>
                </p>
              </div>

              <a
                href={`tel:${clinic.phone}`}
                aria-label={`Call ${clinic.name}`}
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:bg-slate-50 hover:text-slate-800"
              >
                <Phone className="h-3.5 w-3.5" />
              </a>
            </div>

            <div className="mt-2 flex items-center justify-between gap-2 text-xs">
              <span
                className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium ${
                  clinic.isEmergency
                    ? 'bg-rose-50 text-rose-700'
                    : 'bg-emerald-50 text-emerald-700'
                }`}
              >
                {clinic.hoursLabel}
              </span>

              <span className="inline-flex items-center gap-0.5 font-medium text-amber-600">
                <Star className="h-3 w-3 fill-current" />
                {clinic.rating}
              </span>
            </div>
          </li>
        ))}
      </ul>
    </Card>
  )
}

