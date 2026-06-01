ALTER TABLE public.homepage_blocks DROP CONSTRAINT IF EXISTS homepage_blocks_block_type_check;
ALTER TABLE public.homepage_blocks ADD CONSTRAINT homepage_blocks_block_type_check
  CHECK (block_type IN ('trust_item','stat','cta','badge','service'));

INSERT INTO public.homepage_blocks (block_type, title, value, icon, sort_order, is_visible) VALUES
('service','IDENTIDAD CORPORATIVA','Logo · paleta · tipografía · print · digital.','palette',10,true),
('service','REDES SOCIALES','Facebook · Instagram · Meta Business · Google Ads.','share-2',11,true),
('service','WEBMASTER & SITIOS','Mantenimiento · websites · correos corporativos.','globe',12,true),
('service','VIDEO + AI MEDIA','Edición, motion y assets generados con IA.','video',13,true),
('service','CRM & AUTOMATIZACIÓN','GoHighLevel · n8n · Airtable. SMS, email, llamadas.','workflow',14,true),
('service','AI VOICE & AUTO DIALER','Asistente que recibe y emite llamadas 24/7.','phone-call',15,true);