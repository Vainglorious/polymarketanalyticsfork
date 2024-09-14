import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase URL or anonymous key');
}

const supabase = createClient(supabaseUrl, supabaseAnonKey);

export async function POST() {
  try {
    const { data: user_trades, error } = await supabase
      .from('user_markets')
      .select('question_slug');
    return Response.json({ data: user_trades });
  } catch (error) {
    console.log('Error running query');
  }
}
