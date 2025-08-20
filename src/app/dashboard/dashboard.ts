import { Component, ViewChild } from '@angular/core';
import { CommonModule, DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatPaginator } from '@angular/material/paginator';
import { CryptoService } from '../services/crypto.service';
import { Crypto } from '../models/crypto.model';
// Ensure the Crypto interface includes image and priceChange24h

@Component({
    selector: 'app-dashboard',
    imports: [
      CommonModule,
      FormsModule,
      MatFormFieldModule,
      MatInputModule,
      MatTableModule,
      MatPaginatorModule,
      MatProgressSpinnerModule,
      DecimalPipe
    ],
    templateUrl: './dashboard.html',
    styleUrls: ['./dashboard.scss']
})
export class Dashboard {
  // ...existing code...
  showDetailsModal = false;
  selectedCrypto: Crypto | null = null;
  cryptos: Crypto[] = [];
  filteredCryptos: Crypto[] = [];
  pagedCryptos: Crypto[] = [];
  searchTerm: string = '';
  pageSize = 5;
  pageIndex = 0;
  loading = false;
  sortColumn: string = '';
  sortDirection: 'asc' | 'desc' = 'asc';

  @ViewChild(MatPaginator) paginator!: MatPaginator;

  constructor(private cryptoService: CryptoService) {
    this.fetchCryptos();
  }

  fetchCryptos(): void {
    this.loading = true;
    console.debug('[Dashboard] Subscribing to getCryptos()');
    this.cryptoService.getCryptos().subscribe((data) => {
      console.debug('[Dashboard] Received cryptos:', data);
      this.cryptos = data;
      this.filteredCryptos = data;
      this.pageIndex = 0;
      this.sortColumn = '';
      this.loading = false;
      this.updatePagedCryptos();
    });
  }

  applyFilter(): void {
    const term = this.searchTerm.trim().toLowerCase();
    let baseList = [...this.cryptos];
    if (term) {
      baseList = baseList.filter(c =>
        c.name.toLowerCase().includes(term) ||
        c.symbol.toLowerCase().includes(term)
      );
    }
    this.filteredCryptos = baseList;
    this.pageIndex = 0;
    this.updatePagedCryptos();
  }

  sortData(column: string): void {
    if (this.sortColumn === column) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortColumn = column;
      this.sortDirection = 'asc';
    }
    let baseList = [...this.cryptos];
    if (this.searchTerm.trim()) {
      const term = this.searchTerm.trim().toLowerCase();
      baseList = baseList.filter(c =>
        c.name.toLowerCase().includes(term) ||
        c.symbol.toLowerCase().includes(term)
      );
    }
    baseList.sort((a, b) => {
      let valA: any;
      let valB: any;
      switch (column) {
        case 'name':
          valA = a.name;
          valB = b.name;
          break;
        case 'symbol':
          valA = a.symbol;
          valB = b.symbol;
          break;
        case 'price':
          valA = a.price;
          valB = b.price;
          break;
        case 'marketCap':
          valA = a.marketCap;
          valB = b.marketCap;
          break;
        case 'priceChange24h':
          valA = (a as any).priceChange24h;
          valB = (b as any).priceChange24h;
          break;
        default:
          valA = a[column as keyof Crypto];
          valB = b[column as keyof Crypto];
      }
      if (typeof valA === 'string') {
        valA = valA.toLowerCase();
        valB = valB.toLowerCase();
      }
      if (valA < valB) return this.sortDirection === 'asc' ? -1 : 1;
      if (valA > valB) return this.sortDirection === 'asc' ? 1 : -1;
      return 0;
    });
    this.filteredCryptos = baseList;
    this.pageIndex = 0;
    this.updatePagedCryptos();
  }

  clearFilters(): void {
    this.searchTerm = '';
    this.sortColumn = '';
    this.sortDirection = 'asc';
    this.filteredCryptos = [...this.cryptos];
    this.pageIndex = 0;
    this.updatePagedCryptos();
  }

  onPageChange(event: any): void {
    this.pageIndex = event.pageIndex;
    this.pageSize = event.pageSize;
    this.updatePagedCryptos();
  }

  updatePagedCryptos(): void {
    const start = this.pageIndex * this.pageSize;
    const end = start + this.pageSize;
    this.pagedCryptos = this.filteredCryptos.slice(start, end);
  }

  openDetails(crypto: Crypto): void {
    this.selectedCrypto = crypto;
    this.showDetailsModal = true;
  }

  closeDetails(): void {
    this.showDetailsModal = false;
    this.selectedCrypto = null;
  }
}
