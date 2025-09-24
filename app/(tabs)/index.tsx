import { MaterialIcons } from "@expo/vector-icons"
import { Dimensions, SafeAreaView, ScrollView, StyleSheet, Text, View } from "react-native"
import { BarChart, LineChart } from "react-native-chart-kit"

const { width } = Dimensions.get("window")
const screenWidth = width

interface StatCardProps {
  title: string
  value: string
  change: string
  positive: boolean
  color: string
}

// Données des cartes de statistiques adaptées au bâtiment
const statCards: StatCardProps[] = [
  { title: "Nombre de Portes", value: "6", change: "+0", positive: true, color: "#4B7FFF" },
  { title: "Facture Totale (Ar)", value: "150 000", change: "+3.5%", positive: true, color: "#333" },
  { title: "Consommation Totale (kWh)", value: "550", change: "+8.2%", positive: true, color: "#4B7FFF" },
  { title: "Facture Payée", value: "Oui", change: "En attente", positive: false, color: "#333" },
]

// Données pour le graphique de répartition par porte
const barChartDataPortes = {
  labels: ["Porte 1", "Porte 2", "Porte 3", "Porte 4", "Porte 5", "Porte 6"],
  datasets: [{ data: [35000, 25000, 20000, 40000, 18000, 12000] }],
}

const StatCard = ({ title, value, change, positive, color }: StatCardProps) => (
  <View style={[styles.statCard, { backgroundColor: color }]}>
    <View style={styles.statCardHeader}>
      <Text style={[styles.statCardTitle, { color: color === "#333" ? "#fff" : "#fff" }]}>{title}</Text>
      <MaterialIcons
        name={positive ? "arrow-upward" : "arrow-downward"}
        size={24}
        color={positive ? "#66D2B6" : "#FF6347"}
        style={styles.statCardIcon}
      />
    </View>
    <Text style={[styles.statCardValue, { color: color === "#333" ? "#fff" : "#fff" }]}>{value}</Text>
    <Text style={[styles.statCardChange, { color: positive ? "#66D2B6" : "#FF6347" }]}>{change}</Text>
  </View>
)

export default function App() {
  return (
    <SafeAreaView style={styles.container}>
      <ScrollView>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Tableau de bord Factures</Text>
        </View>

        {/* Section des cartes de statistiques globales */}
        <View style={styles.cardGrid}>
          {statCards.map((card, index) => (
            <StatCard key={index} {...card} />
          ))}
        </View>

        {/* Section de la distribution des factures par porte */}
        <View style={styles.section}>
          <View style={styles.sectionTitleContainer}>
            <Text style={styles.sectionTitle}>Répartition des Factures par Porte</Text>
          </View>
          <BarChart
            data={barChartDataPortes}
            width={screenWidth - 40}
            height={220}
            yAxisSuffix="Ar"
            chartConfig={{
              backgroundColor: "#fff",
              backgroundGradientFrom: "#fff",
              backgroundGradientTo: "#fff",
              decimalPlaces: 0,
              color: (opacity = 1) => `rgba(75, 127, 255, ${opacity})`,
              labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
            }}
            style={styles.chart}
          />
        </View>

        {/* Section de la consommation détaillée par porte (LineChart) */}
        <View style={styles.section}>
          <View style={styles.sectionTitleContainer}>
            <Text style={styles.sectionTitle}>Consommation mensuelle (kWh)</Text>
          </View>
          <LineChart
            data={{
              labels: ["Jan", "Fév", "Mar", "Avr", "Mai", "Juin"],
              datasets: [
                { data: [50, 40, 60, 70, 55, 80], color: (opacity = 1) => `rgba(255, 99, 132, ${opacity})` }, // Porte 1
                { data: [30, 25, 45, 50, 40, 60], color: (opacity = 1) => `rgba(54, 162, 235, ${opacity})` }, // Porte 2
                { data: [20, 30, 25, 35, 30, 40], color: (opacity = 1) => `rgba(255, 206, 86, ${opacity})` }, // Porte 3
                { data: [60, 55, 70, 80, 65, 90], color: (opacity = 1) => `rgba(75, 192, 192, ${opacity})` }, // Porte 4
                { data: [35, 20, 30, 25, 40, 35], color: (opacity = 1) => `rgba(153, 102, 255, ${opacity})` }, // Porte 5
                { data: [15, 10, 20, 18, 25, 22], color: (opacity = 1) => `rgba(255, 159, 64, ${opacity})` }, // Porte 6
              ],
            }}
            width={screenWidth - 40}
            height={220}
            yAxisSuffix=" kWh"
            chartConfig={{
              backgroundColor: "#fff",
              backgroundGradientFrom: "#fff",
              backgroundGradientTo: "#fff",
              decimalPlaces: 0,
              color: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
              labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
              style: { borderRadius: 16 },
              propsForDots: { r: "4", strokeWidth: "1" },
            }}
            bezier
            style={styles.chart}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 15,
    position: "relative",
    borderBottomWidth: 1,
    borderBottomColor: "#ccc",
  },
  headerTitle: {
    paddingTop: 20,
    fontSize: 20,
    fontWeight: "bold",
  },
  cardGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    padding: 10,
  },
  statCard: {
    width: (screenWidth - 30) / 2,
    height: 120,
    borderRadius: 15,
    padding: 15,
    justifyContent: "space-between",
    marginBottom: 10,
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  statCardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  statCardTitle: {
    fontSize: 16,
    color: "#fff",
    fontWeight: "500",
  },
  statCardIcon: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "rgba(255,255,255,0.2)",
    textAlign: "center",
    lineHeight: 28,
  },
  statCardValue: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#fff",
  },
  statCardChange: {
    fontSize: 14,
  },
  section: {
    backgroundColor: "#fff",
    borderRadius: 15,
    marginHorizontal: 10,
    marginTop: 10,
    padding: 15,
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  subHeader: {
    flexDirection: "row",
    marginBottom: 20,
  },
  subHeaderTitle: {
    fontSize: 16,
    fontWeight: "bold",
    marginRight: 20,
  },
  subHeaderInactive: {
    color: "#888",
    fontWeight: "normal",
  },
  chart: {
    alignSelf: "center",
  },
  sectionTitleContainer: {
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
    paddingBottom: 10,
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
  },
})
