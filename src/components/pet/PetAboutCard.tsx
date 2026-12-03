import { Calendar, User as UserIcon } from 'lucide-react'
import type { PetProfile } from '../../types/pet'
import { Card } from '../ui'

interface PetAboutCardProps {
  pet: PetProfile
  ownerName?: string
}

export function PetAboutCard({ pet, ownerName = 'You' }: PetAboutCardProps) {
  return (
    <Card>
      <h2 className="text-base font-bold text-slate-900">About {pet.name}</h2>
      <dl className="mt-4 space-y-3 text-sm">
        <div className="flex items-center justify-between">
          <dt className="text-slate-500">Species</dt>
          <dd className="font-medium text-slate-900">{pet.species}</dd>
        </div>
        <div className="flex items-center justify-between">
          <dt className="text-slate-500">Breed</dt>
          <dd className="font-medium text-slate-900">
            {pet.breed || 'Not specified'}
          </dd>
        </div>
        <div className="flex items-center justify-between">
          <dt className="text-slate-500">Gender</dt>
          <dd className="font-medium text-slate-900">{pet.gender}</dd>
        </div>
        <div className="flex items-center justify-between">
          <dt className="inline-flex items-center gap-1.5 text-slate-500">
            <Calendar className="h-3.5 w-3.5" />
            Birthday
          </dt>
          <dd className="font-medium text-slate-900">
            {pet.date_of_birth || 'Not set'}
          </dd>
        </div>
        <div className="flex items-center justify-between border-t border-slate-100 pt-3">
          <dt className="inline-flex items-center gap-1.5 text-slate-500">
            <UserIcon className="h-3.5 w-3.5" />
            Owner
          </dt>
          <dd className="font-medium text-slate-900">{ownerName}</dd>
        </div>
      </dl>
    </Card>
  )
}

