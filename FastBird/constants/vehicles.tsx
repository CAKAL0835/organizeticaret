import React from 'react';
import { PersonStanding, Bike, CarFront, Truck, Container, Route, Plane, BusFront } from 'lucide-react-native';
import MotorcycleIcon from '../components/ui/MotorcycleIcon';

// Araç adları/açıklamaları: t.vehicles[id]
export type VehicleId =
  | 'walking' | 'bicycle' | 'motorcycle' | 'car' | 'van' | 'truck' | 'tir' | 'aircraft'
  | 'vip_car' | 'vip_minibus';

export type PackageId = 'light' | 'standard' | 'vip';

export interface Vehicle {
  id: VehicleId;
  pkg: PackageId;
  /** Kurye Çağır akışıyla (10 sn algoritması) eşleşir mi? VIP'ler ayrı rezervasyonla. */
  dispatchable: boolean;
  Icon: (p: { size?: number; color?: string }) => React.ReactElement;
}

export const VEHICLES: Vehicle[] = [
  { id: 'walking', pkg: 'light', dispatchable: true, Icon: (p) => <PersonStanding {...p} /> },
  { id: 'bicycle', pkg: 'light', dispatchable: true, Icon: (p) => <Bike {...p} /> },
  { id: 'motorcycle', pkg: 'standard', dispatchable: true, Icon: (p) => <MotorcycleIcon {...p} /> },
  { id: 'car', pkg: 'standard', dispatchable: true, Icon: (p) => <CarFront {...p} /> },
  { id: 'van', pkg: 'standard', dispatchable: true, Icon: (p) => <Truck {...p} /> },
  { id: 'truck', pkg: 'vip', dispatchable: true, Icon: (p) => <Container {...p} /> },
  { id: 'tir', pkg: 'vip', dispatchable: true, Icon: (p) => <Route {...p} /> },
  { id: 'aircraft', pkg: 'vip', dispatchable: true, Icon: (p) => <Plane {...p} /> },
  { id: 'vip_car', pkg: 'vip', dispatchable: false, Icon: (p) => <CarFront {...p} /> },
  { id: 'vip_minibus', pkg: 'vip', dispatchable: false, Icon: (p) => <BusFront {...p} /> },
];

export const DISPATCH_VEHICLES = VEHICLES.filter((v) => v.dispatchable);

export const vehicleById = (id: string) => VEHICLES.find((v) => v.id === id);

/** Kurye aylık üyelik paketleri (sesli nottaki fiyatlar, USD) */
// Metinler: t.packages[id]
export const PACKAGES: Record<PackageId, { price: number }> = {
  light: { price: 3 },
  standard: { price: 5 },
  vip: { price: 10 },
};

const PKG_ORDER: PackageId[] = ['light', 'standard', 'vip'];

/** Seçilen araçlar için ödenecek paket: en üst paket geçerli */
export function packageFor(vehicleIds: string[]): PackageId | null {
  let best = -1;
  for (const id of vehicleIds) {
    const v = vehicleById(id);
    if (v) best = Math.max(best, PKG_ORDER.indexOf(v.pkg));
  }
  return best >= 0 ? PKG_ORDER[best] : null;
}
