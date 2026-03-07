export interface Cleaner {
    id: string;
    name: string;
    phone: string;
    email: string;
    password?: string;
}

export type JobStatus = 'Pending' | 'In Progress' | 'Completed';

export interface QuoteInfo {
    pricingTemplate: string;
    serviceTemplate: string;
    invoiceId: string;
    isVatExempt: boolean;
}

export interface CompanyDetail {
    name: string;
    logo: string; // Base64 or URL
    address: string;
    details: string;
    email?: string;
    phone?: string;
    currencySymbol: string;
}

export interface Job {
    id: string;
    clientId: string; // Linked client
    customerName: string;
    phone: string;
    address: string;
    cleaningType: 'Home' | 'Office' | 'Deep Cleaning';
    schedule: string;
    price: number;
    status: JobStatus;
    assignedCleanerId: string;
    instructions?: string;

    // New fields
    surveyDetails?: string;
    otherDetails?: string;
    quoteInfo?: QuoteInfo;
}

export interface Earning {
    jobId: string;
    date: Date;
    customerName: string;
    amount: number;
}

export interface Client {
    id: string;
    name: string;
    email: string;
    phone: string;
    location: string;
    company: string;
    createdAt: string;
}

export interface Task {
    id: string;
    title: string;
    description: string;
    status: 'To Do' | 'Doing' | 'Done';
    deadline?: Date | string;
    createdAt: Date;
}
