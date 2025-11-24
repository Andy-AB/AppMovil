import { createDrawerNavigator } from '@react-navigation/drawer';
import React from 'react';
import AppDrawer from './screens/AppDrawer';
import LoginScreen from './screens/LoginScreen';
import RegisterScreen from './screens/RegisterScreen';

const Drawer = createDrawerNavigator();

export default function App() {
  return (
    <Drawer.Navigator initialRouteName="Login" screenOptions={{ headerShown: false, swipeEnabled: false }}>
      <Drawer.Screen name="Login" component={LoginScreen} />
      <Drawer.Screen name="Registro" component={RegisterScreen} />
      <Drawer.Screen name="AppDrawer" component={AppDrawer} options={{ title: 'Menú Principal' }} />
    </Drawer.Navigator>
  );
}
