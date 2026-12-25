export const PUBLIC_JOB_FILTER =
    'job.active = true AND job.deletedAt IS NULL AND (job.dueDate IS NULL OR job.dueDate >= CURRENT_DATE)';
