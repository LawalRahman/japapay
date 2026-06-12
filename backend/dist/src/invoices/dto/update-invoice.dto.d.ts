import { InvoiceStatus } from '@prisma/client';
export declare class UpdateInvoiceDto {
    projectName?: string;
    description?: string;
    amount?: number;
    dueDate?: string;
    status?: InvoiceStatus;
}
