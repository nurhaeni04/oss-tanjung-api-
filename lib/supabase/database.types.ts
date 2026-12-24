export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          full_name: string;
          email: string;
          nik: string;
          birth_place: string;
          birth_date: string;
          gender: "Laki-laki" | "Perempuan";
          phone: string;
          avatar_path: string | null;
          is_active: boolean;
          disabled_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          full_name: string;
          email: string;
          nik: string;
          birth_place: string;
          birth_date: string;
          gender: "Laki-laki" | "Perempuan";
          phone: string;
          avatar_path?: string | null;
          is_active?: boolean;
          disabled_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          full_name?: string;
          birth_place?: string;
          birth_date?: string;
          gender?: "Laki-laki" | "Perempuan";
          phone?: string;
          avatar_path?: string | null;
        };
        Relationships: [];
      };
    };
    Views: { [_ in never]: never };
    Functions: { [_ in never]: never };
    Enums: { [_ in never]: never };
    CompositeTypes: { [_ in never]: never };
  };
};
