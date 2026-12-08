import api from './api'
import { supabase } from './supabaseClient'

export const propertyService = {

  async createProperty(propertyData) {
    const response = await api.post(
      '/properties',
      propertyData
    )
    return response.data
  },

  async getProperties(filters = {}) {
    const response = await api.get(
      '/properties',
      { params: filters }
    )
    return response.data
  },

  async getMyProperties() {
    const response = await api.get('/properties/my')
    return response.data
  },

  async getPropertyById(id) {
    const response = await api.get(`/properties/${id}`)
    return response.data
  },

  async updateProperty(id, propertyData) {
    const response = await api.patch(
      `/properties/${id}`,
      propertyData
    )
    return response.data
  },

  async closeProperty(id) {
    const response = await api.delete(`/properties/${id}`)
    return response.data
  },

  async uploadPropertyImage(propertyId, file, isPrimary = false) {

    const { data: { user }, error: authError } =
      await supabase.auth.getUser()

    if (authError || !user) {
      throw new Error('Please log in first')
    }

    const allowedTypes = [
      'image/jpeg',
      'image/png',
      'image/webp'
    ]

    if (!allowedTypes.includes(file.type)) {
      throw new Error('Only JPG, PNG and WebP images are allowed')
    }

    if (file.size > 10 * 1024 * 1024) {
      throw new Error('Image must be smaller than 10 MB')
    }

    const extension = {
      'image/jpeg': 'jpg',
      'image/png': 'png',
      'image/webp': 'webp'
    }[file.type]

    const path =
      `${user.id}/${propertyId}/${crypto.randomUUID()}.${extension}`

    const { error: uploadError } = await supabase.storage
      .from('property-images')
      .upload(path, file, {
        contentType: file.type,
        upsert: false
      })

    if (uploadError) throw uploadError

    const { data, error } = await supabase
      .from('property_images')
      .insert({
        property_id: propertyId,
        storage_path: path,
        is_primary: isPrimary
      })
      .select()
      .single()

    if (error) {
      await supabase.storage
        .from('property-images')
        .remove([path])

      throw error
    }

    return data
  },

  async getPropertyImages(propertyId) {

    const { data, error } = await supabase
      .from('property_images')
      .select('*')
      .eq('property_id', propertyId)
      .order('is_primary', { ascending: false })

    if (error) throw error

    return Promise.all(
      data.map(async (image) => {

        const { data: signed } = await supabase.storage
          .from('property-images')
          .createSignedUrl(image.storage_path, 3600)

        return {
          ...image,
          url: signed?.signedUrl || null
        }
      })
    )
  }
}

export default propertyService