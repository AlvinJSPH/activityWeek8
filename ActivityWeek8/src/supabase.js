import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://vyodhpawursarpaffrvc.supabase.co';
const supabaseKey = 'sb_publishable_OskLh63RjfRvhGOyhSIHMg_1eaO2_RR';

export const supabase = createClient(supabaseUrl, supabaseKey);