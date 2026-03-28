export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      pantry_items: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          category: string;
          on_hand: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          name: string;
          category: string;
          on_hand?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          name?: string;
          category?: string;
          on_hand?: boolean;
          created_at?: string;
        };
      };
      user_preferences: {
        Row: {
          user_id: string;
          allergies: Json;
          dietary_preferences: Json;
          dislikes: Json;
          updated_at: string;
        };
        Insert: {
          user_id: string;
          allergies?: Json;
          dietary_preferences?: Json;
          dislikes?: Json;
          updated_at?: string;
        };
        Update: {
          user_id?: string;
          allergies?: Json;
          dietary_preferences?: Json;
          dislikes?: Json;
          updated_at?: string;
        };
      };
      saved_meals: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          description: string | null;
          prep_time: string | null;
          cook_time: string | null;
          servings: number | null;
          ingredients: Json;
          instructions: Json;
          tags: Json;
          is_favorite: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          name: string;
          description?: string | null;
          prep_time?: string | null;
          cook_time?: string | null;
          servings?: number | null;
          ingredients?: Json;
          instructions?: Json;
          tags?: Json;
          is_favorite?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          name?: string;
          description?: string | null;
          prep_time?: string | null;
          cook_time?: string | null;
          servings?: number | null;
          ingredients?: Json;
          instructions?: Json;
          tags?: Json;
          is_favorite?: boolean;
          created_at?: string;
        };
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
  };
}
