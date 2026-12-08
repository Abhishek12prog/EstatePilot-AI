import api from './api'

const enquiryService = {
  async createEnquiry(propertyId, message) {
    const response = await api.post('/enquiries', {
      property_id: propertyId,
      message
    })
    return response.data
  },

  async getBuyerEnquiries() {
    return (await api.get('/enquiries/buyer')).data
  },

  async getOwnerEnquiries() {
    return (await api.get('/enquiries/owner')).data
  },

  async getEnquiry(id) {
    return (await api.get(`/enquiries/${id}`)).data
  }
}

export default enquiryService
