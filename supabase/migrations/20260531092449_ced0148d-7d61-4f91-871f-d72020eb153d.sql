
-- ============ TABLES ============

CREATE TABLE public.products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  type text NOT NULL CHECK (type IN ('plan','course','addon','custom')),
  slug text UNIQUE NOT NULL,
  title text NOT NULL,
  subtitle text,
  description text,
  badge_text text,
  content_url text,
  access_level text CHECK (access_level IN ('public','active_clients','purchased')),
  is_featured boolean NOT NULL DEFAULT false,
  is_visible boolean NOT NULL DEFAULT true,
  sort_order int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.products TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.products TO authenticated;
GRANT ALL ON public.products TO service_role;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public reads visible products" ON public.products
  FOR SELECT TO anon, authenticated USING (is_visible = true OR has_role(auth.uid(),'admin'));
CREATE POLICY "Admins insert products" ON public.products
  FOR INSERT TO authenticated WITH CHECK (has_role(auth.uid(),'admin'));
CREATE POLICY "Admins update products" ON public.products
  FOR UPDATE TO authenticated USING (has_role(auth.uid(),'admin'));
CREATE POLICY "Admins delete products" ON public.products
  FOR DELETE TO authenticated USING (has_role(auth.uid(),'admin'));

CREATE TABLE public.product_variants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  label text,
  price_mxn int,
  stripe_price_id text,
  billing_period text NOT NULL CHECK (billing_period IN ('monthly','annual','one_time','free','quote')),
  pricing_note text,
  is_default boolean NOT NULL DEFAULT false,
  sort_order int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.product_variants TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.product_variants TO authenticated;
GRANT ALL ON public.product_variants TO service_role;
ALTER TABLE public.product_variants ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public reads variants of visible products" ON public.product_variants
  FOR SELECT TO anon, authenticated USING (
    EXISTS (SELECT 1 FROM public.products p WHERE p.id = product_id AND (p.is_visible = true OR has_role(auth.uid(),'admin')))
  );
CREATE POLICY "Admins insert variants" ON public.product_variants
  FOR INSERT TO authenticated WITH CHECK (has_role(auth.uid(),'admin'));
CREATE POLICY "Admins update variants" ON public.product_variants
  FOR UPDATE TO authenticated USING (has_role(auth.uid(),'admin'));
CREATE POLICY "Admins delete variants" ON public.product_variants
  FOR DELETE TO authenticated USING (has_role(auth.uid(),'admin'));

CREATE TABLE public.product_features (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  text text NOT NULL,
  included boolean NOT NULL DEFAULT true,
  sort_order int NOT NULL DEFAULT 0
);
GRANT SELECT ON public.product_features TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.product_features TO authenticated;
GRANT ALL ON public.product_features TO service_role;
ALTER TABLE public.product_features ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public reads features of visible products" ON public.product_features
  FOR SELECT TO anon, authenticated USING (
    EXISTS (SELECT 1 FROM public.products p WHERE p.id = product_id AND (p.is_visible = true OR has_role(auth.uid(),'admin')))
  );
CREATE POLICY "Admins insert features" ON public.product_features
  FOR INSERT TO authenticated WITH CHECK (has_role(auth.uid(),'admin'));
CREATE POLICY "Admins update features" ON public.product_features
  FOR UPDATE TO authenticated USING (has_role(auth.uid(),'admin'));
CREATE POLICY "Admins delete features" ON public.product_features
  FOR DELETE TO authenticated USING (has_role(auth.uid(),'admin'));

CREATE TABLE public.product_addons (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text,
  pricing_note text,
  quote_required boolean NOT NULL DEFAULT false,
  sort_order int NOT NULL DEFAULT 0
);
GRANT SELECT ON public.product_addons TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.product_addons TO authenticated;
GRANT ALL ON public.product_addons TO service_role;
ALTER TABLE public.product_addons ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public reads addons of visible products" ON public.product_addons
  FOR SELECT TO anon, authenticated USING (
    EXISTS (SELECT 1 FROM public.products p WHERE p.id = product_id AND (p.is_visible = true OR has_role(auth.uid(),'admin')))
  );
CREATE POLICY "Admins insert addons" ON public.product_addons
  FOR INSERT TO authenticated WITH CHECK (has_role(auth.uid(),'admin'));
CREATE POLICY "Admins update addons" ON public.product_addons
  FOR UPDATE TO authenticated USING (has_role(auth.uid(),'admin'));
CREATE POLICY "Admins delete addons" ON public.product_addons
  FOR DELETE TO authenticated USING (has_role(auth.uid(),'admin'));

CREATE TABLE public.site_sections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  section_key text UNIQUE NOT NULL,
  title text,
  subtitle text,
  body text,
  is_visible boolean NOT NULL DEFAULT true,
  sort_order int NOT NULL DEFAULT 0,
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.site_sections TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.site_sections TO authenticated;
GRANT ALL ON public.site_sections TO service_role;
ALTER TABLE public.site_sections ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public reads visible sections" ON public.site_sections
  FOR SELECT TO anon, authenticated USING (is_visible = true OR has_role(auth.uid(),'admin'));
CREATE POLICY "Admins insert sections" ON public.site_sections
  FOR INSERT TO authenticated WITH CHECK (has_role(auth.uid(),'admin'));
CREATE POLICY "Admins update sections" ON public.site_sections
  FOR UPDATE TO authenticated USING (has_role(auth.uid(),'admin'));
CREATE POLICY "Admins delete sections" ON public.site_sections
  FOR DELETE TO authenticated USING (has_role(auth.uid(),'admin'));

CREATE TABLE public.homepage_blocks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  block_type text NOT NULL CHECK (block_type IN ('trust_item','stat','cta','badge')),
  title text,
  value text,
  icon text,
  is_visible boolean NOT NULL DEFAULT true,
  sort_order int NOT NULL DEFAULT 0
);
GRANT SELECT ON public.homepage_blocks TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.homepage_blocks TO authenticated;
GRANT ALL ON public.homepage_blocks TO service_role;
ALTER TABLE public.homepage_blocks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public reads visible blocks" ON public.homepage_blocks
  FOR SELECT TO anon, authenticated USING (is_visible = true OR has_role(auth.uid(),'admin'));
CREATE POLICY "Admins insert blocks" ON public.homepage_blocks
  FOR INSERT TO authenticated WITH CHECK (has_role(auth.uid(),'admin'));
CREATE POLICY "Admins update blocks" ON public.homepage_blocks
  FOR UPDATE TO authenticated USING (has_role(auth.uid(),'admin'));
CREATE POLICY "Admins delete blocks" ON public.homepage_blocks
  FOR DELETE TO authenticated USING (has_role(auth.uid(),'admin'));

-- updated_at triggers
CREATE TRIGGER products_set_updated_at BEFORE UPDATE ON public.products
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER site_sections_set_updated_at BEFORE UPDATE ON public.site_sections
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ============ SEED DATA ============

WITH p_identidad AS (
  INSERT INTO public.products (type,slug,title,subtitle,description,badge_text,is_featured,is_visible,sort_order)
  VALUES ('plan','identidad-corporativa','Identidad Corporativa','Marca, logo y manual','Diseño de identidad visual completa para tu negocio: logo, paleta, tipografía y manual de uso.',null,false,true,1)
  RETURNING id
), p_redes AS (
  INSERT INTO public.products (type,slug,title,subtitle,description,badge_text,is_featured,is_visible,sort_order)
  VALUES ('plan','redes-sociales','Redes Sociales','Gestión mensual de redes','Estrategia, contenido y publicación en redes sociales. Reportes mensuales.',null,false,true,2)
  RETURNING id
), p_suite AS (
  INSERT INTO public.products (type,slug,title,subtitle,description,badge_text,is_featured,is_visible,sort_order)
  VALUES ('plan','suite-mayor','Suite Mayor','Todo incluido','Identidad + redes + sitio web + soporte continuo. La opción más completa.','Más completo',true,true,3)
  RETURNING id
), p_master AS (
  INSERT INTO public.products (type,slug,title,subtitle,description,badge_text,is_featured,is_visible,access_level,content_url,sort_order)
  VALUES ('course','master-hermes-openclaw','Master: Instala tu propio Hermes / OpenClaw','Curso gratuito','Aprende a instalar y configurar tu propio agente Hermes / OpenClaw desde cero.','Gratis',false,false,'public',null,10)
  RETURNING id
)
INSERT INTO public.product_variants (product_id,label,price_mxn,billing_period,is_default,sort_order)
SELECT id,'Mensual',1200,'monthly',true,1 FROM p_identidad
UNION ALL
SELECT id,'Mensual',1800,'monthly',true,1 FROM p_redes
UNION ALL
SELECT id,'Solo Instagram',600,'monthly',false,2 FROM p_redes
UNION ALL
SELECT id,'Mensual',3500,'monthly',true,1 FROM p_suite
UNION ALL
SELECT id,'Gratis',0,'free',true,1 FROM p_master;

-- Features for Suite Mayor
INSERT INTO public.product_features (product_id,text,included,sort_order)
SELECT id, t, true, ord FROM public.products p,
  (VALUES ('Identidad de marca completa',1),('Gestión de redes sociales',2),('Sitio web profesional',3),('Soporte continuo',4),('Reportes mensuales',5)) AS f(t,ord)
WHERE p.slug = 'suite-mayor';

INSERT INTO public.product_features (product_id,text,included,sort_order)
SELECT id, t, true, ord FROM public.products p,
  (VALUES ('Logo y manual de marca',1),('Paleta y tipografía',2),('Aplicaciones (tarjetas, redes)',3)) AS f(t,ord)
WHERE p.slug = 'identidad-corporativa';

INSERT INTO public.product_features (product_id,text,included,sort_order)
SELECT id, t, true, ord FROM public.products p,
  (VALUES ('Estrategia mensual',1),('Contenido y diseño',2),('Publicación y community',3),('Reporte mensual',4)) AS f(t,ord)
WHERE p.slug = 'redes-sociales';

-- Site sections
INSERT INTO public.site_sections (section_key,title,subtitle,body,is_visible,sort_order) VALUES
('hero','Gutnber','Agencia digital familiar','Escala tu negocio con CRM, IA y diseño hecho a mano en Ensenada.',true,1),
('trust_bar',null,null,null,true,2),
('services','Servicios','Lo que hacemos','Identidad, redes, sitios web y agentes de IA.',true,3),
('pricing','Planes','Precios claros, sin sorpresas',null,true,4),
('courses','Cursos','Aprende con nosotros',null,false,5),
('about','Nosotros','Una familia, una agencia','Somos un equipo familiar con base en Ensenada, BC.',true,6),
('contact','Contacto','Hablemos','Cuéntanos tu proyecto y respondemos en 24h.',true,7);

-- Homepage trust blocks
INSERT INTO public.homepage_blocks (block_type,title,value,icon,is_visible,sort_order) VALUES
('trust_item','Clientes activos','+30','users',true,1),
('trust_item','Años','5','calendar',true,2),
('trust_item','Proyectos','+120','briefcase',true,3),
('trust_item','Soporte','24/7','headphones',true,4);
