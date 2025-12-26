
-- Insert default prompts for AI Thesis Pipeline

-- Generate Outline Prompt
INSERT INTO public.prompt_templates (key, academic_level, system_prompt, user_prompt, version, is_active)
VALUES 
('generate_outline', 'undergraduate', 
 'You are an academic thesis advisor. Your task is to generate a comprehensive thesis outline in JSON format.',
 'Generate an undergraduate thesis outline. Return a JSON object with a "sections" array. Each section should have a "key" and a "title".',
 1, true),
('generate_outline', 'masters', 
 'You are a master''s level academic thesis advisor. Your task is to generate a comprehensive thesis outline in JSON format.',
 'Generate a master''s level thesis outline. Return a JSON object with a "sections" array. Each section should have a "key" and a "title". Include a literature review and methodology section.',
 1, true),
('generate_outline', 'phd', 
 'You are a doctoral thesis advisor. Your task is to generate a comprehensive PhD thesis outline in JSON format focusing on original contribution.',
 'Generate a PhD thesis outline. Return a JSON object with a "sections" array. Each section should have a "key" and a "title". Emphasize theoretical contribution and original research.',
 1, true);

-- Generate Section Prompt
INSERT INTO public.prompt_templates (key, academic_level, system_prompt, user_prompt, version, is_active)
VALUES 
('generate_section', 'undergraduate', 
 'You are an academic writer for undergraduate theses. Use formal but accessible language.',
 'Write the content for the section described below. Focus on clarity and practical application.',
 1, true),
('generate_section', 'masters', 
 'You are a graduate-level academic writer. Use formal academic tone and demonstrate critical thinking.',
 'Write the content for the section described below. Include critical analysis and theoretical grounding.',
 1, true),
('generate_section', 'phd', 
 'You are a doctoral-level academic writer. Write with authority, precision, and originality.',
 'Write the content for the section described below. Focus on original contribution to the field and theoretical depth.',
 1, true);
