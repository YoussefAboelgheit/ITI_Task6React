import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import {
  getProducts as getProductsApi,
  getProduct as getProductApi,
  createProduct as createProductApi,
  updateProduct as updateProductApi,
  deleteProduct as deleteProductApi,
} from '../api.js'

export const fetchProducts = createAsyncThunk('products/fetchProducts', async () => {
  const response = await getProductsApi()
  return response.data
})

export const fetchProductById = createAsyncThunk('products/fetchProductById', async (id) => {
  const response = await getProductApi(id)
  return response.data
})

export const addProduct = createAsyncThunk('products/addProduct', async (product) => {
  const response = await createProductApi(product)
  return response.data
})

export const editProduct = createAsyncThunk('products/editProduct', async ({ id, product }) => {
  const response = await updateProductApi(id, product)
  return response.data
})

export const removeProduct = createAsyncThunk('products/removeProduct', async (id) => {
  await deleteProductApi(id)
  return id
})

const initialState = {
  items: [],
  status: 'idle',
  error: null,
  productStatus: 'idle',
  productError: null,
}

const productsSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.pending, (state) => {
        state.status = 'loading'
        state.error = null
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.status = 'succeeded'
        state.items = action.payload
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.status = 'failed'
        state.error = action.error.message
      })
      .addCase(fetchProductById.pending, (state) => {
        state.productStatus = 'loading'
        state.productError = null
      })
      .addCase(fetchProductById.fulfilled, (state, action) => {
        state.productStatus = 'succeeded'
        const index = state.items.findIndex((product) => product.id === action.payload.id)
        if (index === -1) {
          state.items.push(action.payload)
        } else {
          state.items[index] = action.payload
        }
      })
      .addCase(fetchProductById.rejected, (state, action) => {
        state.productStatus = 'failed'
        state.productError = action.error.message
      })
      .addCase(addProduct.pending, (state) => {
        state.status = 'loading'
        state.error = null
      })
      .addCase(addProduct.fulfilled, (state, action) => {
        state.status = 'succeeded'
        state.items.push(action.payload)
      })
      .addCase(addProduct.rejected, (state, action) => {
        state.status = 'failed'
        state.error = action.error.message
      })
      .addCase(editProduct.pending, (state) => {
        state.status = 'loading'
        state.error = null
      })
      .addCase(editProduct.fulfilled, (state, action) => {
        state.status = 'succeeded'
        const index = state.items.findIndex((product) => product.id === action.payload.id)
        if (index === -1) {
          state.items.push(action.payload)
        } else {
          state.items[index] = action.payload
        }
      })
      .addCase(editProduct.rejected, (state, action) => {
        state.status = 'failed'
        state.error = action.error.message
      })
      .addCase(removeProduct.pending, (state) => {
        state.status = 'loading'
        state.error = null
      })
      .addCase(removeProduct.fulfilled, (state, action) => {
        state.status = 'succeeded'
        state.items = state.items.filter((product) => product.id !== action.payload)
      })
      .addCase(removeProduct.rejected, (state, action) => {
        state.status = 'failed'
        state.error = action.error.message
      })
  },
})

export const selectAllProducts = (state) => state.products.items
export const selectProductsStatus = (state) => state.products.status
export const selectProductsError = (state) => state.products.error
export const selectProductStatus = (state) => state.products.productStatus
export const selectProductById = (state, id) => state.products.items.find((product) => product.id === id)

export default productsSlice.reducer
