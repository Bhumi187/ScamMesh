import type { ScanReport } from '@/types/scam';
import { supabase, supabaseConfigured } from '@/lib/supabaseClient';
import type { SupabaseClient } from '@supabase/supabase-js';

export type ScanRecord = Omit<ScanReport, 'id' | 'created_at'> & {
  id?: string;
  created_at?: string;
};

function db() {
  return supabase as SupabaseClient;
}

export async function saveReport(record: ScanRecord): Promise<{ id: string | null; persisted: boolean }> {
  if (!supabaseConfigured) return { id: null, persisted: false };
  const { data, error } = await db()
    .from('scan_reports')
    .insert({
      scan_type: record.scan_type,
      target_label: record.target_label,
      risk_level: record.risk_level,
      risk_score: record.risk_score,
      confidence: record.confidence,
      summary: record.summary,
      findings: record.findings,
      entities: record.entities,
      relationships: record.relationships,
      recommendations: record.recommendations,
      is_demo: record.is_demo,
    })
    .select('id')
    .single();
  if (error || !data) return { id: null, persisted: false };
  return { id: data.id as string, persisted: true };
}

export async function listReports(): Promise<ScanReport[]> {
  if (!supabaseConfigured) return [];
  const { data, error } = await db()
    .from('scan_reports')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(500);
  if (error || !data) return [];
  return data as unknown as ScanReport[];
}

export async function getReport(id: string): Promise<ScanReport | null> {
  if (!supabaseConfigured) return null;
  const { data, error } = await db().from('scan_reports').select('*').eq('id', id).maybeSingle();
  if (error || !data) return null;
  return data as unknown as ScanReport;
}

export async function deleteReport(id: string): Promise<boolean> {
  if (!supabaseConfigured) return false;
  const { error } = await db().from('scan_reports').delete().eq('id', id);
  return !error;
}

export async function clearAllReports(): Promise<boolean> {
  if (!supabaseConfigured) return false;
  const { error } = await db().from('scan_reports').delete().neq('id', '00000000-0000-0000-0000-000000000000');
  return !error;
}
