import api from "./api";

const aiService = {

    async chat(message, requirements = {}) {

        const response = await api.post(
            "/ai/conversation",
            {
                message,
                requirements
            },
            {
                timeout: 120000
            }
        );

        return response.data;
    }
};

export default aiService;
