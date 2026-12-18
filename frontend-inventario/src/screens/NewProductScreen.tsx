import React, { useState, useEffect } from 'react';
import {
    View, Text, StyleSheet, TextInput,
    TouchableOpacity, Image, Alert
} from 'react-native';
import * as ImagePicker from 'expo-image-picker'

import { useProducts } from '../config/context/ProductoContext';

import { ScrollView } from 'react-native';


export default function NewProductScreen({ navigation, route }: any) {
    const { addProduct, updateProduct, products } = useProducts();
    const idToEdit = route.params?.id
    const [fotoBase64, setFotoBase64] = useState<string | undefined>();
    const [nombre, setNombre] = useState('');
    const [categoria, setCategoria] = useState('');
    const [precio, setPrecio] = useState('');

    useEffect(() => {

        if (idToEdit !== undefined) {

            // Buscar el producto que queremos editar
            const productFound = products.find(p => p.id === idToEdit);

            if (productFound) {

                // Cargar los datos del producto
                setFotoBase64(productFound.fotoBase64 ?? undefined);
                setNombre(productFound.nombre);
                setCategoria(productFound.categoria);
                setPrecio(productFound.precio.toString());

            }

        } else {

            // Limpiar el formulario para agregar un producto nuevo
            setFotoBase64(undefined);
            setNombre('');
            setCategoria('');
            setPrecio('');

        }

    }, [idToEdit, products]);

    const takePicture = async () => {

        const { status } = await ImagePicker.requestCameraPermissionsAsync();
        if (status !== 'granted') return Alert.alert('Error', 'Permiso Denegado');
        const result = await ImagePicker.launchCameraAsync({
            base64: true,
            quality: 0.3,
        })
        if (!result.canceled && result.assets[0].base64) {
            setFotoBase64(result.assets[0].base64)
        }

    };
    const handleSave = async () => {

        if (!nombre || !precio) {
            Alert.alert('Error', "Faltan datos requeridos")
            return
        }

        const precioNumber = parseFloat(precio)
        if (isNaN(precioNumber)) {
            Alert.alert('Error', "El precio debe ser un número valido")
            return
        }


        if (idToEdit !== undefined) {
            const exito = await updateProduct(idToEdit, {
                nombre,
                precio: precioNumber,
                categoria,
                fotoBase64
            });

            if (exito) {
                navigation.navigate('ListProducts');
            }
        } else {

            const exito = await addProduct({
                fotoBase64, nombre, categoria,
                precio: precioNumber
            })

            if (exito) navigation.navigate('ListProducts');
        }

    };

    return (
        <ScrollView>
            <View style={styles.container}>
                <Text style={styles.title}>
                    {idToEdit !== undefined ? 'Editar producto' : 'Nuevo producto'}
                </Text>

                <Text style={styles.subtitle}>
                    Completa los datos del producto
                </Text>

                <Text style={styles.label}>Nombre</Text>
                <TextInput
                    style={styles.input}
                    value={nombre}
                    onChangeText={setNombre}
                    placeholder="Escriba el nombre"
                    placeholderTextColor="#94A3B8"
                />

                <Text style={styles.label}>Categoría</Text>
                <TextInput
                    style={styles.input}
                    value={categoria}
                    onChangeText={setCategoria}
                    placeholder="Escriba la categoría"
                    placeholderTextColor="#94A3B8"
                />

                <Text style={styles.label}>Precio</Text>
                <TextInput
                    style={styles.input}
                    value={precio}
                    onChangeText={setPrecio}
                    keyboardType="numeric"
                    placeholder="$ Escriba el precio"
                    placeholderTextColor="#94A3B8"
                />

                <TouchableOpacity
                    style={styles.cameraButton}
                    onPress={takePicture}
                >
                    <Text style={styles.cameraText}>Tomar foto</Text>
                </TouchableOpacity>

                {fotoBase64 && (
                    <Image
                        source={{ uri: `data:image/jpeg;base64,${fotoBase64}` }}
                        style={styles.imagePreview}
                    />
                )}

                <TouchableOpacity
                    style={styles.saveButton}
                    onPress={handleSave}
                >
                    <Text style={styles.saveText}>
                        {idToEdit !== undefined
                            ? 'Actualizar producto'
                            : 'Guardar producto'}
                    </Text>
                </TouchableOpacity>
            </View>
        </ScrollView>

    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F1F5F9',
        padding: 24,
    },

    title: {
        fontSize: 30,
        fontWeight: 'bold',
        color: '#0F172A',
        marginTop: 20,
    },

    subtitle: {
        fontSize: 15,
        color: '#64748B',
        marginTop: 5,
        marginBottom: 24,
    },

    label: {
        fontSize: 16,
        fontWeight: '600',
        color: '#334155',
        marginBottom: 8,
    },

    input: {
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: '#CBD5E1',
        borderRadius: 12,
        paddingHorizontal: 16,
        paddingVertical: 13,
        fontSize: 16,
        color: '#0F172A',
        marginBottom: 18,
    },

    cameraButton: {
        backgroundColor: '#E0E7FF',
        borderRadius: 12,
        paddingVertical: 15,
        alignItems: 'center',
        marginTop: 4,
    },

    cameraText: {
        color: '#3730A3',
        fontSize: 16,
        fontWeight: '600',
    },

    imagePreview: {
        width: 140,
        height: 140,
        borderRadius: 16,
        alignSelf: 'center',
        marginVertical: 16,
    },

    saveButton: {
        backgroundColor: '#25eb67',
        borderRadius: 12,
        paddingVertical: 16,
        alignItems: 'center',
        marginTop: 20,
        marginBottom: 30,
        elevation: 3,
        shadowColor: '#000000',
        shadowOpacity: 0.15,
        shadowRadius: 4,
        shadowOffset: { width: 0, height: 2 },
    },

    saveText: {
        color: '#FFFFFF',
        fontSize: 17,
        fontWeight: 'bold',
    },
});