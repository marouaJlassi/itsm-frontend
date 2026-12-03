import { api } from './client';
import { toList } from './list';
export const getTickets = () => api.get('/tickets').then(r => toList(r.data));
export const getTicket = (id: number) => api.get(`/tickets/${id}`).then(r => r.data);
export const createTicket = (d: any) => api.post('/tickets', d).then(r => r.data);
export const updateTicket = (id: number, d: any) => api.patch(`/tickets/${id}`, d).then(r => r.data);
export const deleteTicket = (id: number) => api.delete(`/tickets/${id}`);
export const getStats = () => api.get('/tickets/stats').then(r => r.data);
export const getComments = (id: number) => api.get(`/tickets/${id}/comments`).then(r => toList(r.data));
export const addComment = (id: number, content: string) =>
    api.post(`/tickets/${id}/comments`, { content }).then(r => r.data);