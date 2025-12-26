
-- Migration: Advanced AI Thesis Pipeline Schema

-- Create academic_level enum if it doesn't exist
DO $$ BEGIN
    CREATE TYPE public.academic_level AS ENUM ('undergraduate', 'masters', 'phd');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- Create document_status enum
DO $$ BEGIN
    CREATE TYPE public.document_status AS ENUM ('draft', 'submitted', 'archived');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- Create ai_action_source enum
DO $$ BEGIN
    CREATE TYPE public.ai_action_source AS ENUM ('user', 'ai', 'system');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- Documents table
CREATE TABLE IF NOT EXISTS public.documents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    academic_level public.academic_level NOT NULL,
    status public.document_status DEFAULT 'draft' NOT NULL,
    content_json JSONB NOT NULL DEFAULT '{}',
    word_count INTEGER DEFAULT 0 NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

ALTER TABLE public.documents ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can access their documents"
    ON public.documents
    FOR ALL
    USING (auth.uid() = user_id);

-- Document Sections table
CREATE TABLE IF NOT EXISTS public.document_sections (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    document_id UUID REFERENCES public.documents(id) ON DELETE CASCADE NOT NULL,
    section_key TEXT NOT NULL,
    title TEXT NOT NULL,
    order_index INTEGER NOT NULL,
    content_json JSONB NOT NULL DEFAULT '{}',
    word_count INTEGER DEFAULT 0 NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
    UNIQUE(document_id, section_key)
);

ALTER TABLE public.document_sections ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can access their document sections"
    ON public.document_sections
    FOR ALL
    USING (EXISTS (
        SELECT 1 FROM public.documents
        WHERE documents.id = document_sections.document_id
        AND documents.user_id = auth.uid()
    ));

-- Document Versions table
CREATE TABLE IF NOT EXISTS public.document_versions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    document_id UUID REFERENCES public.documents(id) ON DELETE CASCADE NOT NULL,
    version_number INTEGER NOT NULL,
    source public.ai_action_source NOT NULL,
    content_json JSONB NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

ALTER TABLE public.document_versions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can access their document versions"
    ON public.document_versions
    FOR ALL
    USING (EXISTS (
        SELECT 1 FROM public.documents
        WHERE documents.id = document_versions.document_id
        AND documents.user_id = auth.uid()
    ));

-- Document Exports table
CREATE TABLE IF NOT EXISTS public.document_exports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    document_id UUID REFERENCES public.documents(id) ON DELETE CASCADE NOT NULL,
    export_type TEXT CHECK (export_type IN ('pdf', 'docx')) NOT NULL,
    file_path TEXT NOT NULL,
    page_count INTEGER,
    word_count INTEGER,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

ALTER TABLE public.document_exports ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can access their document exports"
    ON public.document_exports
    FOR ALL
    USING (EXISTS (
        SELECT 1 FROM public.documents
        WHERE documents.id = document_exports.document_id
        AND documents.user_id = auth.uid()
    ));

-- AI Edit Logs table
CREATE TABLE IF NOT EXISTS public.ai_edit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    document_id UUID REFERENCES public.documents(id) ON DELETE CASCADE NOT NULL,
    section_id UUID REFERENCES public.document_sections(id) ON DELETE SET NULL,
    action TEXT NOT NULL,
    prompt TEXT NOT NULL,
    model TEXT NOT NULL,
    tokens_used INTEGER,
    success BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

ALTER TABLE public.ai_edit_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their ai edit logs"
    ON public.ai_edit_logs
    FOR SELECT
    USING (EXISTS (
        SELECT 1 FROM public.documents
        WHERE documents.id = ai_edit_logs.document_id
        AND documents.user_id = auth.uid()
    ));

-- Document Metadata table
CREATE TABLE IF NOT EXISTS public.document_metadata (
    document_id UUID PRIMARY KEY REFERENCES public.documents(id) ON DELETE CASCADE,
    institution TEXT,
    department TEXT,
    citation_style TEXT,
    supervisor_name TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

ALTER TABLE public.document_metadata ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can access their document metadata"
    ON public.document_metadata
    FOR ALL
    USING (EXISTS (
        SELECT 1 FROM public.documents
        WHERE documents.id = document_metadata.document_id
        AND documents.user_id = auth.uid()
    ));

-- Prompt Templates table
CREATE TABLE IF NOT EXISTS public.prompt_templates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    key TEXT NOT NULL,
    academic_level public.academic_level NOT NULL,
    system_prompt TEXT NOT NULL,
    user_prompt TEXT NOT NULL,
    version INTEGER NOT NULL,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
    UNIQUE (key, academic_level, version)
);

ALTER TABLE public.prompt_templates ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view active prompt templates"
    ON public.prompt_templates
    FOR SELECT
    USING (is_active = true);

-- Triggers for updated_at
CREATE TRIGGER update_documents_updated_at
    BEFORE UPDATE ON public.documents
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_document_sections_updated_at
    BEFORE UPDATE ON public.document_sections
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
