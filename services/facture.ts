import * as FileSystem from 'expo-file-system';
import { InvoiceAnalysis } from '../types/facture';

const API_BASE_URL = 'http://192.168.1.101:8000/api/openai';

export const factureService = {
  async getAllAnalyses(): Promise<InvoiceAnalysis[]> {
    try {
      const response = await fetch(`${API_BASE_URL}/analyses`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('API Error:', response.status, errorText);
        throw new Error(`Erreur API: ${response.status} - ${errorText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Fetch Error:', error);
      throw new Error(
        `Erreur lors de la récupération des analyses: ${
          error instanceof Error ? error.message : 'Erreur réseau inconnue'
        }`
      );
    }
  },

  async getAnalysisById(analysisId: number): Promise<InvoiceAnalysis> {
    try {
      const response = await fetch(`${API_BASE_URL}/analyses/${analysisId}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('API Error:', response.status, errorText);
        throw new Error(`Erreur API: ${response.status} - ${errorText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Fetch Error:', error);
      throw new Error(
        `Erreur lors de la récupération de l'analyse ${analysisId}: ${
          error instanceof Error ? error.message : 'Erreur réseau inconnue'
        }`
      );
    }
  },

  async analyzeInvoiceImage(imageUri: string, tenantCount: number, distributionMethod: string): Promise<InvoiceAnalysis> {
    try {
      // Validate inputs
      if (!imageUri) {
        throw new Error("Aucune image fournie pour l'analyse.");
      }
      if (isNaN(tenantCount) || tenantCount < 1) {
        throw new Error('Nombre de locataires invalide. Veuillez entrer un nombre positif.');
      }

      // Verify the file exists
      const fileInfo = await FileSystem.getInfoAsync(imageUri);
      if (!fileInfo.exists || fileInfo.isDirectory) {
        throw new Error('L\'image est introuvable ou invalide.');
      }
      console.log('File Info:', fileInfo);

      // Create FormData for multipart/form-data request
      const formData = new FormData();
      formData.append('file', {
        uri: imageUri,
        name: 'invoice.jpg',
        type: 'image/jpeg',
      } as any);
      formData.append('tenant_count', tenantCount.toString());
      formData.append('distribution_method', distributionMethod);

      const response = await fetch(`${API_BASE_URL}/analyze-invoice`, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
        },
        body: formData,
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('API Error:', response.status, errorText);
        try {
          const errorJson = JSON.parse(errorText);
          if (errorJson.detail) {
            if (errorJson.detail.includes('Seuls les fichiers image sont acceptés')) {
              throw new Error('Erreur API: Le fichier envoyé doit être une image valide (JPEG/PNG).');
            }
            const missingFields = errorJson.detail.map((err: any) => err.loc[1]).join(', ');
            throw new Error(`Erreur API: Champs manquants - ${missingFields}`);
          }
          throw new Error(`Erreur API: ${response.status} - ${errorText}`);
        } catch (e) {
          throw new Error(`Erreur API: ${response.status} - ${errorText}`);
        }
      }

      const result = await response.json();
      return result;
    } catch (error) {
      console.error('Fetch Error:', error);
      throw new Error(
        `Erreur lors de l'analyse de l'image: ${
          error instanceof Error ? error.message : 'Erreur réseau inconnue'
        }`
      );
    }
  },
};