import { DrawerNavigationProp } from '@react-navigation/drawer';
import { ParamListBase } from '@react-navigation/native';
import React, { useState } from 'react';
import {
    Dimensions,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { BarChart } from 'react-native-chart-kit';

const screenWidth = Dimensions.get('window').width;

export default function AdminDashboardScreen({
  navigation,
}: {
  navigation: DrawerNavigationProp<ParamListBase>;
}) {
  const [stats] = useState([
    { nombre: 'Casos Activos', cantidad: 8 },
    { nombre: 'Entregas', cantidad: 15 },
    { nombre: 'Usuarios', cantidad: 24 },
  ]);

  const chartData = {
    labels: stats.map((s) => s.nombre),
    datasets: [
      {
        data: stats.map((s) => s.cantidad),
      },
    ],
  };

  return (
    <View style={styles.container}>
      {/* Botón menú */}
      <TouchableOpacity
        onPress={() => navigation.openDrawer()}
        style={styles.menuButton}
      >
        <Text style={styles.menuButtonText}>☰</Text>
      </TouchableOpacity>

      <Text style={styles.screenTitle}>Panel del Administrador</Text>

      <ScrollView contentContainerStyle={styles.scrollContainer}>
        {/* Tarjetas resumen */}
        <View style={styles.dashboardContainer}>
          {stats.map((item, index) => (
            <View
              key={index}
              style={[
                styles.dashboardCard,
                { backgroundColor: getCardColor(item.nombre) },
              ]}
            >
              <Text style={styles.dashboardNumber}>{item.cantidad}</Text>
              <Text style={styles.dashboardLabel}>{item.nombre}</Text>
            </View>
          ))}
        </View>

        {/* Gráfico de barras */}
        <View style={styles.analyticsBox}>
          <Text style={styles.sectionTitle}>Estadísticas Generales</Text>

          <BarChart
            data={chartData}
            width={screenWidth - 40}
            height={280}
            yAxisLabel=""
            fromZero
            chartConfig={{
              backgroundColor: '#ffffff',
              backgroundGradientFrom: '#eef2ff',
              backgroundGradientTo: '#c7d2fe',
              decimalPlaces: 0,
              color: (opacity = 1) => `rgba(52, 152, 219, ${opacity})`,
              labelColor: (opacity = 1) => `rgba(52, 73, 94, ${opacity})`,
              style: { borderRadius: 20 },
              propsForLabels: {
                fontSize: 12,
              },
            }}
            style={{
              borderRadius: 20,
              marginTop: 10,
            }}
            showValuesOnTopOfBars
          />
        </View>

        {/* Espacio para más secciones */}
        <View style={{ height: 30 }} />
      </ScrollView>
    </View>
  );
}

function getCardColor(tipo: string) {
  switch (tipo) {
    case 'Casos Activos':
      return '#FF6B6B';
    case 'Entregas':
      return '#1ABC9C';
    case 'Usuarios':
      return '#3498DB';
    default:
      return '#7F8C8D';
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
    paddingTop: 60,
  },
  menuButton: {
    position: 'absolute',
    top: 40,
    left: 20,
    zIndex: 10,
  },
  menuButtonText: {
    fontSize: 28,
    color: '#333',
  },
  screenTitle: {
    fontSize: 26,
    fontWeight: 'bold',
    textAlign: 'center',
    color: '#2C3E50',
    marginBottom: 20,
  },
  scrollContainer: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  dashboardContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-around',
    marginBottom: 25,
  },
  dashboardCard: {
    width: '45%',
    padding: 25,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
    elevation: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  dashboardNumber: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  dashboardLabel: {
    fontSize: 16,
    color: '#FFFFFF',
    marginTop: 8,
    fontWeight: '600',
    textAlign: 'center',
  },
  analyticsBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: 15,
    padding: 20,
    elevation: 5,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#34495E',
    textAlign: 'center',
    marginBottom: 10,
  },
});
