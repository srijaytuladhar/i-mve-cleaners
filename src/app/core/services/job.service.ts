import { Injectable, signal, computed, inject } from '@angular/core';
import { LocalStorageService } from './local-storage.service';
import { Job, Earning, JobStatus } from '../../shared/models/models';
import { AuthService } from './auth.service';

@Injectable({
    providedIn: 'root'
})
export class JobService {
    private storage = inject(LocalStorageService);
    private authService = inject(AuthService);

    private readonly JOBS_KEY = 'cleaning_jobs';

    private jobsSignal = signal<Job[]>(this.storage.getItem<Job[]>(this.JOBS_KEY) || []);

    getJobs() {
        return computed(() => {
            const user = this.authService.currentUser();
            if (!user) return [];
            return this.jobsSignal().filter(job => job.assignedCleanerId === user.id);
        });
    }

    getAllJobs() {
        return this.jobsSignal;
    }

    getJobById(id: string) {
        return computed(() => {
            const allJobs = this.jobsSignal();
            return allJobs.find(j => j.id === id);
        });
    }

    addJob(job: Job) {
        const currentJobs = this.jobsSignal();
        const updatedJobs = [...currentJobs, job];
        this.jobsSignal.set(updatedJobs);
        this.storage.setItem(this.JOBS_KEY, updatedJobs);
    }

    updateJobStatus(jobId: string, status: JobStatus) {
        const updatedJobs = this.jobsSignal().map(job =>
            job.id === jobId ? { ...job, status } : job
        );
        this.jobsSignal.set(updatedJobs);
        this.storage.setItem(this.JOBS_KEY, updatedJobs);
    }

    updateJob(updatedJob: Job) {
        const currentJobs = this.jobsSignal();
        const updatedJobs = currentJobs.map(j => j.id === updatedJob.id ? updatedJob : j);
        this.jobsSignal.set(updatedJobs);
        this.storage.setItem(this.JOBS_KEY, updatedJobs);
    }

    getStats() {
        return computed(() => {
            const userJobs = this.getJobs()();
            const inProgress = userJobs.filter(j => j.status === 'In Progress').length;
            const completed = userJobs.filter(j => j.status === 'Completed');
            const totalEarnings = completed.reduce((sum, job) => sum + job.price, 0);

            return {
                totalAssigned: userJobs.length,
                inProgress,
                completedCount: completed.length,
                totalEarnings
            };
        });
    }

    getEarningsHistory() {
        return computed(() => {
            return this.getJobs()()
                .filter(j => j.status === 'Completed')
                .map(j => ({
                    jobId: j.id,
                    date: new Date(j.schedule),
                    customerName: j.customerName,
                    amount: j.price
                } as Earning));
        });
    }
}
