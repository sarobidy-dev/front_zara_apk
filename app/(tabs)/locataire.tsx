"use client"

import { MaterialIcons } from "@expo/vector-icons"
import { useEffect, useState } from "react"
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Modal,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native"
import { createLocataire, deleteLocataire, getLocataires, updateLocataire } from "../../services/locataire"
import type { Locataire, LocataireCreate } from "../../types/locataire"

export default function TabTwoScreen() {
  const [locataires, setLocataires] = useState<Locataire[]>([])
  const [loading, setLoading] = useState(true)
  const [modalVisible, setModalVisible] = useState(false)
  const [currentLocataire, setCurrentLocataire] = useState<Locataire | null>(null)

  const [nom, setNom] = useState("")
  const [prenom, setPrenom] = useState("")
  const [numeroTelephone, setNumeroTelephone] = useState("")
  const [nombrePersonnes, setNombrePersonnes] = useState("")
  const [numeroPorte, setNumeroPorte] = useState("")
  const [totalKwh, setTotalKwh] = useState("")
  const [nombrePieces, setNombrePieces] = useState("")

  useEffect(() => {
    loadLocataires()
  }, [])

  const loadLocataires = async () => {
    try {
      setLoading(true)
      const data = await getLocataires()
      setLocataires(data)
    } catch (error) {
      Alert.alert("Erreur", "Impossible de charger les locataires")
      console.error("Erreur lors du chargement:", error)
    } finally {
      setLoading(false)
    }
  }

  const ajouterLocataire = async () => {
    if (!nom || !prenom || !numeroTelephone || !nombrePersonnes || !numeroPorte || !totalKwh || !nombrePieces) {
      Alert.alert("Erreur", "Veuillez remplir tous les champs.")
      return
    }

    try {
      const nouveauLocataire: LocataireCreate = {
        nom,
        prenom,
        numero_telephone: numeroTelephone,
        nombre_personnes: Number.parseInt(nombrePersonnes),
        numero_porte: numeroPorte,
        total_kwh: parseFloat(totalKwh),
        nombre_pieces: parseInt(nombrePieces),
      }

      const locataireCreated = await createLocataire(nouveauLocataire)
      setLocataires([...locataires, locataireCreated])
      setModalVisible(false)
      resetForm()
      Alert.alert("Succès", "Locataire ajouté avec succès")
    } catch (error) {
      Alert.alert("Erreur", "Impossible d'ajouter le locataire")
      console.error("Erreur lors de l'ajout:", error)
    }
  }

  const modifierLocataire = async () => {
    if (!currentLocataire || !nom || !prenom || !numeroTelephone || !nombrePersonnes || !numeroPorte || !totalKwh || !nombrePieces) {
      Alert.alert("Erreur", "Veuillez remplir tous les champs.")
      return
    }

    try {
      const updatedData: Partial<LocataireCreate> = {
        nom,
        prenom,
        numero_telephone: numeroTelephone,
        nombre_personnes: Number.parseInt(nombrePersonnes),
        numero_porte: numeroPorte,
        total_kwh: parseFloat(totalKwh),
        nombre_pieces: parseInt(nombrePieces),
      }

      const updatedLocataire = await updateLocataire(currentLocataire.id, updatedData)

      setLocataires(locataires.map((l) => (l.id === currentLocataire.id ? updatedLocataire : l)))

      setModalVisible(false)
      resetForm()
      Alert.alert("Succès", "Locataire modifié avec succès")
    } catch (error) {
      Alert.alert("Erreur", "Impossible de modifier le locataire")
      console.error("Erreur lors de la modification:", error)
    }
  }

  const supprimerLocataire = (id: number) => {
    Alert.alert("Supprimer", "Êtes-vous sûr de vouloir supprimer ce locataire ?", [
      { text: "Annuler", style: "cancel" },
      {
        text: "Supprimer",
        onPress: async () => {
          try {
            await deleteLocataire(id)
            setLocataires(locataires.filter((l) => l.id !== id))
            Alert.alert("Succès", "Locataire supprimé avec succès")
          } catch (error) {
            Alert.alert("Erreur", "Impossible de supprimer le locataire")
            console.error("Erreur lors de la suppression:", error)
          }
        },
      },
    ])
  }

  const resetForm = () => {
    setNom("")
    setPrenom("")
    setNumeroTelephone("")
    setNombrePersonnes("")
    setNumeroPorte("")
    setTotalKwh("")
    setNombrePieces("")
    setCurrentLocataire(null)
  }

  const handleEdit = (locataire: Locataire | null) => {
    if (locataire) {
      setCurrentLocataire(locataire)
      setNom(locataire.nom)
      setPrenom(locataire.prenom)
      setNumeroTelephone(locataire.numero_telephone)
      setNombrePersonnes(locataire.nombre_personnes.toString())
      setNumeroPorte(locataire.numero_porte)
      setTotalKwh(locataire.total_kwh.toString())
      setNombrePieces(locataire.nombre_pieces.toString())
    } else {
      resetForm()
    }
    setModalVisible(true)
  }

  const renderItem = ({ item }: { item: Locataire }) => (
    <View style={styles.personneItem}>
      <View style={styles.personneHeader}>
        <View style={styles.personneInfo}>
          <Text style={styles.personneNom}>
            {item.nom} {item.prenom}
          </Text>
          <View style={styles.detailsGrid}>
            <View style={styles.detailItem}>
              <Text style={styles.detailLabel}>Téléphone</Text>
              <Text style={styles.detailValue}>{item.numero_telephone}</Text>
            </View>
            <View style={styles.detailItem}>
              <Text style={styles.detailLabel}>Personnes</Text>
              <Text style={styles.detailValue}>{item.nombre_personnes}</Text>
            </View>
            <View style={styles.detailItem}>
              <Text style={styles.detailLabel}>Porte N°</Text>
              <Text style={styles.detailValue}>{item.numero_porte}</Text>
            </View>
            <View style={styles.detailItem}>
              <Text style={styles.detailLabel}>Total kWh</Text>
              <Text style={styles.detailValue}>{item.total_kwh}</Text>
            </View>
            <View style={styles.detailItem}>
              <Text style={styles.detailLabel}>Pièces</Text>
              <Text style={styles.detailValue}>{item.nombre_pieces}</Text>
            </View>
          </View>
        </View>
        <View style={styles.personneActions}>
          <TouchableOpacity style={[styles.actionButton, styles.editButton]} onPress={() => handleEdit(item)}>
            <MaterialIcons name="edit" size={20} color="#0284c7" />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionButton, styles.deleteButton]}
            onPress={() => supprimerLocataire(item.id)}
          >
            <MaterialIcons name="delete" size={20} color="#dc2626" />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  )

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#059669" />
          <Text style={styles.loadingText}>Chargement des locataires...</Text>
        </View>
      </SafeAreaView>
    )
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Gestion des Locataires</Text>
        <Text style={styles.headerSubtitle}>
          {locataires.length} locataire{locataires.length !== 1 ? "s" : ""} enregistré
          {locataires.length !== 1 ? "s" : ""}
        </Text>
        <TouchableOpacity style={styles.addButton} onPress={() => handleEdit(null)}>
          <MaterialIcons name="add" size={24} color="#ffffff" />
          <Text style={styles.addButtonText}>Nouveau Locataire</Text>
        </TouchableOpacity>
      </View>

      {locataires.length === 0 ? (
        <View style={styles.emptyState}>
          <MaterialIcons name="people-outline" size={80} color="#cbd5e1" />
          <Text style={styles.emptyStateText}>
            Aucun locataire enregistré.{"\n"}Ajoutez votre premier locataire pour commencer.
          </Text>
        </View>
      ) : (
        <FlatList
          data={locataires}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
        />
      )}

      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>{currentLocataire ? "Modifier un locataire" : "Ajouter un locataire"}</Text>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Nom *</Text>
              <TextInput
                style={styles.input}
                placeholder="Entrez le nom"
                value={nom}
                onChangeText={setNom}
                placeholderTextColor="#9ca3af"
              />
            </View>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Prénom *</Text>
              <TextInput
                style={styles.input}
                placeholder="Entrez le prénom"
                value={prenom}
                onChangeText={setPrenom}
                placeholderTextColor="#9ca3af"
              />
            </View>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Téléphone *</Text>
              <TextInput
                style={styles.input}
                placeholder="Ex: 0341234567"
                value={numeroTelephone}
                onChangeText={setNumeroTelephone}
                keyboardType="phone-pad"
                placeholderTextColor="#9ca3af"
              />
            </View>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Nombre de personnes *</Text>
              <TextInput
                style={styles.input}
                placeholder="Ex: 3"
                value={nombrePersonnes}
                onChangeText={setNombrePersonnes}
                keyboardType="numeric"
                placeholderTextColor="#9ca3af"
              />
            </View>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Numéro de porte *</Text>
              <TextInput
                style={styles.input}
                placeholder="Ex: 12"
                value={numeroPorte}
                onChangeText={setNumeroPorte}
                keyboardType="numeric"
                placeholderTextColor="#9ca3af"
              />
            </View>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Total kWh *</Text>
              <TextInput
                style={styles.input}
                placeholder="Ex: 1200.5"
                value={totalKwh}
                onChangeText={setTotalKwh}
                keyboardType="numeric"
                placeholderTextColor="#9ca3af"
              />
            </View>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Nombre de pièces *</Text>
              <TextInput
                style={styles.input}
                placeholder="Ex: 4"
                value={nombrePieces}
                onChangeText={setNombrePieces}
                keyboardType="numeric"
                placeholderTextColor="#9ca3af"
              />
            </View>
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles.cancelButtonText}>Annuler</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.confirmButton]}
                onPress={currentLocataire ? modifierLocataire : ajouterLocataire}
              >
                <Text style={styles.confirmButtonText}>{currentLocataire ? "Modifier" : "Ajouter"}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8fafc",
  },
  header: {
    paddingTop: 50,
    paddingHorizontal: 20,
    paddingBottom: 20,
    backgroundColor: "#ffffff",
    borderBottomWidth: 1,
    borderBottomColor: "#e2e8f0",
    elevation: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: "700",
    color: "#1e293b",
    marginBottom: 8,
  },
  headerSubtitle: {
    fontSize: 16,
    color: "#64748b",
    marginBottom: 16,
  },
  addButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#059669",
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 12,
    elevation: 3,
    shadowColor: "#059669",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    alignSelf: "flex-start",
  },
  addButtonText: {
    color: "#ffffff",
    marginLeft: 8,
    fontWeight: "600",
    fontSize: 16,
  },
  list: {
    padding: 20,
  },
  personneItem: {
    backgroundColor: "#ffffff",
    padding: 20,
    borderRadius: 16,
    marginBottom: 16,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    borderWidth: 1,
    borderColor: "#f1f5f9",
  },
  personneHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 12,
  },
  personneInfo: {
    flex: 1,
  },
  personneNom: {
    fontSize: 20,
    fontWeight: "700",
    color: "#1e293b",
    marginBottom: 4,
  },
  personneDetails: {
    fontSize: 15,
    color: "#64748b",
    lineHeight: 22,
  },
  personneActions: {
    flexDirection: "row",
    gap: 8,
  },
  actionButton: {
    padding: 10,
    borderRadius: 10,
    backgroundColor: "#f8fafc",
  },
  editButton: {
    backgroundColor: "#e0f2fe",
  },
  deleteButton: {
    backgroundColor: "#fef2f2",
  },
  detailsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginTop: 8,
  },
  detailItem: {
    backgroundColor: "#f8fafc",
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  detailLabel: {
    fontSize: 12,
    color: "#64748b",
    fontWeight: "500",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  detailValue: {
    fontSize: 14,
    color: "#1e2937",
    fontWeight: "600",
    marginTop: 2,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.6)",
    padding: 20,
  },
  modalContent: {
    width: "100%",
    maxWidth: 400,
    backgroundColor: "#ffffff",
    borderRadius: 20,
    padding: 24,
    elevation: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: "700",
    color: "#1e293b",
    textAlign: "center",
    marginBottom: 24,
  },
  inputGroup: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "#374151",
    marginBottom: 6,
  },
  input: {
    borderWidth: 2,
    borderColor: "#e5e7eb",
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: "#1f2937",
    backgroundColor: "#ffffff",
  },
  inputFocused: {
    borderColor: "#059669",
  },
  modalButtons: {
    flexDirection: "row",
    gap: 12,
    marginTop: 24,
  },
  modalButton: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: "center",
  },
  cancelButton: {
    backgroundColor: "#f3f4f6",
    borderWidth: 1,
    borderColor: "#d1d5db",
  },
  cancelButtonText: {
    color: "#6b7280",
    fontWeight: "600",
    fontSize: 16,
  },
  confirmButton: {
    backgroundColor: "#059669",
    elevation: 2,
    shadowColor: "#059669",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  confirmButtonText: {
    color: "#ffffff",
    fontWeight: "700",
    fontSize: 16,
  },
  emptyState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 40,
  },
  emptyStateText: {
    fontSize: 18,
    color: "#64748b",
    textAlign: "center",
    marginTop: 16,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: "#64748b",
  },
})
