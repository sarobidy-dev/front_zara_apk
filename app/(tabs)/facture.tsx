import { MaterialIcons } from "@expo/vector-icons";
import type React from "react";
import { useEffect, useState } from "react";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { factureService } from "../../services/facture";
import { InvoiceAnalysis } from "../../types/facture";

// Define variant type for Badge component
type BadgeVariant = "default" | "destructive" | "secondary";

const Card = ({ children, style }: { children: React.ReactNode; style?: any }) => (
  <View style={[styles.card, style]}>{children}</View>
);

const CardHeader = ({ children }: { children: React.ReactNode }) => <View style={styles.cardHeader}>{children}</View>;

const CardTitle = ({ children }: { children: React.ReactNode }) => <Text style={styles.cardTitle}>{children}</Text>;

const CardContent = ({ children }: { children: React.ReactNode }) => <View style={styles.cardContent}>{children}</View>;

const Badge = ({
  children,
  variant = "default" as BadgeVariant,
}: { children: React.ReactNode; variant?: BadgeVariant }) => (
  <View style={[styles.badge, styles[`badge${variant.charAt(0).toUpperCase() + variant.slice(1)}`]]}>
    {children}
  </View>
);

const Button = ({
  children,
  onPress,
  variant = "default",
  style,
}: {
  children: React.ReactNode;
  onPress?: () => void;
  variant?: "default" | "outline";
  style?: any;
}) => (
  <TouchableOpacity
    style={[styles.button, variant === "outline" ? styles.buttonOutline : styles.buttonDefault, style]}
    onPress={onPress}
  >
    {children}
  </TouchableOpacity>
);

const Separator = () => <View style={styles.separator} />;

export default function TabTwoScreen() {
  const [factureData, setFactureData] = useState<InvoiceAnalysis | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Charger la dernière analyse au montage du composant
  useEffect(() => {
    const fetchFactureData = async () => {
      try {
        setLoading(true);
        const analyses = await factureService.getAllAnalyses();
        if (analyses.length > 0) {
          setFactureData(analyses[analyses.length - 1]);
        } else {
          setError("Aucune analyse trouvée");
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "Erreur lors du chargement des données");
      } finally {
        setLoading(false);
      }
    };

    fetchFactureData();
  }, []);

  if (loading) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Chargement...</Text>
      </View>
    );
  }

  if (error || !factureData) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Erreur</Text>
        <Text style={styles.subtitle}>{error || "Aucune donnée disponible"}</Text>
      </View>
    );
  }

  const getStatutBadge = (statut: string) => {
    switch (statut) {
      case "payee":
        return (
          <Badge variant="default">
            <View style={styles.badgeContent}>
              <MaterialIcons name="check-circle" size={12} color="#059669" />
              <Text style={styles.badgeText}>Payée</Text>
            </View>
          </Badge>
        );
      case "en_retard":
        return (
          <Badge variant="destructive">
            <View style={styles.badgeContent}>
              <MaterialIcons name="warning" size={12} color="#dc2626" />
              <Text style={[styles.badgeText, { color: "#dc2626" }]}>En retard</Text>
            </View>
          </Badge>
        );
      default:
        return (
          <Badge variant="secondary">
            <View style={styles.badgeContent}>
              <MaterialIcons name="schedule" size={12} color="#6b7280" />
              <Text style={[styles.badgeText, { color: "#6b7280" }]}>Impayée</Text>
            </View>
          </Badge>
        );
    }
  };

  const isOverdue = new Date(factureData.invoice_data.due_date) < new Date();
  const statut = isOverdue ? "en_retard" : "impayee";

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <Text style={styles.title}>Détails de la Facture</Text>
            <Text style={styles.subtitle}>Facture N° {factureData.invoice_data.invoice_number}</Text>
          </View>
        </View>

        {/* Status Alert */}
        {isOverdue && (
          <Card style={styles.alertCard}>
            <CardContent>
              <View style={styles.alertContent}>
                <MaterialIcons name="warning" size={20} color="#dc2626" />
                <View style={styles.alertText}>
                  <Text style={styles.alertTitle}>Facture en retard</Text>
                  <Text style={styles.alertSubtitle}>
                    Cette facture devait être payée avant le{" "}
                    {new Date(factureData.invoice_data.due_date).toLocaleDateString()}
                  </Text>
                </View>
              </View>
            </CardContent>
          </Card>
        )}

        {/* Client Information */}
        <Card>
          <CardHeader>
            <View style={styles.cardTitleRow}>
              <MaterialIcons name="person" size={20} color="#059669" />
              <CardTitle>Informations Client</CardTitle>
            </View>
          </CardHeader>
          <CardContent>
            <View style={styles.clientGrid}>
              <View style={styles.clientField}>
                <Text style={styles.fieldLabel}>Nom du Client</Text>
                <Text style={styles.fieldValue}>{factureData.invoice_data.client_name}</Text>
              </View>
              <View style={styles.clientField}>
                <Text style={styles.fieldLabel}>N° Facture</Text>
                <Text style={[styles.fieldValue, styles.monoText]}>{factureData.invoice_data.invoice_number}</Text>
              </View>
            </View>
          </CardContent>
        </Card>

        {/* Consumption Details */}
        <Card>
          <CardHeader>
            <View style={styles.cardTitleRow}>
              <MaterialIcons name="flash-on" size={20} color="#10b981" />
              <CardTitle>Détails de Consommation</CardTitle>
            </View>
          </CardHeader>
          <CardContent>
            <View style={styles.consumptionGrid}>
              <View style={styles.consumptionItem}>
                <Text style={styles.consumptionLabel}>Index Précédent</Text>
                <Text style={styles.consumptionValue}>
                  {factureData.invoice_data.previous_reading?.toLocaleString() ?? "N/A"}
                </Text>
                <Text style={styles.consumptionUnit}>kWh</Text>
              </View>
              <View style={styles.consumptionItem}>
                <Text style={styles.consumptionLabel}>Index Actuel</Text>
                <Text style={styles.consumptionValue}>
                  {factureData.invoice_data.current_reading?.toLocaleString() ?? "N/A"}
                </Text>
                <Text style={styles.consumptionUnit}>kWh</Text>
              </View>
              <View style={styles.consumptionItem}>
                <Text style={styles.consumptionLabel}>Consommation</Text>
                <Text style={[styles.consumptionValue, { color: "#10b981" }]}>
                  {factureData.invoice_data.consumption_kwh?.toLocaleString() ?? "N/A"}
                </Text>
                <Text style={styles.consumptionUnit}>kWh</Text>
              </View>
            </View>
            <Separator />
            <View style={styles.periodSection}>
              <Text style={styles.fieldLabel}>Période de Facturation</Text>
              <Text style={styles.fieldValue}>{factureData.invoice_data.billing_period}</Text>
            </View>
          </CardContent>
        </Card>

        {/* Tenant Shares */}
        <Card>
          <CardHeader>
            <View style={styles.cardTitleRow}>
              <MaterialIcons name="group" size={20} color="#059669" />
              <CardTitle>Répartition des Locataires</CardTitle>
            </View>
          </CardHeader>
          <CardContent>
            <View style={styles.tenantShares}>
              {factureData.tenant_shares.map((share, index) => (
                <View key={share.tenant_id} style={styles.tenantShareRow}>
                  <View style={styles.tenantShareInfo}>
                    <Text style={styles.tenantShareLabel}>{share.tenant_name}</Text>
                    <Text style={styles.tenantShareValue}>
                      {share.amount_due.toLocaleString()} Ar ({share.share_percentage}%)
                    </Text>
                    {share.consumption_share !== null && (
                      <Text style={styles.tenantShareSubValue}>
                        Consommation: {share.consumption_share.toLocaleString()} kWh
                      </Text>
                    )}
                  </View>
                  <Text style={styles.tenantShareIndex}>Locataire {index + 1}</Text>
                </View>
              ))}
            </View>
            <Separator />
            <View style={styles.tenantSummary}>
              <Text style={styles.tenantSummaryLabel}>Méthode de répartition</Text>
              <Text style={styles.tenantSummaryValue}>
                {factureData.distribution_method === "equal" ? "Égale" : "Personnalisée"}
              </Text>
              <Text style={styles.tenantSummaryLabel}>Nombre de locataires</Text>
              <Text style={styles.tenantSummaryValue}>{factureData.total_tenants}</Text>
            </View>
          </CardContent>
        </Card>

        {/* Payment Details */}
        <Card>
          <CardHeader>
            <View style={styles.cardTitleRow}>
              <MaterialIcons name="credit-card" size={20} color="#059669" />
              <CardTitle>Détail des Montants</CardTitle>
            </View>
          </CardHeader>
          <CardContent>
            <View style={styles.paymentDetails}>
              <View style={styles.paymentRow}>
                <Text style={styles.paymentLabel}>Consommation</Text>
                <Text style={styles.paymentValue}>
                  {factureData.invoice_data.consumption_kwh !== null && factureData.invoice_data.unit_price !== null
                    ? `${(factureData.invoice_data.consumption_kwh * factureData.invoice_data.unit_price).toLocaleString()} Ar`
                    : "N/A"}
                </Text>
              </View>
              <View style={styles.paymentRow}>
                <Text style={styles.paymentLabel}>Abonnement</Text>
                <Text style={styles.paymentValue}>
                  {factureData.invoice_data.subscription_fee?.toLocaleString() ?? "N/A"} Ar
                </Text>
              </View>
              <View style={styles.paymentRow}>
                <Text style={styles.paymentLabel}>Taxes</Text>
                <Text style={styles.paymentValue}>
                  {factureData.invoice_data.taxes?.toLocaleString() ?? "N/A"} Ar
                </Text>
              </View>
              <Separator />
              <View style={styles.totalRow}>
                <Text style={styles.totalLabel}>Montant Total à Payer</Text>
                <Text style={styles.totalValue}>
                  {factureData.invoice_data.total_amount?.toLocaleString() ?? "N/A"} Ar
                </Text>
              </View>
            </View>
          </CardContent>
        </Card>

        {/* Status Card */}
        <Card>
          <CardHeader>
            <CardTitle>Statut de Paiement</CardTitle>
          </CardHeader>
          <CardContent>
            <View style={styles.statusSection}>
              <View style={styles.statusBadge}>{getStatutBadge(statut)}</View>
              <View style={styles.statusDetails}>
                <View style={styles.statusRow}>
                  <Text style={styles.statusLabel}>Date limite</Text>
                  <Text style={styles.statusValue}>{new Date(factureData.invoice_data.due_date).toLocaleDateString()}</Text>
                </View>
                <View style={styles.statusRow}>
                  <Text style={styles.statusLabel}>Montant dû</Text>
                  <Text style={styles.statusAmount}>
                    {factureData.invoice_data.total_amount?.toLocaleString() ?? "N/A"} Ar
                  </Text>
                </View>
              </View>
              {statut !== "payee" && (
                <Button style={styles.payButton}>
                  <Text style={styles.buttonText}>Payer Maintenant</Text>
                </Button>
              )}
            </View>
          </CardContent>
        </Card>

        {/* Invoice Info */}
        <Card>
          <CardHeader>
            <View style={styles.cardTitleRow}>
              <MaterialIcons name="event" size={16} color="#059669" />
              <CardTitle>Informations Facture</CardTitle>
            </View>
          </CardHeader>
          <CardContent>
            <View style={styles.invoiceInfo}>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Date d'analyse</Text>
                <Text style={styles.infoValue}>{new Date(factureData.analysis_date).toLocaleDateString()}</Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>N° Facture</Text>
                <Text style={[styles.infoValue, styles.monoText]}>{factureData.invoice_data.invoice_number}</Text>
              </View>
            </View>
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <Card style={styles.lastCard}>
          <CardHeader>
            <CardTitle>Actions Rapides</CardTitle>
          </CardHeader>
          <CardContent>
            <View style={styles.quickActions}>
              <Button variant="outline" style={styles.actionButton}>
                <View style={styles.actionButtonContent}>
                  <MaterialIcons name="description" size={16} color="#059669" />
                  <Text style={styles.actionButtonText}>Voir l'historique</Text>
                </View>
              </Button>
              <Button variant="outline" style={styles.actionButton}>
                <View style={styles.actionButtonContent}>
                  <MaterialIcons name="download" size={16} color="#059669" />
                  <Text style={styles.actionButtonText}>Télécharger reçu</Text>
                </View>
              </Button>
              <Button variant="outline" style={styles.actionButton}>
                <View style={styles.actionButtonContent}>
                  <MaterialIcons name="email" size={16} color="#059669" />
                  <Text style={styles.actionButtonText}>Envoyer par email</Text>
                </View>
              </Button>
            </View>
          </CardContent>
        </Card>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8fafc",
  },
  content: {
    padding: 16,
    paddingBottom: 32,
  },
  header: {
    paddingTop: 24,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 24,
  },
  headerLeft: {
    flex: 1,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#0f172a",
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    color: "#64748b",
  },
  headerButtons: {
    flexDirection: "row",
    gap: 8,
  },
  headerButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  card: {
    backgroundColor: "white",
    borderRadius: 12,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardHeader: {
    padding: 20,
    paddingBottom: 12,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#0f172a",
  },
  cardTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  cardContent: {
    padding: 20,
    paddingTop: 0,
  },
  alertCard: {
    borderColor: "#dc2626",
    borderWidth: 1,
    backgroundColor: "#fef2f2",
  },
  alertContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  alertText: {
    flex: 1,
  },
  alertTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#dc2626",
    marginBottom: 4,
  },
  alertSubtitle: {
    fontSize: 14,
    color: "#64748b",
  },
  clientGrid: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  clientField: {
    flex: 1,
    marginRight: 16,
  },
  fieldLabel: {
    fontSize: 14,
    fontWeight: "500",
    color: "#64748b",
    marginBottom: 4,
  },
  fieldValue: {
    fontSize: 16,
    color: "#0f172a",
    fontWeight: "500",
  },
  monoText: {
    fontFamily: "monospace",
  },
  addressField: {
    marginBottom: 16,
  },
  addressLabel: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginBottom: 4,
  },
  consumptionGrid: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginBottom: 16,
  },
  consumptionItem: {
    alignItems: "center",
    flex: 1,
  },
  consumptionLabel: {
    fontSize: 14,
    color: "#64748b",
    marginBottom: 8,
    textAlign: "center",
  },
  consumptionValue: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#0f172a",
    marginBottom: 4,
  },
  consumptionUnit: {
    fontSize: 12,
    color: "#64748b",
  },
  periodSection: {
    marginTop: 16,
  },
  paymentDetails: {
    gap: 12,
  },
  paymentRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  paymentLabel: {
    fontSize: 14,
    color: "#64748b",
    flex: 1,
    marginRight: 16,
  },
  paymentValue: {
    fontSize: 16,
    fontWeight: "500",
    color: "#0f172a",
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 8,
  },
  totalLabel: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#0f172a",
  },
  totalValue: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#059669",
  },
  statusSection: {
    gap: 16,
  },
  statusBadge: {
    alignItems: "center",
  },
  statusDetails: {
    gap: 8,
  },
  statusRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  statusLabel: {
    fontSize: 14,
    color: "#64748b",
  },
  statusValue: {
    fontSize: 14,
    fontWeight: "500",
    color: "#0f172a",
  },
  statusAmount: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#0f172a",
  },
  invoiceInfo: {
    gap: 12,
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  infoLabel: {
    fontSize: 14,
    color: "#64748b",
  },
  infoValue: {
    fontSize: 14,
    color: "#0f172a",
  },
  quickActions: {
    gap: 8,
  },
  actionButton: {
    marginBottom: 8,
  },
  actionButtonContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  actionButtonText: {
    fontSize: 16,
    color: "#059669",
  },
  lastCard: {
    marginBottom: 0,
  },
  button: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  buttonDefault: {
    backgroundColor: "#059669",
  },
  buttonOutline: {
    backgroundColor: "transparent",
    borderWidth: 1,
    borderColor: "#059669",
  },
  buttonContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  buttonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "600",
  },
  buttonTextOutline: {
    color: "#059669",
    fontSize: 16,
    fontWeight: "600",
  },
  payButton: {
    marginTop: 8,
  },
  badge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    alignSelf: "center",
  },
  badgeDefault: {
    backgroundColor: "#dcfce7",
  },
  badgeDestructive: {
    backgroundColor: "#fee2e2",
  },
  badgeSecondary: {
    backgroundColor: "#f1f5f9",
  },
  badgeContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  badgeText: {
    fontSize: 14,
    fontWeight: "500",
    color: "#059669",
  },
  separator: {
    height: 1,
    backgroundColor: "#e2e8f0",
    marginVertical: 16,
  },
  tenantShares: {
    gap: 12,
    marginBottom: 16,
  },
  tenantShareRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 8,
  },
  tenantShareInfo: {
    flex: 1,
  },
  tenantShareLabel: {
    fontSize: 16,
    fontWeight: "600",
    color: "#0f172a",
  },
  tenantShareValue: {
    fontSize: 14,
    color: "#64748b",
  },
  tenantShareSubValue: {
    fontSize: 12,
    color: "#64748b",
  },
  tenantShareIndex: {
    fontSize: 14,
    color: "#059669",
    fontWeight: "500",
  },
  tenantSummary: {
    gap: 8,
  },
  tenantSummaryLabel: {
    fontSize: 14,
    color: "#64748b",
  },
  tenantSummaryValue: {
    fontSize: 14,
    fontWeight: "500",
    color: "#0f172a",
  },
});