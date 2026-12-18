import { parseCountry, reportError, type Country, type Department } from '@/core';
import { supabase } from '@/lib/supabase';

/** Countries (name + map position) for the customer-geography map. */
export async function listCountries(): Promise<Country[]> {
  const { data, error } = await supabase
    .from('countries')
    .select('code, name, lat, lon')
    .order('name');
  if (error) throw reportError(error, { op: 'countries.list' });
  return (data ?? []).map((row) => parseCountry(row as Record<string, unknown>));
}

/** Teams a profile can belong to. */
export async function listDepartments(): Promise<Department[]> {
  const { data, error } = await supabase
    .from('departments')
    .select('id, name')
    .order('sort_order')
    .returns<Department[]>();
  if (error) throw reportError(error, { op: 'departments.list' });
  return data ?? [];
}
