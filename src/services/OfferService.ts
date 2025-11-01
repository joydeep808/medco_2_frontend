/**
 * Offer Service
 * Handles offer-related API calls
 */

import { getRequest } from '@utils/AxiosUtil';
import { ApiResponse } from '@interfaces/response/common';

export interface Offer {
  id: number;
  title: string;
  description: string;
  offerType:
    | 'BUY_X_GET_Y'
    | 'FLAT_DISCOUNT'
    | 'PERCENTAGE_DISCOUNT'
    | 'COMBO_OFFER';
  discountType: string;
  discountValue: number;
  validFrom: number;
  validUntil: number;
  isActive: boolean;
  pharmacyId?: number;
  applicableMedicines?: number[];
  imageUrl?: string;
}

export class OfferService {
  private static readonly BASE_URL = '/offers';

  /**
   * Get active offers
   */
  static async getActiveOffers(
    pharmacyId?: number,
    categoryId?: number,
    medicineId?: number,
  ): Promise<ApiResponse<Offer[]>> {
    const params = new URLSearchParams();
    if (pharmacyId) params.append('pharmacyId', pharmacyId.toString());
    if (categoryId) params.append('categoryId', categoryId.toString());
    if (medicineId) params.append('medicineId', medicineId.toString());

    return getRequest<Offer[]>(`${this.BASE_URL}/active?${params.toString()}`);
  }

  /**
   * Get featured offers
   */
  static async getFeaturedOffers(
    limit: number = 10,
  ): Promise<ApiResponse<Offer[]>> {
    return getRequest<Offer[]>(`${this.BASE_URL}/featured?limit=${limit}`);
  }

  /**
   * Get offer details
   */
  static async getOfferDetails(offerId: number): Promise<ApiResponse<Offer>> {
    return getRequest<Offer>(`${this.BASE_URL}/${offerId}`);
  }
}

export default OfferService;
