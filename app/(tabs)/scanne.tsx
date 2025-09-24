"use client"

import { factureService } from "@/services/facture"
import { InvoiceAnalysis } from "@/types/facture"
import { MaterialIcons } from "@expo/vector-icons"
import { CameraView, useCameraPermissions } from "expo-camera"
import * as ImagePicker from "expo-image-picker"
import * as Sharing from "expo-sharing"
import { useRef, useState } from "react"
import { ActivityIndicator, Alert, Image, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native"

export default function TabTwoScreen() {
  const [cameraPermission, requestCameraPermission] = useCameraPermissions()
  const [galleryPermission, requestGalleryPermission] = ImagePicker.useMediaLibraryPermissions()
  const [capturedImage, setCapturedImage] = useState<string | null>(null)
  const [isScanning, setIsScanning] = useState(false)
  const [scannedData, setScannedData] = useState<InvoiceAnalysis | null>(null)
  const [tenantCount, setTenantCount] = useState<string>("3")
  const [distributionMethod, setDistributionMethod] = useState<string>("equal")
  const [showScanner, setShowScanner] = useState(false)
  const cameraRef = useRef<CameraView>(null)

  const takePicture = async () => {
    if (cameraRef.current) {
      try {
        const photo = await cameraRef.current.takePictureAsync({
          quality: 0.8,
          base64: false,
        })
        if (photo) {
          setCapturedImage(photo.uri)
          setScannedData(null)
          setShowScanner(false)
        }
      } catch (error) {
        console.error("Erreur lors de la prise de photo:", error)
        Alert.alert("Erreur", "Impossible de prendre la photo.")
      }
    }
  }

  const pickImage = async () => {
    if (!galleryPermission?.granted) {
      const { status } = await requestGalleryPermission()
      if (status !== 'granted') {
        Alert.alert("Erreur", "Permission d'accès à la galerie requise.")
        return
      }
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaType.Images,
      allowsEditing: true,
      quality: 0.8,
    })

    if (!result.canceled) {
      setCapturedImage(result.assets[0].uri)
      setScannedData(null)
    }
  }

  const analyzeInvoice = async () => {
    if (!capturedImage) {
      Alert.alert("Erreur", "Veuillez prendre une photo ou choisir une image de la facture en premier.")
      return
    }

    const tenantCountNum = parseInt(tenantCount)
    if (isNaN(tenantCountNum) || tenantCountNum < 1) {
      Alert.alert("Erreur", "Veuillez entrer un nombre de locataires valide (minimum 1).")
      return
    }

    setIsScanning(true)
    try {
      const analysis = await factureService.analyzeInvoiceImage(
        capturedImage,
        tenantCountNum,
        distributionMethod
      )
      setScannedData(analysis)
      console.log('Analysis Result:', analysis)

      Alert.alert("Succès", "Analyse effectuée.")
    } catch (error) {
      console.error("Erreur d'analyse:", error)
      Alert.alert(
        "Erreur",
        `Impossible d'analyser la facture: ${
          error instanceof Error ? error.message : "Erreur inconnue"
        }`
      )
    } finally {
      setIsScanning(false)
    }
  }

  const shareImage = async () => {
    if (!capturedImage) {
      Alert.alert("Erreur", "Aucune image disponible à partager.")
      return
    }
    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(capturedImage, {
        mimeType: "image/jpeg",
        dialogTitle: "Partager l'image de la facture",
      })
    } else {
      Alert.alert("Succès", `Image disponible: ${capturedImage}`)
    }
  }

  if (!cameraPermission) {
    return (
      <View style={styles.container}>
        <Text style={styles.message}>Demande d'autorisation de la caméra...</Text>
      </View>
    )
  }

  if (!cameraPermission.granted) {
    return (
      <View style={styles.container}>
        <Text style={styles.message}>Nous avons besoin de votre permission pour utiliser la caméra</Text>
        <TouchableOpacity style={styles.button} onPress={requestCameraPermission}>
          <Text style={styles.buttonText}>Autoriser la caméra</Text>
        </TouchableOpacity>
      </View>
    )
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Scanner une facture JIRAMA</Text>

        {showScanner ? (
          <View style={styles.card}>
            <View style={styles.cameraContainer}>
              <CameraView style={styles.camera} ref={cameraRef} facing="back" />
              <View style={styles.cameraOverlay}>
                <Text style={styles.overlayText}>Positionnez la facture dans le cadre</Text>
                <TouchableOpacity style={styles.cameraButton} onPress={takePicture}>
                  <MaterialIcons name="camera" size={40} color="white" />
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.closeButton}
                  onPress={() => setShowScanner(false)}
                >
                  <MaterialIcons name="close" size={24} color="white" />
                </TouchableOpacity>
              </View>
            </View>
          </View>
        ) : (
          <>
            <View style={styles.buttonContainer}>
              <TouchableOpacity
                style={styles.button}
                onPress={() => setShowScanner(true)}
              >
                <MaterialIcons name="camera-alt" size={20} color="white" style={styles.buttonIcon} />
                <Text style={styles.buttonText}>Scanner une facture</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.button}
                onPress={pickImage}
              >
                <MaterialIcons name="photo-library" size={20} color="white" style={styles.buttonIcon} />
                <Text style={styles.buttonText}>Choisir une image</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.card}>
              <Text style={styles.cardTitle}>Paramètres d'analyse</Text>
              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>Nombre de locataires</Text>
                <TextInput
                  style={styles.input}
                  value={tenantCount}
                  onChangeText={(text) => {
                    setTenantCount(text)
                    console.log('Tenant Count Updated:', text)
                  }}
                  keyboardType="numeric"
                  placeholder="Ex: 3"
                  placeholderTextColor="#94a3b8"
                />
                
              </View>
            </View>

            {capturedImage && (
              <View style={styles.card}>
                <Text style={styles.cardTitle}>Image scannée</Text>
                <Image source={{ uri: capturedImage }} style={styles.imagePreview} />
                <View style={styles.buttonContainer}>
                  <TouchableOpacity
                    style={[styles.button, isScanning && styles.buttonDisabled]}
                    onPress={analyzeInvoice}
                    disabled={isScanning}
                  >
                    <Text style={styles.buttonText}>
                      {isScanning ? "Analyse en cours..." : "Analyser l'image"}
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.button}
                    onPress={shareImage}
                  >
                    <MaterialIcons name="share" size={20} color="white" style={styles.buttonIcon} />
                    <Text style={styles.buttonText}>Partager l'image</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.button}
                    onPress={() => {
                      setCapturedImage(null)
                      setScannedData(null)
                    }}
                  >
                    <Text style={styles.buttonText}>Réinitialiser</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}

            {isScanning && (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#3b82f6" />
                <Text style={styles.loadingText}>Analyse en cours...</Text>
              </View>
            )}

            {scannedData && (
              <View style={styles.card}>
                <Text style={styles.cardTitle}>Informations de la facture</Text>
                <View style={styles.scannedDataContainer}>
                  <Text style={styles.dataText}>
                    <Text style={styles.dataLabel}>Client:</Text> {scannedData.invoice_data.client_name}
                  </Text>
                  <Text style={styles.dataText}>
                    <Text style={styles.dataLabel}>N° Facture:</Text> {scannedData.invoice_data.invoice_number}
                  </Text>
                  <Text style={styles.dataText}>
                    <Text style={styles.dataLabel}>Montant:</Text> {scannedData.invoice_data.total_amount?.toLocaleString() ?? "N/A"} Ar
                  </Text>
                  <Text style={styles.dataText}>
                    <Text style={styles.dataLabel}>Consommation:</Text> {scannedData.invoice_data.consumption_kwh?.toLocaleString() ?? "N/A"} kWh
                  </Text>
                  <Text style={styles.dataText}>
                    <Text style={styles.dataLabel}>Période:</Text> {scannedData.invoice_data.billing_period}
                  </Text>
                  <Text style={styles.dataText}>
                    <Text style={styles.dataLabel}>Locataires:</Text> {scannedData.total_tenants}
                  </Text>
                  <Text style={styles.dataText}>
                    <Text style={styles.dataLabel}>Méthode:</Text> {scannedData.distribution_method === "equal" ? "Égale" : "Personnalisée"}
                  </Text>
                  {scannedData.tenant_shares.map((share, index) => (
                    <View key={share.tenant_id} style={styles.tenantShare}>
                      <Text style={styles.dataText}>
                        <Text style={styles.dataLabel}>Locataire {index + 1}:</Text> {share.tenant_name}
                      </Text>
                      <Text style={styles.dataText}>
                        <Text style={styles.dataLabel}>Montant dû:</Text> {share.amount_due.toLocaleString()} Ar ({share.share_percentage}%)
                      </Text>
                    </View>
                  ))}
                </View>
              </View>
            )}
          </>
        )}
      </View>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f1f5f9",
  },
  content: {
    padding: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    marginBottom: 24,
    textAlign: "center",
    color: "#1e293b",
  },
  message: {
    textAlign: "center",
    padding: 16,
    fontSize: 16,
    color: "#64748b",
  },
  card: {
    backgroundColor: "#ffffff",
    borderRadius: 12,
    marginBottom: 16,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#1e293b",
    marginBottom: 12,
  },
  cameraContainer: {
    borderRadius: 12,
    overflow: "hidden",
    position: "relative",
  },
  camera: {
    height: 400,
  },
  cameraOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
  },
  overlayText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "500",
    backgroundColor: "rgba(0, 0, 0, 0.6)",
    padding: 12,
    borderRadius: 8,
  },
  cameraButton: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "#3b82f6",
    justifyContent: "center",
    alignItems: "center",
    elevation: 5,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    marginBottom: 16,
  },
  closeButton: {
    position: "absolute",
    top: 16,
    right: 16,
    backgroundColor: "rgba(0, 0, 0, 0.6)",
    borderRadius: 20,
    padding: 8,
  },
  imagePreview: {
    width: "100%",
    height: 250,
    resizeMode: "contain",
    borderRadius: 8,
    marginBottom: 16,
  },
  buttonContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginBottom: 16,
  },
  button: {
    flex: 1,
    backgroundColor: "#3b82f6",
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignItems: "center",
    marginHorizontal: 8,
    flexDirection: "row",
    justifyContent: "center",
  },
  buttonDisabled: {
    backgroundColor: "#cbd5e1",
  },
  buttonText: {
    color: "#ffffff",
    fontWeight: "600",
    fontSize: 14,
  },
  buttonIcon: {
    marginRight: 8,
  },
  inputContainer: {
    marginBottom: 12,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: "500",
    color: "#475569",
    marginBottom: 8,
  },
  input: {
    backgroundColor: "#f8fafc",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    marginBottom: 12,
    color: "#1e293b",
  },
  loadingContainer: {
    alignItems: "center",
    padding: 16,
    backgroundColor: "#ffffff",
    borderRadius: 12,
    marginBottom: 16,
  },
  loadingText: {
    marginTop: 8,
    fontSize: 14,
    color: "#64748b",
  },
  scannedDataContainer: {
    paddingTop: 8,
  },
  dataText: {
    fontSize: 14,
    marginBottom: 8,
    color: "#475569",
  },
  dataLabel: {
    fontWeight: "600",
    color: "#1e293b",
  },
  tenantShare: {
    marginTop: 12,
    paddingLeft: 8,
    borderLeftWidth: 3,
    borderLeftColor: "#3b82f6",
  },
})