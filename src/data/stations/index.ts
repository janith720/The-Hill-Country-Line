import type { Station } from '../types'
import { badulla } from './badulla'
import { demodara } from './demodara'
import { ella } from './ella'
import { nanuOya } from './nanu-oya'
import { pattipola } from './pattipola'

/** The five stops in route order, Nanu Oya to Badulla. One file each. */
export const stations: Station[] = [nanuOya, pattipola, ella, demodara, badulla]

export const stationContentBySlug = (slug: string): Station | undefined => stations.find((s) => s.slug === slug)
