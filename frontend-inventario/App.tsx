import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View } from 'react-native';

import { NavigationContainer } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";

import NewProductScreen from './src/screens/NewProductScreen';
import ProductScreen from './src/screens/ProductScreen';

import { ProductProvider } from './src/config/context/ProductoContext';

import { Ionicons } from '@expo/vector-icons';
import Entypo from '@expo/vector-icons/Entypo';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';



export type RootScreenParamList = {
  ListProducts: undefined
  AddProduct: { id?: number } | undefined;
}
const Tab = createBottomTabNavigator<RootScreenParamList>();

export default function App() {
  return (
    <ProductProvider>
      <NavigationContainer>
        <Tab.Navigator
          screenOptions={({ route }) => ({
            headerShown: true,

            tabBarIcon: ({ focused, color, size }) => {

              // Ícono para listar productos
              if (route.name === 'ListProducts') {
                return (
                  <Entypo
                    name="shop"
                    size={size}
                    color={color}
                  />
                );
              }

              // Ícono para agregar productos
              if (route.name === 'AddProduct') {
                return (
                  <MaterialIcons
                    name="add-business"
                    size={size}
                    color={color}
                  />
                );
              }

              return null;
            }
          })}
        >
          <Tab.Screen
            name='ListProducts'
            component={ProductScreen}
            options={{title:'Lista de Productos'}}
            
          />

          <Tab.Screen
            name='AddProduct'
            component={NewProductScreen}
            listeners={({ navigation }) => ({
              tabPress: () => {
                navigation.setParams({ id: undefined })
              }
            })}
            options={{title: 'Agregar Producto'}}
          />
        </Tab.Navigator>
      </NavigationContainer>
    </ProductProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
