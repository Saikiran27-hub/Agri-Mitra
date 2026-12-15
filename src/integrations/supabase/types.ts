export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      crop_recommendations: {
        Row: {
          created_at: string | null
          expected_yield_per_acre: string | null
          id: string
          market_demand: string | null
          recommended_crops: NonNullable<Json>
          season: string
          soil_type: string
          state: string
          water_requirement: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          expected_yield_per_acre?: string | null
          id?: string
          market_demand?: string | null
          recommended_crops: NonNullable<Json>
          season: string
          soil_type: string
          state: string
          water_requirement?: string | null
        }
        Update: {
          created_at?: string | null
          expected_yield_per_acre?: string | null
          id?: string
          market_demand?: string | null
          recommended_crops?: NonNullable<Json>
          season?: string
          soil_type?: string
          state?: string
          water_requirement?: string | null
        }
        Relationships: []
      }
      crops: {
        Row: {
          actual_yield: number | null
          area_acres: number | null
          created_at: string | null
          crop_name: string
          crop_type: string | null
          current_stage: string | null
          estimated_yield: number | null
          expected_harvest_date: string | null
          farm_id: string
          id: string
          sowing_date: string | null
          status: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          actual_yield?: number | null
          area_acres?: number | null
          created_at?: string | null
          crop_name: string
          crop_type?: string | null
          current_stage?: string | null
          estimated_yield?: number | null
          expected_harvest_date?: string | null
          farm_id: string
          id?: string
          sowing_date?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Update: {
          actual_yield?: number | null
          area_acres?: number | null
          created_at?: string | null
          crop_name?: string
          crop_type?: string | null
          current_stage?: string | null
          estimated_yield?: number | null
          expected_harvest_date?: string | null
          farm_id?: string
          id?: string
          sowing_date?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "crops_farm_id_fkey"
            columns: ["farm_id"]
            isOneToOne: false
            referencedRelation: "farms"
            referencedColumns: ["id"]
          },
        ]
      }
      farm_activities: {
        Row: {
          activity_date: string
          activity_type: string
          cost: number | null
          created_at: string | null
          crop_id: string
          description: string | null
          id: string
          notes: string | null
        }
        ComputedFields: never
        Insert: {
          activity_date: string
          activity_type: string
          cost?: number | null
          created_at?: string | null
          crop_id: string
          description?: string | null
          id?: string
          notes?: string | null
        }
        Update: {
          activity_date?: string
          activity_type?: string
          cost?: number | null
          created_at?: string | null
          crop_id?: string
          description?: string | null
          id?: string
          notes?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "farm_activities_crop_id_fkey"
            columns: ["crop_id"]
            isOneToOne: false
            referencedRelation: "crops"
            referencedColumns: ["id"]
          },
        ]
      }
      farms: {
        Row: {
          area_acres: number | null
          created_at: string | null
          id: string
          location: string
          name: string
          soil_type: string | null
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          area_acres?: number | null
          created_at?: string | null
          id?: string
          location: string
          name: string
          soil_type?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          area_acres?: number | null
          created_at?: string | null
          id?: string
          location?: string
          name?: string
          soil_type?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "farms_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      government_schemes: {
        Row: {
          category: string
          created_at: string
          description: string
          id: string
          is_new: boolean
          last_updated: string
          link: string
          name: string
        }
        ComputedFields: never
        Insert: {
          category?: string
          created_at?: string
          description: string
          id?: string
          is_new?: boolean
          last_updated?: string
          link: string
          name: string
        }
        Update: {
          category?: string
          created_at?: string
          description?: string
          id?: string
          is_new?: boolean
          last_updated?: string
          link?: string
          name?: string
        }
        Relationships: []
      }
      market_prices: {
        Row: {
          created_at: string | null
          crop_name: string
          date: string | null
          id: string
          location: string
          price_per_quintal: number
          trend: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          crop_name: string
          date?: string | null
          id?: string
          location: string
          price_per_quintal: number
          trend?: string | null
        }
        Update: {
          created_at?: string | null
          crop_name?: string
          date?: string | null
          id?: string
          location?: string
          price_per_quintal?: number
          trend?: string | null
        }
        Relationships: []
      }
      modern_farm_equipment: {
        Row: {
          benefits: string[] | null
          category: string
          created_at: string
          description: string
          id: string
          image_url: string | null
          name: string
          price_range: string | null
        }
        ComputedFields: never
        Insert: {
          benefits?: string[] | null
          category?: string
          created_at?: string
          description: string
          id?: string
          image_url?: string | null
          name: string
          price_range?: string | null
        }
        Update: {
          benefits?: string[] | null
          category?: string
          created_at?: string
          description?: string
          id?: string
          image_url?: string | null
          name?: string
          price_range?: string | null
        }
        Relationships: []
      }
      pest_library: {
        Row: {
          affected_crops: string[]
          created_at: string | null
          id: string
          image_url: string | null
          organic_alternatives: string | null
          pest_name: string
          pest_type: string
          prevention_tips: string | null
          recommended_pesticides: NonNullable<Json>
          symptoms: string
        }
        ComputedFields: never
        Insert: {
          affected_crops: string[]
          created_at?: string | null
          id?: string
          image_url?: string | null
          organic_alternatives?: string | null
          pest_name: string
          pest_type: string
          prevention_tips?: string | null
          recommended_pesticides: NonNullable<Json>
          symptoms: string
        }
        Update: {
          affected_crops?: string[]
          created_at?: string | null
          id?: string
          image_url?: string | null
          organic_alternatives?: string | null
          pest_name?: string
          pest_type?: string
          prevention_tips?: string | null
          recommended_pesticides?: NonNullable<Json>
          symptoms?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string | null
          full_name: string
          id: string
          language: string | null
          phone: string | null
          updated_at: string | null
          user_code: string | null
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          created_at?: string | null
          full_name: string
          id: string
          language?: string | null
          phone?: string | null
          updated_at?: string | null
          user_code?: string | null
        }
        Update: {
          avatar_url?: string | null
          created_at?: string | null
          full_name?: string
          id?: string
          language?: string | null
          phone?: string | null
          updated_at?: string | null
          user_code?: string | null
        }
        Relationships: []
      }
      weather_advisories: {
        Row: {
          advisory_text: string | null
          created_at: string | null
          date: string | null
          humidity_percent: number | null
          id: string
          location: string
          rainfall_mm: number | null
          temperature_max: number | null
          temperature_min: number | null
          wind_speed_kmh: number | null
        }
        ComputedFields: never
        Insert: {
          advisory_text?: string | null
          created_at?: string | null
          date?: string | null
          humidity_percent?: number | null
          id?: string
          location: string
          rainfall_mm?: number | null
          temperature_max?: number | null
          temperature_min?: number | null
          wind_speed_kmh?: number | null
        }
        Update: {
          advisory_text?: string | null
          created_at?: string | null
          date?: string | null
          humidity_percent?: number | null
          id?: string
          location?: string
          rainfall_mm?: number | null
          temperature_max?: number | null
          temperature_min?: number | null
          wind_speed_kmh?: number | null
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
