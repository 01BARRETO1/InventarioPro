import React, { useState, useEffect } from 'react';
import {
    View, Text, StyleSheet, TextInput,
    TouchableOpacity, Image, Alert
} from 'react-native';
import * as ImagePicker from 'expo-image-picker'

import { useProducts } from '../config/context/ProductoContext';

import { ScrollView } from 'react-native';

import {
    CameraView,
    useCameraPermissions,
    BarcodeScanningResult
} from 'expo-camera';

import { useRef } from 'react';

import { api } from "../api";

import { File, Paths } from 'expo-file-system';


export default function NewProductScreen({ navigation, route }: any) {
    const { addProduct, updateProduct, products } = useProducts();
    const idToEdit = route.params?.id
    const [fotoBase64, setFotoBase64] = useState<string | undefined>();
    const [nombre, setNombre] = useState('');
    const [categoria, setCategoria] = useState('');
    const [precio, setPrecio] = useState('');
    // Guarda el código escaneado
    const [codigoBarras, setCodigoBarras] = useState('');

    // Controla si la cámara está abierta
    const [scannerVisible, setScannerVisible] = useState(false);

    // Gestiona los permisos de cámara
    const [permission, requestPermission] = useCameraPermissions();

    // Evita que un mismo código se procese varias veces
    const scannedRef = useRef(false);

    //buscar por codigo scanner
    const [marca, setMarca] = useState('');

    const [imagenUrl, setImagenUrl] = useState<string | undefined>();

    const [buscando, setBuscando] = useState(false);

    useEffect(() => {

        if (idToEdit !== undefined) {

            // Buscar el producto que queremos editar
            const productFound = products.find(p => p.id === idToEdit);

            if (productFound) {

                // Cargar los datos del producto
                setFotoBase64(productFound.fotoBase64 ?? undefined);
                setNombre(productFound.nombre);
                setMarca(productFound.marca ?? '');
                setCategoria(productFound.categoria);
                setPrecio(productFound.precio.toString());
                setCodigoBarras(productFound.codigoBarras ?? '');

            }

        } else {

            // Limpiar el formulario para agregar un producto nuevo
            setFotoBase64(undefined);
            setNombre('');
            setMarca('');
            setImagenUrl(undefined);
            setCategoria('');
            setPrecio('');
            setCodigoBarras('');

        }

    }, [idToEdit, products]);

    const buscarDatosProducto = async (codigo: string) => {

        try {

            setBuscando(true);

            // Consultar nuestro propio backend
            const response = await api.get(`/products/lookup/${codigo}`);

            const producto = response.data;

            // Rellenar los campos encontrados
            if (producto.nombre) {
                setNombre(producto.nombre);
            }

            if (producto.marca) {
                setMarca(producto.marca);
            }

            if (producto.categoria) {
                setCategoria(producto.categoria);
            }

            if (producto.imagenUrl) {

                // Mostrar inicialmente la imagen encontrada
                setImagenUrl(producto.imagenUrl);

                try {

                    // Descargar y convertir a Base64
                    const imagenBase64 = await convertirImagenBase64(
                        producto.imagenUrl
                    );

                    // Guardar la imagen convertida en el estado
                    setFotoBase64(imagenBase64);

                } catch (error) {

                    console.log("Error convirtiendo imagen:", error);

                    Alert.alert(
                        "Aviso",
                        "No se pudo preparar la fotografía. Puedes tomar una foto manualmente."
                    );
                }
            }

            if (!producto.nombre && !producto.marca &&
                !producto.categoria && !producto.imagenUrl) {

                Alert.alert(
                    "Producto no encontrado",
                    "Completa los datos manualmente."
                );

            } else {

                Alert.alert(
                    "¡Producto encontrado!",
                    "Revisa los datos y completa los campos faltantes."
                );
            }

        } catch (error) {

            Alert.alert(
                "Error",
                "No se pudo consultar la información del producto."
            );

        } finally {

            setBuscando(false);

        }
    };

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

    const abrirScanner = async () => {

        // Solicitar permiso si todavía no lo tenemos
        if (!permission?.granted) {

            const resultado = await requestPermission();

            if (!resultado.granted) {
                Alert.alert("Error", "Permiso de cámara denegado");
                return;
            }
        }

        // Preparar una nueva lectura
        scannedRef.current = false;

        // Mostrar la cámara
        setScannerVisible(true);
    };

    const leerCodigo = ({ data }: BarcodeScanningResult) => {

        if (scannedRef.current) return;

        scannedRef.current = true;

        // Guardar el código obtenido
        setCodigoBarras(data);

        // Cerrar la cámara
        setScannerVisible(false);

        // Limpiar los datos de búsquedas anteriores
        setNombre('');
        setMarca('');
        setCategoria('');
        setPrecio('');
        setImagenUrl(undefined);
        setFotoBase64(undefined);

        // Buscar automáticamente el producto
        buscarDatosProducto(data);
    };

    const convertirImagenBase64 = async (url: string) => {

        // Descargar la imagen desde Internet
        const archivo = await File.downloadFileAsync(
            url,
            new File(Paths.cache, `producto_${Date.now()}.jpg`)
        );

        try {

            // Comprobar que se haya descargado correctamente
            if (!archivo.exists || archivo.size === 0) {
                throw new Error("No se pudo descargar la imagen");
            }

            // Evitar imágenes demasiado grandes
            if (archivo.size > 5 * 1024 * 1024) {
                throw new Error("La imagen es demasiado grande");
            }

            // Convertir la imagen a Base64
            const base64 = await archivo.base64();

            return base64;

        } finally {

            // Eliminar la copia temporal
            if (archivo.exists) {
                archivo.delete();
            }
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
                nombre, marca,
                precio: precioNumber,
                categoria,
                fotoBase64, codigoBarras
            });

            if (exito) {
                navigation.navigate('ListProducts');
            }
        } else {

            const exito = await addProduct({
                fotoBase64, nombre, categoria, marca,
                precio: precioNumber, codigoBarras
            })

            if (exito) navigation.navigate('ListProducts');
        }

    };

    if (scannerVisible) {

        return (
            <View style={{ flex: 1 }}>

                <CameraView
                    style={{ flex: 1 }}
                    facing="back"
                    onBarcodeScanned={leerCodigo}
                    barcodeScannerSettings={{
                        barcodeTypes: [
                            'qr',
                            'ean13',
                            'ean8',
                            'code128',
                            'code39',
                            'upc_a'
                        ]
                    }}
                />

                <TouchableOpacity
                    onPress={() => setScannerVisible(false)}
                    style={{
                        padding: 20,
                        backgroundColor: '#333',
                        alignItems: 'center'
                    }}
                >
                    <Text style={{ color: 'white', fontSize: 18 }}>
                        Cancelar escaneo
                    </Text>
                </TouchableOpacity>

            </View>
        );
    }

    return (
        <ScrollView>
            <View style={styles.container}>
                <Text style={styles.title}>
                    {idToEdit !== undefined ? 'Editar producto' : 'Nuevo producto'}
                </Text>

                <Text style={styles.subtitle}>
                    Completa los datos del producto
                </Text>

                <Text style={styles.label}>Nombre:</Text>
                <TextInput
                    style={styles.input}
                    value={nombre}
                    onChangeText={setNombre}
                    placeholder="Escriba el nombre"
                    placeholderTextColor="#94A3B8"
                />

                <Text style={styles.label}>Marca:</Text>

                <TextInput
                    value={marca}
                    onChangeText={setMarca}
                    placeholder="Marca del producto"
                    style={styles.input}
                />

                {buscando && (
                    <Text style={styles.subtitle}>Buscando información del producto...</Text>
                )}

                {imagenUrl && (
                    <View>

                        <Text style={styles.label}>
                            Imagen encontrada:
                        </Text>

                        <Image
                            source={{ uri: imagenUrl }}
                            style={styles.imagePreview}
                        />

                    </View>
                )}

                <Text style={styles.label}>Categoría:</Text>
                <TextInput
                    style={styles.input}
                    value={categoria}
                    onChangeText={setCategoria}
                    placeholder="Escriba la categoría"
                    placeholderTextColor="#94A3B8"
                />

                <Text style={styles.label}>Precio:</Text>
                <TextInput
                    style={styles.input}
                    value={precio}
                    onChangeText={setPrecio}
                    keyboardType="decimal-pad"
                    placeholder="$ Escriba el precio"
                    placeholderTextColor="#94A3B8"
                />

                <Text style={styles.label}>
                    Código de barras:
                </Text>

                <TextInput
                    value={codigoBarras}
                    onChangeText={setCodigoBarras}
                    placeholder="Escanea o escribe el código"
                    style={styles.input}
                />

                <TouchableOpacity style={styles.cameraButton} onPress={abrirScanner}>
                    <Text style={styles.cameraText}>
                        Escanear código QR o barras
                    </Text>
                </TouchableOpacity>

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