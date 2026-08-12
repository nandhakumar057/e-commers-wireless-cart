import { supabase, isSupabaseConfigured } from './supabaseClient';
import { INITIAL_PRODUCTS, INITIAL_CATEGORIES } from '../utils/mockData';

export const productService = {
  async getProducts({ category, search, minPrice, maxPrice, sortBy, rating }) {
    if (!isSupabaseConfigured) {
      let filtered = [...INITIAL_PRODUCTS];

      if (category && category !== 'all') {
        filtered = filtered.filter(
          (p) => p.category_id === category || p.category_name?.toLowerCase() === category.toLowerCase()
        );
      }

      if (search) {
        const query = search.toLowerCase();
        filtered = filtered.filter(
          (p) => p.name.toLowerCase().includes(query) || p.description.toLowerCase().includes(query)
        );
      }

      if (minPrice !== undefined) {
        filtered = filtered.filter((p) => (p.discount_price || p.price) >= Number(minPrice));
      }

      if (maxPrice !== undefined) {
        filtered = filtered.filter((p) => (p.discount_price || p.price) <= Number(maxPrice));
      }

      if (rating) {
        filtered = filtered.filter((p) => p.rating >= Number(rating));
      }

      if (sortBy === 'price-low') {
        filtered.sort((a, b) => (a.discount_price || a.price) - (b.discount_price || b.price));
      } else if (sortBy === 'price-high') {
        filtered.sort((a, b) => (b.discount_price || b.price) - (a.discount_price || a.price));
      } else if (sortBy === 'rating') {
        filtered.sort((a, b) => b.rating - a.rating);
      } else if (sortBy === 'newest') {
        filtered.reverse();
      }

      return { data: filtered, error: null };
    }

    let query = supabase.from('products').select('*, categories(name, slug), product_images(image_url)');

    if (category && category !== 'all') {
      query = query.eq('category_id', category);
    }

    if (search) {
      query = query.ilike('name', `%${search}%`);
    }

    if (minPrice) {
      query = query.gte('price', minPrice);
    }

    if (maxPrice) {
      query = query.lte('price', maxPrice);
    }

    if (rating) {
      query = query.gte('rating', rating);
    }

    if (sortBy === 'price-low') {
      query = query.order('price', { ascending: true });
    } else if (sortBy === 'price-high') {
      query = query.order('price', { ascending: false });
    } else if (sortBy === 'rating') {
      query = query.order('rating', { ascending: false });
    } else {
      query = query.order('created_at', { ascending: false });
    }

    const { data, error } = await query;
    return { data, error: error ? error.message : null };
  },

  async getProductById(id) {
    if (!isSupabaseConfigured) {
      const prod = INITIAL_PRODUCTS.find((p) => p.id === id);
      return { data: prod || null, error: prod ? null : 'Product not found' };
    }

    const { data, error } = await supabase
      .from('products')
      .select('*, categories(*), product_images(*), reviews(*)')
      .eq('id', id)
      .single();

    return { data, error: error ? error.message : null };
  },

  async getCategories() {
    if (!isSupabaseConfigured) {
      return { data: INITIAL_CATEGORIES, error: null };
    }

    const { data, error } = await supabase.from('categories').select('*').eq('is_active', true);
    return { data, error: error ? error.message : null };
  },

  async createProduct(productData) {
    if (!isSupabaseConfigured) {
      const newProd = {
        id: 'prod-' + Date.now(),
        ...productData,
        rating: 5.0,
        reviews_count: 0,
        images: productData.images || [productData.image_url],
      };
      INITIAL_PRODUCTS.unshift(newProd);
      return { data: newProd, error: null };
    }

    const { data, error } = await supabase.from('products').insert([productData]).select().single();
    return { data, error: error ? error.message : null };
  },

  async updateProduct(id, productData) {
    if (!isSupabaseConfigured) {
      const idx = INITIAL_PRODUCTS.findIndex((p) => p.id === id);
      if (idx !== -1) {
        INITIAL_PRODUCTS[idx] = { ...INITIAL_PRODUCTS[idx], ...productData };
        return { data: INITIAL_PRODUCTS[idx], error: null };
      }
      return { data: null, error: 'Product not found' };
    }

    const { data, error } = await supabase
      .from('products')
      .update(productData)
      .eq('id', id)
      .select()
      .single();

    return { data, error: error ? error.message : null };
  },

  async deleteProduct(id) {
    if (!isSupabaseConfigured) {
      const idx = INITIAL_PRODUCTS.findIndex((p) => p.id === id);
      if (idx !== -1) {
        INITIAL_PRODUCTS.splice(idx, 1);
      }
      return { error: null };
    }

    const { error } = await supabase.from('products').delete().eq('id', id);
    return { error: error ? error.message : null };
  }
};
