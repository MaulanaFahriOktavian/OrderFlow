export interface DesignFile {
  id: string;
  order_id: string;
  version: number;
  status: 'draft' | 'submitted' | 'revision_requested' | 'approved';
  status_label: string;
  notes: string | null;
  approved_at: string | null;
  created_at: string;
  uploaded_by: {
    id: string;
    name: string;
  };
  approved_by: {
    id: string;
    name: string;
  } | null;
  file: {
    id: string;
    name: string;
    size: number;
    human_size: string;
    mime_type: string;
    is_image: boolean;
    is_pdf: boolean;
    url: string;
  };
  revisions_count: number;
}

export interface DesignRevision {
  id: string;
  author_type: 'internal' | 'customer';
  author_name: string;
  message: string;
  created_at: string;
}
