"use client"

import { MaterialIcons } from "@expo/vector-icons"
import Slider from "@react-native-community/slider"
import type React from "react"
import { useState } from "react"
import {
    Alert,
    FlatList,
    Modal,
    ScrollView,
    Share,
    StyleSheet,
    Switch,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native"

interface SettingsState {
  scanQuality: string
  autoSave: boolean
  cloudSync: boolean
  notifications: {
    scanComplete: boolean
    lowStorage: boolean
    updates: boolean
    reminders: boolean
  }
  exportFormat: string
  autoExport: boolean
  theme: string
  language: string
  storageLocation: string
  compressionLevel: number
  autoDelete: boolean
  deleteAfterDays: number
  shareByDefault: boolean
  requirePassword: boolean
  biometricAuth: boolean
}

const Card: React.FC<{ children: React.ReactNode; style?: any }> = ({ children, style }) => (
  <View style={[styles.card, style]}>{children}</View>
)

const CardHeader: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <View style={styles.cardHeader}>{children}</View>
)

const CardTitle: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <View style={styles.cardTitle}>{children}</View>
)

const CardContent: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <View style={styles.cardContent}>{children}</View>
)

const Badge: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <View style={styles.badge}>
    <Text style={styles.badgeText}>{children}</Text>
  </View>
)

const Button: React.FC<{
  children: React.ReactNode
  onPress: () => void
  variant?: "default" | "outline"
  style?: any
}> = ({ children, onPress, variant = "default", style }) => (
  <TouchableOpacity
    style={[styles.button, variant === "outline" ? styles.buttonOutline : styles.buttonDefault, style]}
    onPress={onPress}
  >
    {children}
  </TouchableOpacity>
)

const Separator = () => <View style={styles.separator} />

interface SelectProps {
  value: string
  onValueChange: (value: string) => void
  options: { label: string; value: string; icon?: string }[]
  placeholder?: string
}

const Select: React.FC<SelectProps> = ({ value, onValueChange, options, placeholder }) => {
  const [modalVisible, setModalVisible] = useState(false)
  const selectedOption = options.find((option) => option.value === value)

  return (
    <>
      <TouchableOpacity style={styles.selectTrigger} onPress={() => setModalVisible(true)}>
        <Text style={styles.selectText}>{selectedOption?.label || placeholder || "Sélectionner"}</Text>
        <MaterialIcons name="arrow-drop-down" size={24} color="#666" />
      </TouchableOpacity>

      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Sélectionner une option</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <MaterialIcons name="close" size={24} color="#666" />
              </TouchableOpacity>
            </View>
            <FlatList
              data={options}
              keyExtractor={(item) => item.value}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[styles.modalOption, item.value === value && styles.modalOptionSelected]}
                  onPress={() => {
                    onValueChange(item.value)
                    setModalVisible(false)
                  }}
                >
                  {item.icon && (
                    <MaterialIcons name={item.icon as any} size={20} color="#666" style={styles.optionIcon} />
                  )}
                  <Text style={[styles.modalOptionText, item.value === value && styles.modalOptionTextSelected]}>
                    {item.label}
                  </Text>
                </TouchableOpacity>
              )}
            />
          </View>
        </View>
      </Modal>
    </>
  )
}

export default function TabTwoScreen() {
  const [settings, setSettings] = useState<SettingsState>({
    scanQuality: "high",
    autoSave: true,
    cloudSync: false,
    notifications: {
      scanComplete: true,
      lowStorage: true,
      updates: false,
      reminders: true,
    },
    exportFormat: "pdf",
    autoExport: false,
    theme: "light",
    language: "fr",
    storageLocation: "local",
    compressionLevel: 75,
    autoDelete: false,
    deleteAfterDays: 30,
    shareByDefault: false,
    requirePassword: false,
    biometricAuth: false,
  })

  const updateSetting = (key: keyof SettingsState, value: any) => {
    setSettings((prev) => ({ ...prev, [key]: value }))
  }

  const updateNotification = (key: keyof SettingsState["notifications"], value: boolean) => {
    setSettings((prev) => ({
      ...prev,
      notifications: { ...prev.notifications, [key]: value },
    }))
  }

  const resetSettings = () => {
    Alert.alert("Réinitialiser les paramètres", "Êtes-vous sûr de vouloir réinitialiser tous les paramètres ?", [
      { text: "Annuler", style: "cancel" },
      {
        text: "Réinitialiser",
        style: "destructive",
        onPress: () => {
          setSettings({
            scanQuality: "high",
            autoSave: true,
            cloudSync: false,
            notifications: {
              scanComplete: true,
              lowStorage: true,
              updates: false,
              reminders: true,
            },
            exportFormat: "pdf",
            autoExport: false,
            theme: "light",
            language: "fr",
            storageLocation: "local",
            compressionLevel: 75,
            autoDelete: false,
            deleteAfterDays: 30,
            shareByDefault: false,
            requirePassword: false,
            biometricAuth: false,
          })
        },
      },
    ])
  }

  const exportSettings = async () => {
    try {
      const settingsData = JSON.stringify(settings, null, 2)
      await Share.share({
        message: settingsData,
        title: "Paramètres JIRAMA Scanner",
      })
    } catch (error) {
      Alert.alert("Erreur", "Impossible d'exporter les paramètres")
    }
  }

  const saveSettings = () => {
    Alert.alert("Succès", "Paramètres sauvegardés avec succès !")
  }

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <MaterialIcons name="settings" size={32} color="#059669" />
          <Text style={styles.title}>Paramètres</Text>
        </View>
        <Badge>Version 1.0.0</Badge>
      </View>

      {/* Scan Quality Settings */}
      <Card>
        <CardHeader>
          <CardTitle>
            <MaterialIcons name="camera-alt" size={20} color="#059669" />
            <Text style={styles.sectionTitle}>Qualité de Numérisation</Text>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>Qualité par défaut</Text>
            <Select
              value={settings.scanQuality}
              onValueChange={(value) => updateSetting("scanQuality", value)}
              options={[
                { label: "Basse", value: "low" },
                { label: "Moyenne", value: "medium" },
                { label: "Haute", value: "high" },
                { label: "Ultra", value: "ultra" },
              ]}
            />
          </View>

          <View style={styles.settingColumn}>
            <Text style={styles.settingLabel}>Niveau de compression ({settings.compressionLevel}%)</Text>
            <Slider
              style={styles.slider}
              minimumValue={10}
              maximumValue={100}
              step={5}
              value={settings.compressionLevel}
              onValueChange={(value) => updateSetting("compressionLevel", value)}
              minimumTrackTintColor="#059669"
              maximumTrackTintColor="#e2e8f0"
              thumbStyle={styles.sliderThumb}
            />
          </View>

          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>Sauvegarde automatique</Text>
            <Switch
              value={settings.autoSave}
              onValueChange={(value) => updateSetting("autoSave", value)}
              trackColor={{ false: "#e2e8f0", true: "#059669" }}
              thumbColor={settings.autoSave ? "#ffffff" : "#f4f4f5"}
            />
          </View>
        </CardContent>
      </Card>

      {/* Data Management */}
      <Card>
        <CardHeader>
          <CardTitle>
            <MaterialIcons name="storage" size={20} color="#059669" />
            <Text style={styles.sectionTitle}>Gestion des Données</Text>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>Emplacement de stockage</Text>
            <Select
              value={settings.storageLocation}
              onValueChange={(value) => updateSetting("storageLocation", value)}
              options={[
                { label: "Local", value: "local", icon: "storage" },
                { label: "Cloud", value: "cloud", icon: "cloud" },
              ]}
            />
          </View>

          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>Synchronisation cloud</Text>
            <Switch
              value={settings.cloudSync}
              onValueChange={(value) => updateSetting("cloudSync", value)}
              trackColor={{ false: "#e2e8f0", true: "#059669" }}
              thumbColor={settings.cloudSync ? "#ffffff" : "#f4f4f5"}
            />
          </View>

          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>Suppression automatique</Text>
            <Switch
              value={settings.autoDelete}
              onValueChange={(value) => updateSetting("autoDelete", value)}
              trackColor={{ false: "#e2e8f0", true: "#059669" }}
              thumbColor={settings.autoDelete ? "#ffffff" : "#f4f4f5"}
            />
          </View>

          {settings.autoDelete && (
            <View style={[styles.settingRow, styles.indented]}>
              <Text style={styles.settingLabel}>Supprimer après (jours)</Text>
              <TextInput
                style={styles.numberInput}
                value={settings.deleteAfterDays.toString()}
                onChangeText={(text) => updateSetting("deleteAfterDays", Number.parseInt(text) || 30)}
                keyboardType="numeric"
                maxLength={3}
              />
            </View>
          )}
        </CardContent>
      </Card>

      {/* Notifications */}
      <Card>
        <CardHeader>
          <CardTitle>
            <MaterialIcons name="notifications" size={20} color="#059669" />
            <Text style={styles.sectionTitle}>Notifications</Text>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>Numérisation terminée</Text>
            <Switch
              value={settings.notifications.scanComplete}
              onValueChange={(value) => updateNotification("scanComplete", value)}
              trackColor={{ false: "#e2e8f0", true: "#059669" }}
              thumbColor={settings.notifications.scanComplete ? "#ffffff" : "#f4f4f5"}
            />
          </View>

          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>Stockage faible</Text>
            <Switch
              value={settings.notifications.lowStorage}
              onValueChange={(value) => updateNotification("lowStorage", value)}
              trackColor={{ false: "#e2e8f0", true: "#059669" }}
              thumbColor={settings.notifications.lowStorage ? "#ffffff" : "#f4f4f5"}
            />
          </View>

          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>Mises à jour</Text>
            <Switch
              value={settings.notifications.updates}
              onValueChange={(value) => updateNotification("updates", value)}
              trackColor={{ false: "#e2e8f0", true: "#059669" }}
              thumbColor={settings.notifications.updates ? "#ffffff" : "#f4f4f5"}
            />
          </View>

          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>Rappels de paiement</Text>
            <Switch
              value={settings.notifications.reminders}
              onValueChange={(value) => updateNotification("reminders", value)}
              trackColor={{ false: "#e2e8f0", true: "#059669" }}
              thumbColor={settings.notifications.reminders ? "#ffffff" : "#f4f4f5"}
            />
          </View>
        </CardContent>
      </Card>

      {/* Export & Sharing */}
      <Card>
        <CardHeader>
          <CardTitle>
            <MaterialIcons name="share" size={20} color="#059669" />
            <Text style={styles.sectionTitle}>Export et Partage</Text>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>Format d'export par défaut</Text>
            <Select
              value={settings.exportFormat}
              onValueChange={(value) => updateSetting("exportFormat", value)}
              options={[
                { label: "PDF", value: "pdf" },
                { label: "Excel", value: "excel" },
                { label: "CSV", value: "csv" },
                { label: "JSON", value: "json" },
              ]}
            />
          </View>

          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>Export automatique</Text>
            <Switch
              value={settings.autoExport}
              onValueChange={(value) => updateSetting("autoExport", value)}
              trackColor={{ false: "#e2e8f0", true: "#059669" }}
              thumbColor={settings.autoExport ? "#ffffff" : "#f4f4f5"}
            />
          </View>

          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>Partage par défaut</Text>
            <Switch
              value={settings.shareByDefault}
              onValueChange={(value) => updateSetting("shareByDefault", value)}
              trackColor={{ false: "#e2e8f0", true: "#059669" }}
              thumbColor={settings.shareByDefault ? "#ffffff" : "#f4f4f5"}
            />
          </View>
        </CardContent>
      </Card>

      {/* Security */}
      <Card>
        <CardHeader>
          <CardTitle>
            <MaterialIcons name="security" size={20} color="#059669" />
            <Text style={styles.sectionTitle}>Sécurité</Text>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>Mot de passe requis</Text>
            <Switch
              value={settings.requirePassword}
              onValueChange={(value) => updateSetting("requirePassword", value)}
              trackColor={{ false: "#e2e8f0", true: "#059669" }}
              thumbColor={settings.requirePassword ? "#ffffff" : "#f4f4f5"}
            />
          </View>

          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>Authentification biométrique</Text>
            <Switch
              value={settings.biometricAuth}
              onValueChange={(value) => updateSetting("biometricAuth", value)}
              trackColor={{ false: "#e2e8f0", true: "#059669" }}
              thumbColor={settings.biometricAuth ? "#ffffff" : "#f4f4f5"}
            />
          </View>
        </CardContent>
      </Card>

      {/* User Preferences */}
      <Card>
        <CardHeader>
          <CardTitle>
            <MaterialIcons name="person" size={20} color="#059669" />
            <Text style={styles.sectionTitle}>Préférences Utilisateur</Text>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>Thème</Text>
            <Select
              value={settings.theme}
              onValueChange={(value) => updateSetting("theme", value)}
              options={[
                { label: "Clair", value: "light" },
                { label: "Sombre", value: "dark" },
                { label: "Automatique", value: "auto" },
              ]}
            />
          </View>

          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>Langue</Text>
            <Select
              value={settings.language}
              onValueChange={(value) => updateSetting("language", value)}
              options={[
                { label: "Français", value: "fr" },
                { label: "English", value: "en" },
                { label: "Malagasy", value: "mg" },
              ]}
            />
          </View>
        </CardContent>
      </Card>

      {/* Action Buttons */}
      <View style={styles.actionButtons}>
        <Button onPress={exportSettings} variant="outline" style={styles.actionButton}>
          <View style={styles.buttonContent}>
            <MaterialIcons name="file-download" size={20} color="#059669" />
            <Text style={styles.buttonTextOutline}>Exporter les paramètres</Text>
          </View>
        </Button>

        <Button onPress={resetSettings} variant="outline" style={styles.actionButton}>
          <View style={styles.buttonContent}>
            <MaterialIcons name="refresh" size={20} color="#059669" />
            <Text style={styles.buttonTextOutline}>Réinitialiser les paramètres</Text>
          </View>
        </Button>

        <Separator />

        <Button onPress={saveSettings} style={styles.actionButton}>
          <View style={styles.buttonContent}>
            <MaterialIcons name="save" size={20} color="#ffffff" />
            <Text style={styles.buttonTextDefault}>Sauvegarder les modifications</Text>
          </View>
        </Button>
      </View>

      {/* Storage Info */}
      <Card style={styles.storageCard}>
        <CardContent>
          <View style={styles.storageInfo}>
            <Text style={styles.storageText}>Espace utilisé: 2.4 GB / 5.0 GB</Text>
            <View style={styles.progressBar}>
              <View style={[styles.progressFill, { width: "48%" }]} />
            </View>
          </View>
        </CardContent>
      </Card>

      <View style={styles.bottomSpacing} />
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8fafc",
    paddingHorizontal: 16,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 20,
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#0f172a",
  },
  card: {
    backgroundColor: "#ffffff",
    borderRadius: 12,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardHeader: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#e2e8f0",
  },
  cardTitle: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  cardContent: {
    padding: 16,
    gap: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#0f172a",
  },
  settingRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  settingColumn: {
    gap: 8,
  },
  settingLabel: {
    fontSize: 16,
    color: "#374151",
    flex: 1,
  },
  indented: {
    paddingLeft: 16,
  },
  badge: {
    backgroundColor: "#f1f5f9",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  badgeText: {
    fontSize: 12,
    color: "#64748b",
    fontWeight: "500",
  },
  selectTrigger: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    minWidth: 120,
  },
  selectText: {
    fontSize: 14,
    color: "#374151",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContent: {
    backgroundColor: "#ffffff",
    borderRadius: 12,
    width: "80%",
    maxHeight: "60%",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#e2e8f0",
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#0f172a",
  },
  modalOption: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#f1f5f9",
  },
  modalOptionSelected: {
    backgroundColor: "#f0fdf4",
  },
  modalOptionText: {
    fontSize: 16,
    color: "#374151",
  },
  modalOptionTextSelected: {
    color: "#059669",
    fontWeight: "500",
  },
  optionIcon: {
    marginRight: 12,
  },
  slider: {
    width: "100%",
    height: 40,
  },
  sliderThumb: {
    backgroundColor: "#059669",
    width: 20,
    height: 20,
  },
  numberInput: {
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    width: 80,
    textAlign: "center",
    fontSize: 14,
  },
  actionButtons: {
    gap: 12,
    marginVertical: 16,
  },
  actionButton: {
    width: "100%",
  },
  button: {
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  buttonDefault: {
    backgroundColor: "#059669",
  },
  buttonOutline: {
    backgroundColor: "transparent",
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  buttonContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  buttonTextDefault: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "500",
  },
  buttonTextOutline: {
    color: "#059669",
    fontSize: 16,
    fontWeight: "500",
  },
  separator: {
    height: 1,
    backgroundColor: "#e2e8f0",
    marginVertical: 8,
  },
  storageCard: {
    marginBottom: 8,
  },
  storageInfo: {
    alignItems: "center",
    gap: 8,
  },
  storageText: {
    fontSize: 14,
    color: "#64748b",
  },
  progressBar: {
    width: "100%",
    height: 8,
    backgroundColor: "#e2e8f0",
    borderRadius: 4,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    backgroundColor: "#059669",
    borderRadius: 4,
  },
  bottomSpacing: {
    height: 32,
  },
})
