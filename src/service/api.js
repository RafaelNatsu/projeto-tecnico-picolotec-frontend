import axios from 'axios';

const api = axios.create({
    baseURL: 'http://127.0.0.1/api'
});

api.interceptors.request.use(
    function (config) {
        const token = localStorage.getItem('token');

        if (token != null) {
            config.headers.Authorization = 'Bearer ' + token;
        }

        config.headers['Content-Type'] = 'application/json';
        config.headers['Accept'] = 'application/json';

        return config;
    },
    function (error) {
        console.log('Erro no interceptor:', error);
        return Promise.reject(error);
    }
);

export default api;
