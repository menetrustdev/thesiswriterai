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
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      drafts: {
        Row: {
          content: string
          created_at: string
          department: string | null
          field: string | null
          id: string
          level: string | null
          status: Database["public"]["Enums"]["draft_status"]
          title: string
          topic: string | null
          updated_at: string
          user_id: string
          version: number
          word_count: number
        }
        Insert: {
          content: string
          created_at?: string
          department?: string | null
          field?: string | null
          id?: string
          level?: string | null
          status?: Database["public"]["Enums"]["draft_status"]
          title: string
          topic?: string | null
          updated_at?: string
          user_id: string
          version?: number
          word_count?: number
        }
        Update: {
          content?: string
          created_at?: string
          department?: string | null
          field?: string | null
          id?: string
          level?: string | null
          status?: Database["public"]["Enums"]["draft_status"]
          title?: string
          topic?: string | null
          updated_at?: string
          user_id?: string
          version?: number
          word_count?: number
        }
        Relationships: []
      }
      profiles: {
        Row: {
          created_at: string
          email: string
          full_name: string
          id: string
          ratings_limit: number
          ratings_used: number
          stripe_customer_id: string | null
          stripe_subscription_id: string | null
          subscription_plan: Database["public"]["Enums"]["subscription_plan"]
          trial_ends_at: string | null
          updated_at: string
          words_limit: number
          words_used: number
        }
        Insert: {
          created_at?: string
          email: string
          full_name: string
          id: string
          ratings_limit?: number
          ratings_used?: number
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          subscription_plan?: Database["public"]["Enums"]["subscription_plan"]
          trial_ends_at?: string | null
          updated_at?: string
          words_limit?: number
          words_used?: number
        }
        Update: {
          created_at?: string
          email?: string
          full_name?: string
          id?: string
          ratings_limit?: number
          ratings_used?: number
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          subscription_plan?: Database["public"]["Enums"]["subscription_plan"]
          trial_ends_at?: string | null
          updated_at?: string
          words_limit?: number
          words_used?: number
        }
        Relationships: []
      }
      supervisor_comments: {
        Row: {
          comment: string
          created_at: string
          draft_id: string
          id: string
          user_id: string
        }
        Insert: {
          comment: string
          created_at?: string
          draft_id: string
          id?: string
          user_id: string
        }
        Update: {
          comment?: string
          created_at?: string
          draft_id?: string
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "supervisor_comments_draft_id_fkey"
            columns: ["draft_id"]
            isOneToOne: false
            referencedRelation: "drafts"
            referencedColumns: ["id"]
          },
        ]
      }
      thesis_scores: {
        Row: {
          id: string
          document_id: string | null
          user_id: string
          overall_score: number
          category_scores: Json
          strengths: Json
          weaknesses: Json
          academic_level_alignment: string
          plagiarism_assessment: string
          final_examiner_summary: string
          created_at: string
        }
        Insert: {
          id?: string
          document_id?: string | null
          user_id: string
          overall_score: number
          category_scores: Json
          strengths: Json
          weaknesses: Json
          academic_level_alignment: string
          plagiarism_assessment: string
          final_examiner_summary: string
          created_at?: string
        }
        Update: {
          id?: string
          document_id?: string | null
          user_id?: string
          overall_score?: number
          category_scores?: Json
          strengths?: Json
          weaknesses?: Json
          academic_level_alignment?: string
          plagiarism_assessment?: string
          final_examiner_summary?: string
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "thesis_scores_document_id_fkey"
            columns: ["document_id"]
            isOneToOne: false
            referencedRelation: "documents"
            referencedColumns: ["id"]
          }
        ]
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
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
      documents: {
        Row: {
          id: string
          user_id: string
          title: string
          description: string | null
          academic_level: Database["public"]["Enums"]["academic_level"]
          status: Database["public"]["Enums"]["document_status"]
          content_json: Json
          word_count: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          title: string
          description?: string | null
          academic_level: Database["public"]["Enums"]["academic_level"]
          status?: Database["public"]["Enums"]["document_status"]
          content_json?: Json
          word_count?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          title?: string
          description?: string | null
          academic_level?: Database["public"]["Enums"]["academic_level"]
          status?: Database["public"]["Enums"]["document_status"]
          content_json?: Json
          word_count?: number
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      document_sections: {
        Row: {
          id: string
          document_id: string
          section_key: string
          title: string
          order_index: number
          content_json: Json
          word_count: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          document_id: string
          section_key: string
          title: string
          order_index: number
          content_json?: Json
          word_count?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          document_id?: string
          section_key?: string
          title?: string
          order_index?: number
          content_json?: Json
          word_count?: number
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "document_sections_document_id_fkey"
            columns: ["document_id"]
            isOneToOne: false
            referencedRelation: "documents"
            referencedColumns: ["id"]
          }
        ]
      }
      document_versions: {
        Row: {
          id: string
          document_id: string
          version_number: number
          source: Database["public"]["Enums"]["ai_action_source"]
          content_json: Json
          created_at: string
        }
        Insert: {
          id?: string
          document_id: string
          version_number: number
          source: Database["public"]["Enums"]["ai_action_source"]
          content_json: Json
          created_at?: string
        }
        Update: {
          id?: string
          document_id?: string
          version_number?: number
          source?: Database["public"]["Enums"]["ai_action_source"]
          content_json?: Json
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "document_versions_document_id_fkey"
            columns: ["document_id"]
            isOneToOne: false
            referencedRelation: "documents"
            referencedColumns: ["id"]
          }
        ]
      }
      document_exports: {
        Row: {
          id: string
          document_id: string
          export_type: string
          file_path: string
          page_count: number | null
          word_count: number | null
          created_at: string
        }
        Insert: {
          id?: string
          document_id: string
          export_type: string
          file_path: string
          page_count?: number | null
          word_count?: number | null
          created_at?: string
        }
        Update: {
          id?: string
          document_id?: string
          export_type?: string
          file_path?: string
          page_count?: number | null
          word_count?: number | null
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "document_exports_document_id_fkey"
            columns: ["document_id"]
            isOneToOne: false
            referencedRelation: "documents"
            referencedColumns: ["id"]
          }
        ]
      }
      ai_edit_logs: {
        Row: {
          id: string
          document_id: string
          section_id: string | null
          prompt: string
          original_content: string | null
          new_content: string
          user_id: string
          created_at: string
          ai_model: string | null
        }
        Insert: {
          id?: string
          document_id: string
          section_id?: string | null
          prompt: string
          original_content?: string | null
          new_content: string
          user_id?: string
          created_at?: string
          ai_model?: string | null
        }
        Update: {
          id?: string
          document_id?: string
          section_id?: string | null
          prompt?: string
          original_content?: string | null
          new_content?: string
          user_id?: string
          created_at?: string
          ai_model?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ai_edit_logs_document_id_fkey"
            columns: ["document_id"]
            isOneToOne: false
            referencedRelation: "documents"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ai_edit_logs_section_id_fkey"
            columns: ["section_id"]
            isOneToOne: false
            referencedRelation: "document_sections"
            referencedColumns: ["id"]
          }
        ]
      }
      citations: {
        Row: {
          id: string
          document_id: string
          doi: string | null
          metadata: Json | null
          bibtex: string | null
          style: string | null
          created_at: string
        }
        Insert: {
          id?: string
          document_id: string
          doi?: string | null
          metadata?: Json | null
          bibtex?: string | null
          style?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          document_id?: string
          doi?: string | null
          metadata?: Json | null
          bibtex?: string | null
          style?: string | null
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "citations_document_id_fkey"
            columns: ["document_id"]
            isOneToOne: false
            referencedRelation: "documents"
            referencedColumns: ["id"]
          }
        ]
      }
      thesis_jobs: {
        Row: {
          id: string
          user_id: string
          document_id: string
          status: string
          current_stage: string | null
          progress: number | null
          error_message: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          document_id: string
          status: string
          current_stage?: string | null
          progress?: number | null
          error_message?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          document_id?: string
          status?: string
          current_stage?: string | null
          progress?: number | null
          error_message?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "thesis_jobs_document_id_fkey"
            columns: ["document_id"]
            isOneToOne: false
            referencedRelation: "documents"
            referencedColumns: ["id"]
          }
        ]
      }
      subscription_plans: {
        Row: {
          id: string
          name: string
          description: string | null
          stripe_product_id: string
          stripe_price_id: string
          monthly_token_limit: number
          monthly_thesis_limit: number
          price_usd: number
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          description?: string | null
          stripe_product_id: string
          stripe_price_id: string
          monthly_token_limit: number
          monthly_thesis_limit: number
          price_usd: number
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          description?: string | null
          stripe_product_id?: string
          stripe_price_id?: string
          monthly_token_limit?: number
          monthly_thesis_limit?: number
          price_usd?: number
          created_at?: string
        }
        Relationships: []
      }
      user_subscriptions: {
        Row: {
          id: string
          user_id: string
          stripe_customer_id: string
          stripe_subscription_id: string
          stripe_price_id: string
          status: string
          current_period_start: string | null
          current_period_end: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          stripe_customer_id: string
          stripe_subscription_id: string
          stripe_price_id: string
          status: string
          current_period_start?: string | null
          current_period_end?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          stripe_customer_id?: string
          stripe_subscription_id?: string
          stripe_price_id?: string
          status?: string
          current_period_start?: string | null
          current_period_end?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      monthly_ai_usage: {
        Row: {
          id: string
          user_id: string
          month: string
          tokens_used: number | null
          theses_generated: number | null
        }
        Insert: {
          id?: string
          user_id: string
          month: string
          tokens_used?: number | null
          theses_generated?: number | null
        }
        Update: {
          id?: string
          user_id?: string
          month?: string
          tokens_used?: number | null
          theses_generated?: number | null
        }
        Relationships: []
      }
      token_topups: {
        Row: {
          id: string
          user_id: string
          tokens: number
          stripe_payment_intent_id: string | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          tokens: number
          stripe_payment_intent_id?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          tokens?: number
          stripe_payment_intent_id?: string | null
          created_at?: string
        }
        Relationships: []
      }
      document_metadata: {
        Row: {
          document_id: string
          institution: string | null
          department: string | null
          citation_style: string | null
          supervisor_name: string | null
          created_at: string
        }
        Insert: {
          document_id: string
          institution?: string | null
          department?: string | null
          citation_style?: string | null
          supervisor_name?: string | null
          created_at?: string
        }
        Update: {
          document_id?: string
          institution?: string | null
          department?: string | null
          citation_style?: string | null
          supervisor_name?: string | null
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "document_metadata_document_id_fkey"
            columns: ["document_id"]
            isOneToOne: true
            referencedRelation: "documents"
            referencedColumns: ["id"]
          }
        ]
      }
      prompt_templates: {
        Row: {
          id: string
          key: string
          academic_level: Database["public"]["Enums"]["academic_level"]
          system_prompt: string
          user_prompt: string
          version: number
          is_active: boolean
          created_at: string
        }
        Insert: {
          id?: string
          key: string
          academic_level: Database["public"]["Enums"]["academic_level"]
          system_prompt: string
          user_prompt: string
          version: number
          is_active?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          key?: string
          academic_level?: Database["public"]["Enums"]["academic_level"]
          system_prompt?: string
          user_prompt?: string
          version?: number
          is_active?: boolean
          created_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "user" | "admin"
      draft_status: "generated" | "reviewed" | "revised"
      subscription_plan: "free" | "student" | "researcher" | "pro_academic"
      academic_level: "undergraduate" | "masters" | "phd"
      document_status: "draft" | "submitted" | "archived"
      ai_action_source: "user" | "ai" | "system"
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
  ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
    DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
  : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
  ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
  : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
  ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
  : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
  ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
  : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
  ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
  : never = never,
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
      app_role: ["user", "admin"],
      draft_status: ["generated", "reviewed", "revised"],
      subscription_plan: ["free", "student", "researcher", "pro_academic"],
    },
  },
} as const
