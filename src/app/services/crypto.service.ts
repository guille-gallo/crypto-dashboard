import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Crypto } from '../models/crypto.model';

@Injectable({ providedIn: 'root' })
export class CryptoService {
  private apiUrl = 'https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=100&page=1&sparkline=false';

  constructor(private http: HttpClient) {}

  getCryptos(): Observable<Crypto[]> {
      console.debug('[CryptoService] Fetching cryptos from:', this.apiUrl);
      return this.http.get<any[]>(this.apiUrl).pipe(
        map(data => {
          console.debug('[CryptoService] Raw API response:', data);
          return data.map(item => ({
            id: item.market_cap_rank,
            name: item.name,
            symbol: item.symbol.toUpperCase(),
            price: item.current_price,
            marketCap: item.market_cap,
            image: item.image,
            priceChange24h: item.price_change_24h
          }));
        })
      );
  }

  getCryptoDetails(id: string): Observable<any> {
    const url = `https://api.coingecko.com/api/v3/coins/${id}?localization=false&tickers=false&market_data=true&community_data=false&developer_data=false&sparkline=false`;
    console.debug('[CryptoService] Fetching details for:', id);
    return this.http.get<any>(url);
  }

  getCryptoHistory(id: string, days: number = 30): Observable<any> {
    const url = `https://api.coingecko.com/api/v3/coins/${id}/market_chart?vs_currency=usd&days=${days}`;
    console.debug('[CryptoService] Fetching price history for:', id);
    return this.http.get<any>(url);
  }
}
