import { Injectable, signal, computed, inject } from '@angular/core';
import { LocalStorageService } from './local-storage.service';
import { Client } from '../../shared/models/models';

@Injectable({
    providedIn: 'root'
})
export class ClientService {
    private storage = inject(LocalStorageService);
    private readonly CLIENTS_KEY = 'cleaning_clients';

    private clientsSignal = signal<Client[]>(this.storage.getItem<Client[]>(this.CLIENTS_KEY) || []);

    getClients() {
        return this.clientsSignal;
    }

    addClient(client: Client) {
        const current = this.clientsSignal();
        const updated = [...current, client];
        this.clientsSignal.set(updated);
        this.storage.setItem(this.CLIENTS_KEY, updated);
    }

    updateClient(updatedClient: Client) {
        const updated = this.clientsSignal().map(c =>
            c.id === updatedClient.id ? updatedClient : c
        );
        this.clientsSignal.set(updated);
        this.storage.setItem(this.CLIENTS_KEY, updated);
    }

    deleteClient(id: string) {
        const updated = this.clientsSignal().filter(c => c.id !== id);
        this.clientsSignal.set(updated);
        this.storage.setItem(this.CLIENTS_KEY, updated);
    }
}
