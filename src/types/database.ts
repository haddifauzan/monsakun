export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type ClassroomStatus = 'active' | 'archived';
export type LevelStatus = 'draft' | 'published' | 'archived';
export type LevelNumber = 1 | 2 | 3 | 4 | 5;
export type LevelProgressStatus = 'unlocked' | 'completed';

export interface Database {
  public: {
    Tables: {
      teachers: {
        Row: {
          id: string;
          full_name: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          full_name: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          full_name?: string;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      classrooms: {
        Row: {
          id: string;
          teacher_id: string;
          name: string;
          description: string | null;
          code: string;
          status: ClassroomStatus;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          teacher_id: string;
          name: string;
          description?: string | null;
          code: string;
          status?: ClassroomStatus;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          teacher_id?: string;
          name?: string;
          description?: string | null;
          code?: string;
          status?: ClassroomStatus;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "classrooms_teacher_id_fkey";
            columns: ["teacher_id"];
            isOneToOne: false;
            referencedRelation: "teachers";
            referencedColumns: ["id"];
          }
        ];
      };
      students: {
        Row: {
          id: string;
          classroom_id: string;
          name: string;
          session_token: string;
          created_at: string;
          last_active_at: string;
        };
        Insert: {
          id?: string;
          classroom_id: string;
          name: string;
          session_token: string;
          created_at?: string;
          last_active_at?: string;
        };
        Update: {
          id?: string;
          classroom_id?: string;
          name?: string;
          session_token?: string;
          created_at?: string;
          last_active_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "students_classroom_id_fkey";
            columns: ["classroom_id"];
            isOneToOne: false;
            referencedRelation: "classrooms";
            referencedColumns: ["id"];
          }
        ];
      };
      level_templates: {
        Row: {
          level_number: LevelNumber;
          title: string;
          description: string;
        };
        Insert: {
          level_number: LevelNumber;
          title: string;
          description: string;
        };
        Update: {
          level_number?: LevelNumber;
          title?: string;
          description?: string;
        };
        Relationships: [];
      };
      levels: {
        Row: {
          id: string;
          classroom_id: string;
          level_number: LevelNumber;
          title: string;
          description: string;
          position: number;
          status: LevelStatus;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          classroom_id: string;
          level_number: LevelNumber;
          title: string;
          description?: string;
          position: number;
          status?: LevelStatus;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          classroom_id?: string;
          level_number?: LevelNumber;
          title?: string;
          description?: string;
          position?: number;
          status?: LevelStatus;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "levels_classroom_id_fkey";
            columns: ["classroom_id"];
            isOneToOne: false;
            referencedRelation: "classrooms";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "levels_level_number_fkey";
            columns: ["level_number"];
            isOneToOne: false;
            referencedRelation: "level_templates";
            referencedColumns: ["level_number"];
          }
        ];
      };
      questions: {
        Row: {
          id: string;
          teacher_id: string | null;
          is_default: boolean;
          level_number: LevelNumber;
          operation_expression: string;
          instruction: string;
          required_slots: 3;
          hint: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          teacher_id?: string | null;
          is_default?: boolean;
          level_number: LevelNumber;
          operation_expression: string;
          instruction: string;
          required_slots?: 3;
          hint?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          teacher_id?: string | null;
          is_default?: boolean;
          level_number?: LevelNumber;
          operation_expression?: string;
          instruction?: string;
          required_slots?: 3;
          hint?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "questions_teacher_id_fkey";
            columns: ["teacher_id"];
            isOneToOne: false;
            referencedRelation: "teachers";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "questions_level_number_fkey";
            columns: ["level_number"];
            isOneToOne: false;
            referencedRelation: "level_templates";
            referencedColumns: ["level_number"];
          }
        ];
      };
      question_cards: {
        Row: {
          id: string;
          question_id: string;
          code: string;
          content: string;
          position: number;
        };
        Insert: {
          id?: string;
          question_id: string;
          code: string;
          content: string;
          position: number;
        };
        Update: {
          id?: string;
          question_id?: string;
          code?: string;
          content?: string;
          position?: number;
        };
        Relationships: [
          {
            foreignKeyName: "question_cards_question_id_fkey";
            columns: ["question_id"];
            isOneToOne: false;
            referencedRelation: "questions";
            referencedColumns: ["id"];
          }
        ];
      };
      question_answer_sequences: {
        Row: {
          id: string;
          question_id: string;
          signature: string;
          position: number;
        };
        Insert: {
          id?: string;
          question_id: string;
          signature: string;
          position?: number;
        };
        Update: {
          id?: string;
          question_id?: string;
          signature?: string;
          position?: number;
        };
        Relationships: [
          {
            foreignKeyName: "question_answer_sequences_question_id_fkey";
            columns: ["question_id"];
            isOneToOne: false;
            referencedRelation: "questions";
            referencedColumns: ["id"];
          }
        ];
      };
      question_answer_sequence_cards: {
        Row: {
          sequence_id: string;
          slot_position: number;
          card_id: string;
        };
        Insert: {
          sequence_id: string;
          slot_position: number;
          card_id: string;
        };
        Update: {
          sequence_id?: string;
          slot_position?: number;
          card_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "question_answer_sequence_cards_card_id_fkey";
            columns: ["card_id"];
            isOneToOne: false;
            referencedRelation: "question_cards";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "question_answer_sequence_cards_sequence_id_fkey";
            columns: ["sequence_id"];
            isOneToOne: false;
            referencedRelation: "question_answer_sequences";
            referencedColumns: ["id"];
          }
        ];
      };
      level_questions: {
        Row: {
          id: string;
          level_id: string;
          question_id: string;
          position: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          level_id: string;
          question_id: string;
          position: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          level_id?: string;
          question_id?: string;
          position?: number;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "level_questions_level_id_fkey";
            columns: ["level_id"];
            isOneToOne: false;
            referencedRelation: "levels";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "level_questions_question_id_fkey";
            columns: ["question_id"];
            isOneToOne: false;
            referencedRelation: "questions";
            referencedColumns: ["id"];
          }
        ];
      };
      attempts: {
        Row: {
          id: string;
          student_id: string;
          level_question_id: string;
          attempt_number: number;
          submitted_card_ids: string[];
          submitted_codes: string[];
          is_correct: boolean;
          score_awarded: number;
          submitted_at: string;
        };
        Insert: {
          id?: string;
          student_id: string;
          level_question_id: string;
          attempt_number: number;
          submitted_card_ids: string[];
          submitted_codes: string[];
          is_correct: boolean;
          score_awarded?: number;
          submitted_at?: string;
        };
        Update: {
          id?: string;
          student_id?: string;
          level_question_id?: string;
          attempt_number?: number;
          submitted_card_ids?: string[];
          submitted_codes?: string[];
          is_correct?: boolean;
          score_awarded?: number;
          submitted_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "attempts_level_question_id_fkey";
            columns: ["level_question_id"];
            isOneToOne: false;
            referencedRelation: "level_questions";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "attempts_student_id_fkey";
            columns: ["student_id"];
            isOneToOne: false;
            referencedRelation: "students";
            referencedColumns: ["id"];
          }
        ];
      };
      question_progress: {
        Row: {
          id: string;
          student_id: string;
          level_question_id: string;
          best_score: number;
          total_attempts: number;
          is_completed: boolean;
          first_completed_at: string | null;
          updated_at: string;
        };
        Insert: {
          id?: string;
          student_id: string;
          level_question_id: string;
          best_score?: number;
          total_attempts?: number;
          is_completed?: boolean;
          first_completed_at?: string | null;
          updated_at?: string;
        };
        Update: {
          id?: string;
          student_id?: string;
          level_question_id?: string;
          best_score?: number;
          total_attempts?: number;
          is_completed?: boolean;
          first_completed_at?: string | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "question_progress_level_question_id_fkey";
            columns: ["level_question_id"];
            isOneToOne: false;
            referencedRelation: "level_questions";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "question_progress_student_id_fkey";
            columns: ["student_id"];
            isOneToOne: false;
            referencedRelation: "students";
            referencedColumns: ["id"];
          }
        ];
      };
      level_progress: {
        Row: {
          id: string;
          student_id: string;
          level_id: string;
          status: LevelProgressStatus;
          completed_at: string | null;
          updated_at: string;
        };
        Insert: {
          id?: string;
          student_id: string;
          level_id: string;
          status?: LevelProgressStatus;
          completed_at?: string | null;
          updated_at?: string;
        };
        Update: {
          id?: string;
          student_id?: string;
          level_id?: string;
          status?: LevelProgressStatus;
          completed_at?: string | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "level_progress_level_id_fkey";
            columns: ["level_id"];
            isOneToOne: false;
            referencedRelation: "levels";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "level_progress_student_id_fkey";
            columns: ["student_id"];
            isOneToOne: false;
            referencedRelation: "students";
            referencedColumns: ["id"];
          }
        ];
      };
    };
    Views: {
      classroom_leaderboard: {
        Row: {
          classroom_id: string;
          student_id: string;
          student_name: string;
          total_score: number;
          completed_questions: number;
          total_attempts: number;
          last_completed_at: string | null;
          rank: number;
        };
        Relationships: [];
      };
    };
    Functions: {
      leave_classroom: {
        Args: {
          p_session_token: string;
        };
        Returns: boolean;
      };
    };
    Enums: {
      classroom_status: ClassroomStatus;
      level_status: LevelStatus;
      level_progress_status: LevelProgressStatus;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
}

export type Tables<T extends keyof Database['public']['Tables']> =
  Database['public']['Tables'][T]['Row'];
export type InsertTables<T extends keyof Database['public']['Tables']> =
  Database['public']['Tables'][T]['Insert'];
export type UpdateTables<T extends keyof Database['public']['Tables']> =
  Database['public']['Tables'][T]['Update'];
export type Views<T extends keyof Database['public']['Views']> =
  Database['public']['Views'][T]['Row'];
