/**
 * ArogyaSethu — Supabase data service
 *
 * Tables required (run schema.sql in Supabase SQL editor once):
 *   staff_sessions, patients, inventory, insights
 */

import { supabase } from './supabase';

// ─── Staff ────────────────────────────────────────────────────────────────────

/** Upsert a staff login session (keyed on badge number) */
export async function saveStaffSession(user) {
  const { error } = await supabase
    .from('staff_sessions')
    .upsert({
      badge:         user.badge,
      name:          user.name,
      profile:       user.profile,
      profile_label: user.profileLabel,
      profile_icon:  user.profileIcon,
      last_login:    new Date().toISOString(),
    }, { onConflict: 'badge' });

  if (error) console.error('[Supabase] saveStaffSession:', error.message);
}

// ─── Patients ─────────────────────────────────────────────────────────────────

/** Insert a batch of new patients for a given session date */
export async function savePatients(patients, staffBadge) {
  if (!patients || patients.length === 0) return;

  const rows = patients.map(p => ({
    staff_badge: staffBadge,
    name:        p.name,
    age:         p.age,
    gender:      p.gender,
    symptoms:    p.symptoms,          // stored as jsonb array
    diagnosis:   p.diagnosis,
    treatment:   p.treatment,
    severity:    p.severity,
    logged_at:   new Date().toISOString(),
  }));

  const { error } = await supabase.from('patients').insert(rows);
  if (error) console.error('[Supabase] savePatients:', error.message);
}

/** Load all patients for today's date */
export async function loadTodayPatients(staffBadge) {
  const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
  const { data, error } = await supabase
    .from('patients')
    .select('*')
    .eq('staff_badge', staffBadge)
    .gte('logged_at', `${today}T00:00:00Z`)
    .order('logged_at', { ascending: false });

  if (error) { console.error('[Supabase] loadTodayPatients:', error.message); return []; }
  return (data || []).map(row => ({
    name:      row.name,
    age:       row.age,
    gender:    row.gender,
    symptoms:  row.symptoms,
    diagnosis: row.diagnosis,
    treatment: row.treatment,
    severity:  row.severity,
  }));
}

// ─── Inventory ────────────────────────────────────────────────────────────────

/** Upsert inventory items for this staff + date */
export async function saveInventory(inventory, staffBadge) {
  if (!inventory || inventory.length === 0) return;

  const today = new Date().toISOString().split('T')[0];
  const rows = inventory.map(i => ({
    staff_badge:     staffBadge,
    session_date:    today,
    item:            i.item,
    quantity_used:   i.quantityUsed,
    restock_needed:  i.restockNeeded,
    status:          i.status,
  }));

  const { error } = await supabase
    .from('inventory')
    .upsert(rows, { onConflict: 'staff_badge,session_date,item' });

  if (error) console.error('[Supabase] saveInventory:', error.message);
}

/** Load inventory snapshot for today */
export async function loadTodayInventory(staffBadge) {
  const today = new Date().toISOString().split('T')[0];
  const { data, error } = await supabase
    .from('inventory')
    .select('*')
    .eq('staff_badge', staffBadge)
    .eq('session_date', today);

  if (error) { console.error('[Supabase] loadTodayInventory:', error.message); return null; }
  if (!data || data.length === 0) return null;

  return data.map(row => ({
    item:          row.item,
    quantityUsed:  row.quantity_used,
    restockNeeded: row.restock_needed,
    status:        row.status,
  }));
}

// ─── Insights ─────────────────────────────────────────────────────────────────

/** Insert clinical insight strings */
export async function saveInsights(insights, staffBadge) {
  if (!insights || insights.length === 0) return;

  const rows = insights.map(text => ({
    staff_badge: staffBadge,
    text,
    logged_at:   new Date().toISOString(),
  }));

  const { error } = await supabase.from('insights').insert(rows);
  if (error) console.error('[Supabase] saveInsights:', error.message);
}

/** Load today's insights */
export async function loadTodayInsights(staffBadge) {
  const today = new Date().toISOString().split('T')[0];
  const { data, error } = await supabase
    .from('insights')
    .select('text')
    .eq('staff_badge', staffBadge)
    .gte('logged_at', `${today}T00:00:00Z`)
    .order('logged_at', { ascending: false });

  if (error) { console.error('[Supabase] loadTodayInsights:', error.message); return []; }
  return (data || []).map(r => r.text);
}

/** Subscribe to live patient records */
export function subscribeToLiveMetrics(onUpdate) {
  return supabase
    .channel('schema-db-changes')
    .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'patients' }, payload => {
      onUpdate(payload.new);
    })
    .subscribe();
}

