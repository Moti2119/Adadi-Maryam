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
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      audit_logs: {
        Row: {
          action: string
          actor: string
          created_at: string
          details: NonNullable<Json>
          id: number
          target: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          actor: string
          created_at?: string
          details?: NonNullable<Json>
          id?: never
          target?: string | null
        }
        Update: {
          action?: string
          actor?: string
          created_at?: string
          details?: NonNullable<Json>
          id?: never
          target?: string | null
        }
        Relationships: []
      }
      event_media: {
        Row: {
          caption: string
          created_at: string
          event_id: string
          id: string
          kind: string
          position: number
          storage_path: string | null
          url: string
        }
        ComputedFields: never
        Insert: {
          caption: string
          created_at?: string
          event_id: string
          id?: string
          kind: string
          position?: number
          storage_path?: string | null
          url: string
        }
        Update: {
          caption?: string
          created_at?: string
          event_id?: string
          id?: string
          kind?: string
          position?: number
          storage_path?: string | null
          url?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_media_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      events: {
        Row: {
          announcements: NonNullable<Json>
          capacity: number | null
          currency: string
          departure_location: string
          departure_time: string
          description: string
          id: string
          other_fees: number
          registration_deadline: string | null
          return_info: string
          starts_at: string
          status: string
          title: string
          transport_fee: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          announcements?: NonNullable<Json>
          capacity?: number | null
          currency?: string
          departure_location: string
          departure_time: string
          description?: string
          id: string
          other_fees?: number
          registration_deadline?: string | null
          return_info: string
          starts_at: string
          status?: string
          title: string
          transport_fee: number
          updated_at?: string
        }
        Update: {
          announcements?: NonNullable<Json>
          capacity?: number | null
          currency?: string
          departure_location?: string
          departure_time?: string
          description?: string
          id?: string
          other_fees?: number
          registration_deadline?: string | null
          return_info?: string
          starts_at?: string
          status?: string
          title?: string
          transport_fee?: number
          updated_at?: string
        }
        Relationships: []
      }
      rate_limits: {
        Row: {
          bucket: string
          created_at: string
          id: number
          key_hash: string
        }
        ComputedFields: never
        Insert: {
          bucket: string
          created_at?: string
          id?: never
          key_hash: string
        }
        Update: {
          bucket?: string
          created_at?: string
          id?: never
          key_hash?: string
        }
        Relationships: []
      }
      registrations: {
        Row: {
          access_hash: string
          decided_at: string | null
          decided_by: string | null
          department: string
          event_id: string
          full_name: string
          id: string
          payment_status: Database["public"]["Enums"]["payment_status"]
          phone: string
          proof_path: string
          proof_reviewed_at: string | null
          proof_reviewed_by: string | null
          reference: string
          rejection_reason: string | null
          request_id: string
          status: Database["public"]["Enums"]["registration_status"]
          submitted_at: string
          year_of_study: string
        }
        ComputedFields: never
        Insert: {
          access_hash: string
          decided_at?: string | null
          decided_by?: string | null
          department: string
          event_id: string
          full_name: string
          id?: string
          payment_status?: Database["public"]["Enums"]["payment_status"]
          phone: string
          proof_path: string
          proof_reviewed_at?: string | null
          proof_reviewed_by?: string | null
          reference: string
          rejection_reason?: string | null
          request_id: string
          status?: Database["public"]["Enums"]["registration_status"]
          submitted_at?: string
          year_of_study: string
        }
        Update: {
          access_hash?: string
          decided_at?: string | null
          decided_by?: string | null
          department?: string
          event_id?: string
          full_name?: string
          id?: string
          payment_status?: Database["public"]["Enums"]["payment_status"]
          phone?: string
          proof_path?: string
          proof_reviewed_at?: string | null
          proof_reviewed_by?: string | null
          reference?: string
          rejection_reason?: string | null
          request_id?: string
          status?: Database["public"]["Enums"]["registration_status"]
          submitted_at?: string
          year_of_study?: string
        }
        Relationships: [
          {
            foreignKeyName: "registrations_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      tickets: {
        Row: {
          id: string
          issued_at: string
          qr_token: string | null
          qr_token_hash: string
          registration_id: string
          snapshot: NonNullable<Json>
          status: string
          ticket_number: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          issued_at?: string
          qr_token?: string | null
          qr_token_hash: string
          registration_id: string
          snapshot?: NonNullable<Json>
          status?: string
          ticket_number: string
        }
        Update: {
          id?: string
          issued_at?: string
          qr_token?: string | null
          qr_token_hash?: string
          registration_id?: string
          snapshot?: NonNullable<Json>
          status?: string
          ticket_number?: string
        }
        Relationships: [
          {
            foreignKeyName: "tickets_registration_id_fkey"
            columns: ["registration_id"]
            isOneToOne: true
            referencedRelation: "registrations"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      admin_decide_registration: {
        Args: {
          _approve: boolean
          _hash?: string
          _id: string
          _reason?: string
          _reviewed?: boolean
          _token?: string
        }
        Returns: Json
      }
      admin_review_proof: { Args: { _id: string }; Returns: undefined }
      admin_update_event: { Args: { _data: Json }; Returns: undefined }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      public_reserved_seats: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
    }
    Enums: {
      app_role: "admin" | "staff"
      payment_status: "PENDING_VERIFICATION" | "VERIFIED" | "REJECTED"
      registration_status: "PENDING" | "APPROVED" | "REJECTED"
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
    Enums: {
      app_role: ["admin", "staff"],
      payment_status: ["PENDING_VERIFICATION", "VERIFIED", "REJECTED"],
      registration_status: ["PENDING", "APPROVED", "REJECTED"],
    },
  },
} as const
