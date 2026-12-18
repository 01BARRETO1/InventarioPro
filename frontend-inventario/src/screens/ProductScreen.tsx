import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    Image,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { useProducts } from '../config/context/ProductoContext';

export default function ProductScreen({ navigation }: any) {
    const { products, deleteProduct, updateProduct } = useProducts();
    return (
        <View style={styles.container}>
            <Text style={styles.title}>Productos</Text>
            <Text style={styles.subtitle}>
                Consulta y administra tus productos
            </Text>

            <FlatList
                data={products}
                keyExtractor={(item) => item.id.toString()}
                contentContainerStyle={styles.listContent}
                ListEmptyComponent={
                    <Text style={styles.emptyText}>
                        No hay productos registrados.
                    </Text>
                }
                renderItem={({ item }) => (
                    <View style={styles.card}>
                        <Image
                            source={
                                item.fotoBase64
                                    ? { uri: `data:image/jpeg;base64,${item.fotoBase64}` }
                                    : require('../assets/img/sinImg.jpeg')
                            }
                            style={styles.imagePreview}
                        />

                        <View style={styles.info}>
                            <Text style={styles.productName}>
                                {item.nombre}
                            </Text>

                            <Text style={styles.category}>
                                {item.categoria}
                            </Text>

                            <Text style={styles.price}>
                                $ {item.precio}
                            </Text>
                        </View>

                        <View style={styles.actions}>
                            <TouchableOpacity
                                style={styles.updateButton}
                                onPress={() =>
                                    navigation.navigate('AddProduct', {
                                        id: item.id,
                                    })
                                }
                            >
                                <Ionicons
                                    name="create-outline"
                                    size={18}
                                    color="#FFFFFF"
                                />
                                <Text style={styles.updateText}>
                                    Actualizar
                                </Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={styles.deleteButton}
                                onPress={() => deleteProduct(item.id)}
                            >
                                <Ionicons
                                    name="trash-outline"
                                    size={22}
                                    color="#DC2626"
                                />
                            </TouchableOpacity>
                        </View>
                    </View>
                )}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F1F5F9',
        paddingHorizontal: 20,
        paddingTop: 24,
    },

    title: {
        fontSize: 30,
        fontWeight: 'bold',
        color: '#0F172A',
    },

    subtitle: {
        fontSize: 15,
        color: '#64748B',
        marginTop: 5,
        marginBottom: 24,
    },

    listContent: {
        paddingBottom: 24,
    },

    card: {
        backgroundColor: '#FFFFFF',
        borderRadius: 18,
        padding: 16,
        marginBottom: 16,
        elevation: 3,
        shadowColor: '#000000',
        shadowOpacity: 0.12,
        shadowRadius: 5,
        shadowOffset: { width: 0, height: 2 },
    },

    imagePreview: {
        width: '100%',
        height: 180,
        borderRadius: 14,
        resizeMode: 'cover',
        backgroundColor: '#E2E8F0',
    },

    info: {
        marginTop: 14,
    },

    productName: {
        fontSize: 22,
        fontWeight: 'bold',
        color: '#0F172A',
    },

    category: {
        fontSize: 14,
        color: '#475569',
        backgroundColor: '#E2E8F0',
        borderRadius: 8,
        paddingHorizontal: 10,
        paddingVertical: 5,
        alignSelf: 'flex-start',
        marginTop: 8,
    },

    price: {
        fontSize: 21,
        fontWeight: 'bold',
        color: '#2563EB',
        marginTop: 10,
    },

    actions: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 16,
        gap: 10,
    },

    updateButton: {
        flex: 1,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 8,
        backgroundColor: '#2563EB',
        borderRadius: 12,
        paddingVertical: 12,
    },

    updateText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: '600',
    },

    deleteButton: {
        backgroundColor: '#FEE2E2',
        borderRadius: 12,
        width: 46,
        height: 46,
        justifyContent: 'center',
        alignItems: 'center',
    },

    emptyText: {
        fontSize: 16,
        color: '#64748B',
        textAlign: 'center',
        marginTop: 40,
    },
});