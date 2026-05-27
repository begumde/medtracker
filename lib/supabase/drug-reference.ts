import type { DbDrugReference } from '@/types/database';
import type { DrugReference } from '@/types';

import { getSessionUserId } from '@/lib/supabase/auth';
import { isSupabaseConfigured, supabase } from '@/lib/supabase/client';

function rowToDrugReference(row: DbDrugReference): DrugReference {
  return {
    id: row.id,
    drugName: row.drug_name,
    activeIngredient: row.active_ingredient ?? undefined,
    companyName: row.company_name ?? undefined,
    kubApprovedAt: row.kub_approved_at ?? undefined,
    ktApprovedAt: row.kt_approved_at ?? undefined,
    kubDocumentUrl: row.kub_document_url ?? undefined,
    ktDocumentUrl: row.kt_document_url ?? undefined,
    source: row.source,
  };
}

function sanitizeSearchQuery(query: string): string {
  return query.trim().replace(/[%_\\]/g, '');
}

export async function searchDrugReference(
  query: string,
  limit = 30
): Promise<DrugReference[]> {
  if (!isSupabaseConfigured) return [];

  const userId = await getSessionUserId();
  if (!userId) throw new Error('Oturum gerekli.');

  const term = sanitizeSearchQuery(query);
  if (term.length < 2) return [];

  const pattern = `%${term}%`;
  const { data, error } = await supabase
    .from('drug_reference')
    .select('*')
    .or(`drug_name.ilike."${pattern}",active_ingredient.ilike."${pattern}"`)
    .order('drug_name', { ascending: true })
    .limit(limit);

  if (error) throw error;
  return ((data ?? []) as DbDrugReference[]).map(rowToDrugReference);
}

export async function getDrugReferenceById(id: string): Promise<DrugReference | null> {
  if (!isSupabaseConfigured) return null;

  const userId = await getSessionUserId();
  if (!userId) throw new Error('Oturum gerekli.');

  const { data, error } = await supabase
    .from('drug_reference')
    .select('*')
    .eq('id', id)
    .maybeSingle();

  if (error) throw error;
  if (!data) return null;
  return rowToDrugReference(data as DbDrugReference);
}
