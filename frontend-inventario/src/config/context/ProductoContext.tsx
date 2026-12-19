import React, { createContext, useState, useContext, useEffect, ReactNode } from "react";
import { Alert } from "react-native";
import { api } from "../../api";

export type Product = {
    id: number;
    nombre: string;
    marca: string;
    precio: number;
    categoria: string
    fotoBase64?: string | null;
    codigoBarras?: string;
    createdAt: string; 
};

type ProductContextType = {
    products: Product[]
    fetchProducts: () => Promise<void>;
    addProduct: (product: Omit<Product, 'id' | 'createdAt'>) => Promise<boolean>
    updateProduct: (id: number, product: Omit<Product, 'id' | 'createdAt'>) => Promise<boolean>
    deleteProduct: (id: number) => Promise<void>;
}

const ProductContext = createContext<ProductContextType | undefined>(undefined);

export function ProductProvider({ children }: { children: ReactNode }) {
    const [products, setProducts] = useState<Product[]>([])

    const fetchProducts = async () => {
        try {
            const response = await api.get('/products')
            setProducts(response.data)
        } catch (error) {
            Alert.alert("Error", "No se puede conectar con el servidor local");
        }
    }

    useEffect(() => {
        fetchProducts();
    }, [])

    const addProduct = async (newProduct: Omit<Product, 'id' | 'createdAt'>) => {

        try {
            const response = await api.post('/products', newProduct)
            setProducts([...products, response.data])
            return true;
        } catch (error) {
            Alert.alert("Error", "No se puede guardar el producto");
            return false;
        }
    }

    const updateProduct = async (id: number, updateProduct: Omit<Product, 'id' | 'createdAt'>) => {
        try {
            const response = await api.put(`/products/${id}`, updateProduct)
            setProducts(products.map(p => p.id === id ? response.data : p))
            return true;

        } catch (error) {
            Alert.alert("Error", "No se pudo actualizar")
            return false;
        }
    }

    const deleteProduct = async (id: number) => {
        try {
            await api.delete(`/products/${id}`)
            setProducts(products.filter(p => p.id !== id));
        } catch (error) {
            Alert.alert("Error", "No se pudo eliminar");
        }

    }

    return(
        <ProductContext.Provider
            value={{products, fetchProducts, addProduct, updateProduct, deleteProduct

            }}
        >
            {children}

        </ProductContext.Provider>
    )
}

export function useProducts(){
    const contex = useContext(ProductContext)
    if(!contex) throw new Error("Debe usarse dentro de un Product Provider")
        return contex;
}