
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  
  "web": {
          Tables: {
            [_ in never]: never
          }
          Views: {
            "active_exam_counts": {
                  Row: {
                    "examining_board": string,"exams": number | null,"state": string
                  }
                  ComputedFields: never
                  Relationships: [
                    
                  ]
                },"cities": {
                  Row: {
                    "name": string | null
                  }
                  ComputedFields: never
                  Relationships: [
                    
                  ]
                },"document_contents": {
                  Row: {
                    "document_id": number,"extracted_at": string,"markdown": string | null,"model_version": string,"storage_path": string | null,"truncated": boolean
                  }
                  ComputedFields: never
                  Relationships: [
                    {
      foreignKeyName: "document_contents_document_id_exam_documents_id_fk"
      columns: ["document_id"]
isOneToOne: true
      referencedRelation: "exam_documents"
      referencedColumns: ["id"]
    }
                  ]
                },"document_pages": {
                  Row: {
                    "exam_slug": string | null,"extracted_at": string,"markdown": string | null,"slug": string | null,"storage_path": string | null,"title": string,"truncated": boolean,"url": string
                  }
                  ComputedFields: never
                  Relationships: [
                    
                  ]
                },"exam_documents": {
                  Row: {
                    "date": string | null,"exam_id": string,"format": Database["web"]['Enums']["document_format"] | null,"has_content": boolean | null,"id": number,"slug": string | null,"title": string,"type": Database["web"]['Enums']["document_type"] | null,"url": string
                  }
                  ComputedFields: never
                  Relationships: [
                    {
      foreignKeyName: "exam_documents_exam_id_exams_id_fk"
      columns: ["exam_id"]
isOneToOne: false
      referencedRelation: "exams"
      referencedColumns: ["id"]
    }
                  ]
                },"exam_positions": {
                  Row: {
                    "exam_id": string,"id": number,"level": string | null,"registration_fee": number | null,"salary": number | null,"title": string,"vacancies": number | null
                  }
                  ComputedFields: never
                  Relationships: [
                    {
      foreignKeyName: "exam_positions_exam_id_exams_id_fk"
      columns: ["exam_id"]
isOneToOne: false
      referencedRelation: "exams"
      referencedColumns: ["id"]
    }
                  ]
                },"exam_totals": {
                  Row: {
                    "active_exams": number | null,"last_sync_at": string | null,"total_exams": number | null,"total_vacancies": number | null
                  }
                  ComputedFields: never
                  Relationships: [
                    
                  ]
                },"examining_boards": {
                  Row: {
                    "name": string
                  }
                  ComputedFields: never
                  Relationships: [
                    
                  ]
                },"exams": {
                  Row: {
                    "city": string | null,"created_at": string,"enriched_at": string | null,"exam_date": string | null,"examining_board": string,"id": string,"institution": string | null,"name": string,"notice_url": string | null,"possession_date": string | null,"region": Database["web"]['Enums']["brazilian_region"] | null,"registration_end": string | null,"registration_start": string | null,"registration_url": string | null,"result_date": string | null,"salary_lower_bound": number | null,"scraped_at": string | null,"slug": string | null,"source_url": string | null,"state": string,"status": Database["web"]['Enums']["exam_status"] | null,"vacancies": number | null
                  }
                  ComputedFields: never
                  Insert: {
                           "city"?: string | null,"created_at"?: string | null,"enriched_at"?: string | null,"exam_date"?: string | null,"examining_board"?: string | null,"id"?: string | null,"institution"?: string | null,"name"?: string | null,"notice_url"?: string | null,"possession_date"?: string | null,"region"?: never,"registration_end"?: string | null,"registration_start"?: string | null,"registration_url"?: string | null,"result_date"?: string | null,"salary_lower_bound"?: number | null,"scraped_at"?: string | null,"slug"?: string | null,"source_url"?: string | null,"state"?: string | null,"status"?: never,"vacancies"?: number | null
                         }
                        Update: {
                           "city"?: string | null,"created_at"?: string | null,"enriched_at"?: string | null,"exam_date"?: string | null,"examining_board"?: string | null,"id"?: string | null,"institution"?: string | null,"name"?: string | null,"notice_url"?: string | null,"possession_date"?: string | null,"region"?: never,"registration_end"?: string | null,"registration_start"?: string | null,"registration_url"?: string | null,"result_date"?: string | null,"salary_lower_bound"?: number | null,"scraped_at"?: string | null,"slug"?: string | null,"source_url"?: string | null,"state"?: string | null,"status"?: never,"vacancies"?: number | null
                         }
                        Relationships: [
                    
                  ]
                }
          }
          Functions: {
            "join_waitlist":
{ Args: { "email": string }; Returns: boolean
                           },
"subscribe_waitlist":
{ Args: { "email": string }; Returns: undefined
                           }
          }
          Enums: {
            "brazilian_region": "North"|"Northeast"|"Central-West"|"Southeast"|"South","document_format": "file"|"link","document_type": "notice"|"result"|"answer-key"|"appeal"|"enrollment"|"other","exam_status": "open"|"upcoming"|"closed"|"ongoing"
          }
          CompositeTypes: {
            [_ in never]: never
          }
        }
}

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "web">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
  ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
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
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
    : never = never
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
    : never = never
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
  ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
  : never

export const Constants = {
  "web": {
          Enums: {
            "brazilian_region": ["North", "Northeast", "Central-West", "Southeast", "South"],"document_format": ["file", "link"],"document_type": ["notice", "result", "answer-key", "appeal", "enrollment", "other"],"exam_status": ["open", "upcoming", "closed", "ongoing"]
          }
        }
} as const
