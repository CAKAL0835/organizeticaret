import { supabase } from '../utils/supabase';

export type CourierType = 'walking' | 'bicycle' | 'motorcycle' | 'car' | 'van' | 'truck' | 'tir' | 'aircraft';

export const COURIER_TYPE_NAMES: Record<string, string> = {
  walking: 'Yaya Kurye',
  bicycle: 'Bisikletli Kurye',
  motorcycle: 'Motokurye',
  car: 'Araçlı Kurye',
  van: 'Kamyonetli Kurye',
  truck: 'Kamyon Kurye',
  tir: 'Tır Kurye',
  aircraft: 'Helikopter & Uçak',
};

/** Her kuryenin cevap vermek için süresi (saniye). Sunucudaki değerle aynı olmalı. */
export const OFFER_SECONDS = 10;

export type RequestStatus = 'searching' | 'accepted' | 'agreed' | 'completed' | 'no_courier' | 'cancelled';

export interface CourierRequestRow {
  id: string;
  requester_id: string;
  courier_type: string;
  pickup_address: string;
  pickup_lat: number;
  pickup_lng: number;
  dropoff_address: string;
  dropoff_lat: number | null;
  dropoff_lng: number | null;
  scheduled_for: string | null;
  status: RequestStatus;
  round: number;
  accepted_courier_id: string | null;
  accepted_at: string | null;
  search_deadline: string;
  created_at: string;
}

export interface OfferRow {
  id: string;
  request_id: string;
  courier_id: string;
  round: number;
  position: number;
  distance_km: number;
  status: 'pending' | 'accepted' | 'declined' | 'timeout' | 'cancelled';
  sent_at: string;
  expires_at: string;
}

export interface DispatchResult {
  status: RequestStatus;
  offer: OfferRow | null;
}

export interface CreateRequestInput {
  courierType: string;
  pickupAddress: string;
  pickupLat: number;
  pickupLng: number;
  dropoffAddress: string;
  dropoffLat?: number | null;
  dropoffLng?: number | null;
  scheduledFor?: Date | null;
}

export const dispatchService = {
  // ---------------- Talep eden ----------------
  async createRequest(input: CreateRequestInput): Promise<string> {
    const { data, error } = await supabase.rpc('create_courier_request', {
      p_courier_type: input.courierType,
      p_pickup_address: input.pickupAddress,
      p_pickup_lat: input.pickupLat,
      p_pickup_lng: input.pickupLng,
      p_dropoff_address: input.dropoffAddress,
      p_dropoff_lat: input.dropoffLat ?? null,
      p_dropoff_lng: input.dropoffLng ?? null,
      p_scheduled_for: input.scheduledFor ? input.scheduledFor.toISOString() : null,
    });
    if (error) throw error;
    return data as string;
  },

  /** Sıradaki kuryeye geç (gerekirse) ve kuryeye push gönder. */
  async tick(requestId: string): Promise<DispatchResult> {
    const { data, error } = await supabase.functions.invoke('dispatch', {
      body: { request_id: requestId },
    });
    if (error) throw error;
    return data as DispatchResult;
  },

  async getRequest(requestId: string): Promise<CourierRequestRow | null> {
    const { data, error } = await supabase
      .from('courier_requests')
      .select('*')
      .eq('id', requestId)
      .maybeSingle();
    if (error) throw error;
    return data as CourierRequestRow | null;
  },

  async listMyRequests(userId: string): Promise<CourierRequestRow[]> {
    const { data, error } = await supabase
      .from('courier_requests')
      .select('*')
      .or(`requester_id.eq.${userId},accepted_courier_id.eq.${userId}`)
      .order('created_at', { ascending: false })
      .limit(50);
    if (error) throw error;
    return (data ?? []) as CourierRequestRow[];
  },

  async cancelRequest(requestId: string) {
    const { error } = await supabase.rpc('cancel_courier_request', { p_request_id: requestId });
    if (error) throw error;
  },

  async setAgreement(requestId: string, agreed: boolean) {
    const { error } = await supabase.rpc('set_request_agreement', {
      p_request_id: requestId,
      p_agreed: agreed,
    });
    if (error) throw error;
  },

  async getAcceptedCourier(requestId: string): Promise<{ full_name: string; phone: string } | null> {
    const { data, error } = await supabase.rpc('get_request_courier', { p_request_id: requestId });
    if (error) throw error;
    return data ?? null;
  },

  async countOnlineCouriers(courierType?: string | null): Promise<number | null> {
    const { data, error } = await supabase.rpc('count_online_couriers', {
      p_courier_type: courierType ?? null,
    });
    if (error) return null;
    return data as number;
  },

  // ---------------- Kurye ----------------
  async getOfferDetails(offerId: string): Promise<{ requester_name: string; trip_km: number | null } | null> {
    const { data, error } = await supabase.rpc('get_offer_details', { p_offer_id: offerId });
    if (error) return null;
    return data ?? null;
  },

  async registerVehicles(types: string[]) {
    const { error } = await supabase.rpc('register_courier_vehicles', { p_vehicle_types: types });
    if (error) throw error;
  },

  async setOnline(online: boolean, coords?: { lat: number; lng: number }, pushToken?: string | null) {
    const { data, error } = await supabase.rpc('set_courier_online', {
      p_online: online,
      p_lat: coords?.lat ?? null,
      p_lng: coords?.lng ?? null,
      p_push_token: pushToken ?? null,
    });
    if (error) throw error;
    return data as { ok: boolean; reason?: string };
  },

  async updateLocation(lat: number, lng: number) {
    const { error } = await supabase.rpc('update_courier_location', { p_lat: lat, p_lng: lng });
    if (error) throw error;
  },

  async getOffer(offerId: string): Promise<OfferRow | null> {
    const { data, error } = await supabase
      .from('request_offers')
      .select('*')
      .eq('id', offerId)
      .maybeSingle();
    if (error) throw error;
    return data as OfferRow | null;
  },

  async respondOffer(offerId: string, accept: boolean) {
    const { data, error } = await supabase.rpc('respond_offer', {
      p_offer_id: offerId,
      p_accept: accept,
    });
    if (error) throw error;
    return data as {
      ok: boolean;
      reason?: 'expired' | 'request_closed';
      accepted?: boolean;
      requester_name?: string;
      requester_phone?: string;
      pickup_address?: string;
      dropoff_address?: string;
    };
  },
};
