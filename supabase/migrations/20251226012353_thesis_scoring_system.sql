
-- Migration: Thesis Scoring System
-- Description: Creates the thesis_scores table to store evaluation reports.

CREATE TABLE IF NOT EXISTS public.thesis_scores (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    document_id UUID REFERENCES public.documents(id) ON DELETE CASCADE,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    overall_score INTEGER NOT NULL,
    category_scores JSONB NOT NULL,
    strengths JSONB NOT NULL,
    weaknesses JSONB NOT NULL,
    academic_level_alignment TEXT NOT NULL,
    plagiarism_assessment TEXT NOT NULL,
    final_examiner_summary TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

-- RLS
ALTER TABLE public.thesis_scores ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own thesis scores"
    ON public.thesis_scores
    FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own thesis scores"
    ON public.thesis_scores
    FOR INSERT
    WITH CHECK (auth.uid() = user_id);

-- Trigger for updated_at not strictly needed here if we don't update scores often, 
-- but good practice to have created_at at least.
