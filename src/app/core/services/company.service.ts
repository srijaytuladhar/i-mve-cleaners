import { Injectable, signal, inject } from '@angular/core';
import { LocalStorageService } from './local-storage.service';
import { CompanyDetail } from '../../shared/models/models';

@Injectable({
    providedIn: 'root'
})
export class CompanyService {
    private storage = inject(LocalStorageService);
    private readonly COMPANY_KEY = 'company_details';

    private defaultDetails: CompanyDetail = {
        name: 'Gurkha Cleaners Services',
        logo: '', // Placeholder or empty
        address: '123 Business Ave, Suite 100, City Center',
        details: 'Professional Cleaning Solutions for Home & Office',
        email: 'contact@gurkhacleaners.demo',
        phone: '555-0199',
        currencySymbol: '$'
    };

    private companySignal = signal<CompanyDetail>(
        this.storage.getItem<CompanyDetail>(this.COMPANY_KEY) || this.defaultDetails
    );

    getCompanyDetails() {
        return this.companySignal;
    }

    updateCompanyDetails(details: CompanyDetail) {
        this.companySignal.set(details);
        this.storage.setItem(this.COMPANY_KEY, details);
    }
}
