import { decodeJwtPayload } from './JwtDecoder';
import tokenStore from '@store/TokenStore';

export class TokenValidator {
  /**
   * Check if a JWT token is expired
   */
  static isTokenExpired(token: string): boolean {
    try {
      const payload = decodeJwtPayload(token);
      const exp = payload.exp * 1000;
      const currentTime = Date.now();

      return exp < currentTime;
      // const currentTime = Math.floor(Date.now() / 1000);

      // // Check if token has exp claim and if it's expired
      // if (payload.exp && payload.exp < currentTime) {
      //   return true;
      // }

    } catch (error) {
      // If we can't decode the token, consider it expired
      return true;
    }
  }

  /**
   * Check if access token is valid (exists and not expired)
   */
  static isAccessTokenValid(): boolean {
    const accessToken = tokenStore.getAccessToken();

    if (!accessToken) {
      return false;
    }

    return !this.isTokenExpired(accessToken);
  }

  /**
   * Check if refresh token exists and is valid
   */
  static isRefreshTokenValid(): boolean {
    const refreshToken = tokenStore.getRefreshToken();

    if (!refreshToken) {
      return false;
    }
   return true;
  }

  /**
   * Get time until token expires (in seconds)
   */
  static getTokenExpiryTime(token: string): number | null {
    try {
      const payload = decodeJwtPayload(token);
      const currentTime = Math.floor(Date.now() / 1000);

      if (payload.exp) {
        return payload.exp - currentTime;
      }

      return null;
    } catch (error) {
      return null;
    }
  }
}
