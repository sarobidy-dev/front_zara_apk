export interface InvoiceData {
  client_name: string;
  invoice_number: string;
  billing_period: string;
  due_date: string;
  total_amount: number | null;
  consumption_kwh: number | null;
  unit_price: number | null;
  subscription_fee: number | null;
  taxes: number | null;
  previous_reading: number | null;
  current_reading: number | null;
}

export interface TenantShare {
  tenant_id: string;
  tenant_name: string;
  share_percentage: number;
  amount_due: number;
  consumption_share: number | null;
}

export interface InvoiceAnalysis {
  invoice_data: InvoiceData;
  tenant_shares: TenantShare[];
  analysis_date: string;
  total_tenants: number;
  distribution_method: string;
}