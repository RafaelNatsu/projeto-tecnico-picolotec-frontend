import api from '@/service/api';

export const AuthService = {
    async login(credentials) {
        const response = await api.post(`/login/`, credentials);
        if (response.data.data.success == true) {
            // TODO: melhorar isso depois
            // usar desestruturação {data: body} // é tipo um apelido
            localStorage.setItem('token', response.data.data.token);
            localStorage.setItem('user', JSON.stringify(response.data.data.user));
            localStorage.setItem('role', response.data.data.role);
        }
        return response.data;
    },

    async logout() {
        this.removeStorage();
        window.location.href = '/auth/login';
    },

    async me() {
        const response = await api.get(`/me/`);
        if (response.status == 202) {
            localStorage.setItem('user', JSON.stringify(response.data.data.user));
            localStorage.setItem('role', response.data.data.role);
        } else {
            this.removeStorage();
            window.location.href = '/auth/login';
        }
    },

    getUser() {
        const user = JSON.parse(localStorage.getItem('user'));
        const role = localStorage.getItem('role');
        return {
            id: user.id,
            name: user.name,
            role: role
        };
    },

    removeStorage() {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        localStorage.removeItem('role');
    }
};
