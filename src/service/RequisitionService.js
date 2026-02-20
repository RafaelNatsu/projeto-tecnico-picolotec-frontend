import api from '@/service/api';

export const RequisitionService = {
    async getRequisitions(page = 1, perPage = 15) {
        const response = await api.get(`/requisitions/`, {
            params: { page, per_page: perPage }
        });
        return response.data;
    },

    async getPriorities() {
        const response = await api.get(`/meta/requisitions/priorities`);
        return response.data.data;
    },

    async getStatuses() {
        const response = await api.get(`/meta/requisitions/status`);
        return response.data.data;
    },

    async createRequisition(data) {
        return await api.post(`/requisitions`, data);
    },

    async updateRequisition(id, data) {
        return await api.patch(`/requisitions/${id}`, data);
    },

    async deleteRequisition(id) {
        return await api.delete(`/requisitions/${id}`);
    }
};
