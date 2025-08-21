import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { map, catchError, retry } from 'rxjs/operators';
import { Crypto } from '../models/crypto.model';

@Injectable({ providedIn: 'root' })
export class CryptoService {
  private apiUrl = 'https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=100&page=1&sparkline=false';

  constructor(private http: HttpClient) {}

  private handleError(error: HttpErrorResponse) {
    let errorMessage = 'An unknown error occurred!';
    if (error.error && typeof error.error === 'object' && error.error.message) {
      // Client-side error
      errorMessage = `Error: ${error.error.message}`;
    } else {
      // Server-side error
      errorMessage = `Error Code: ${error.status}\nMessage: ${error.message}`;
    }
    console.error('[CryptoService] Error:', errorMessage);
    return throwError(() => new Error(errorMessage));
  }

  getCryptos(): Observable<Crypto[]> {
      console.debug('[CryptoService] Fetching cryptos from:', this.apiUrl);
      return this.http.get<any[]>(this.apiUrl).pipe(
        retry(2), // Retry failed requests twice
        map(data => {
          console.debug('[CryptoService] Raw API response:', data);
          return data.map(item => ({
            id: item.id,  // Use the actual coin ID for API calls
            rank: item.market_cap_rank,
            name: item.name,
            symbol: item.symbol.toUpperCase(),
            price: item.current_price,
            marketCap: item.market_cap,
            image: item.image,
            priceChange24h: item.price_change_24h
          }));
        }),
        catchError(this.handleError)
      );
  }

  getCryptoDetails(id: string): Observable<any> {
    const url = `https://api.coingecko.com/api/v3/coins/${id}?localization=false&tickers=false&market_data=true&community_data=false&developer_data=false&sparkline=false`;
    console.debug('[CryptoService] Fetching details for:', id);
    return this.http.get<any>(url).pipe(
      retry(1),
      catchError(this.handleError)
    );
  }

  getCryptoHistory(id: string, days: number = 30): Observable<any> {
    const url = `https://api.coingecko.com/api/v3/coins/${id}/market_chart?vs_currency=usd&days=${days}`;
    console.debug('[CryptoService] Fetching price history for:', id);
    return this.http.get<any>(url);
  }
}
