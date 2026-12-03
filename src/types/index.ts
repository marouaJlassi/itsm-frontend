export type Role = 'ADMIN' | 'TECHNICIAN' | 'USER';
export type TicketStatus = 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED';
export type TicketPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export interface User { id: number; email: string; name: string; role: Role; }
export interface Category { id: number; name: string; }
export interface Ticket {
    id: number; title: string; description: string;
    status: TicketStatus; priority: TicketPriority;
    createdAt: string; updatedAt: string; resolvedAt?: string | null;
    author?: User; assignee?: User | null; category?: Category | null;
}
export interface Comment { id: number; content: string; createdAt: string; author?: User; }