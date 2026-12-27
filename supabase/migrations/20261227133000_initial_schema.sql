CREATE TYPE public.nivel_conhecimento AS ENUM ('iniciante', 'intermediario', 'avancado');
CREATE TYPE public.perfil_risco AS ENUM ('conservador', 'moderado', 'arrojado');
CREATE TYPE public.tipo_cobranca AS ENUM ('assinatura_mensal', 'reuniao_unica');
CREATE TYPE public.metodo_pagamento AS ENUM ('pix', 'cartao_credito', 'boleto', 'preapproval');
CREATE TYPE public.status_pagamento AS ENUM ('pendente', 'aprovado', 'recusado', 'cancelado', 'reembolsado');

CREATE TABLE public.usuarios (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    nome VARCHAR(120) NOT NULL,
    criado_em TIMESTAMPTZ NOT NULL DEFAULT now(),
    atualizado_em TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE public.perfil_pessoal_usuario (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    usuario_id UUID NOT NULL UNIQUE REFERENCES public.usuarios(id) ON DELETE CASCADE,
    moradia_faixa VARCHAR(60) NOT NULL,
    dependentes_faixa VARCHAR(60) NOT NULL,
    situacao_profissional VARCHAR(60) NOT NULL,
    renda_mensal_faixa VARCHAR(40) NOT NULL,
    aporte_mensal_faixa VARCHAR(40) NOT NULL,
    dividas_status VARCHAR(40) NOT NULL,
    reserva_emergencia_faixa VARCHAR(40) NOT NULL,
    chance_saque_12m VARCHAR(30) NOT NULL,
    dispositivo_uso VARCHAR(40) NOT NULL,
    tempo_semanal_faixa VARCHAR(40) NOT NULL,
    pontuacao_form1 SMALLINT NOT NULL DEFAULT 0
        CHECK (pontuacao_form1 BETWEEN 0 AND 255),
    versao_questionario VARCHAR(20) NOT NULL DEFAULT 'v1.0',
    atualizado_em TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE public.perfis_investidor (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    usuario_id UUID NOT NULL REFERENCES public.usuarios(id) ON DELETE CASCADE,
    pontuacao_total SMALLINT NOT NULL
        CHECK (pontuacao_total BETWEEN 0 AND 255),
    nivel_conhecimento public.nivel_conhecimento NOT NULL,
    perfil_risco public.perfil_risco NOT NULL,
    versao_questionario VARCHAR(20) NOT NULL DEFAULT 'v1.0',
    ativo BOOLEAN NOT NULL DEFAULT true,
    respondido_em TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE public.respostas_questionario (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    perfil_investidor_id UUID NOT NULL
        REFERENCES public.perfis_investidor(id) ON DELETE CASCADE,
    numero_questao SMALLINT NOT NULL CHECK (numero_questao > 0),
    alternativa_marcada CHAR(1) NOT NULL,
    pontuacao_obtida SMALLINT NOT NULL
        CHECK (pontuacao_obtida BETWEEN 0 AND 255),
    CONSTRAINT uq_perfil_questao UNIQUE (perfil_investidor_id, numero_questao)
);

CREATE TABLE public.pagamentos (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    usuario_id UUID NOT NULL REFERENCES public.usuarios(id) ON DELETE RESTRICT,
    tipo_cobranca public.tipo_cobranca NOT NULL,
    metodo_pagamento public.metodo_pagamento NOT NULL,
    valor_centavos BIGINT NOT NULL CHECK (valor_centavos > 0),
    moeda CHAR(3) NOT NULL DEFAULT 'BRL',
    status public.status_pagamento NOT NULL DEFAULT 'pendente',
    mp_payment_id VARCHAR(100) UNIQUE,
    mp_preapproval_id VARCHAR(100) UNIQUE,
    idempotency_key VARCHAR(100) NOT NULL UNIQUE,
    pago_em TIMESTAMPTZ,
    criado_em TIMESTAMPTZ NOT NULL DEFAULT now(),
    atualizado_em TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_usuario_ativo ON public.perfis_investidor (usuario_id, ativo);
CREATE UNIQUE INDEX uq_perfil_investidor_ativo
    ON public.perfis_investidor (usuario_id)
    WHERE ativo = true;
CREATE INDEX idx_pagamentos_usuario_status
    ON public.pagamentos (usuario_id, status);

CREATE FUNCTION public.atualizar_timestamp()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
    NEW.atualizado_em = pg_catalog.now();
    RETURN NEW;
END;
$$;

CREATE TRIGGER usuarios_atualizado_em
    BEFORE UPDATE ON public.usuarios
    FOR EACH ROW EXECUTE FUNCTION public.atualizar_timestamp();
CREATE TRIGGER perfil_pessoal_atualizado_em
    BEFORE UPDATE ON public.perfil_pessoal_usuario
    FOR EACH ROW EXECUTE FUNCTION public.atualizar_timestamp();
CREATE TRIGGER pagamentos_atualizado_em
    BEFORE UPDATE ON public.pagamentos
    FOR EACH ROW EXECUTE FUNCTION public.atualizar_timestamp();

CREATE FUNCTION public.criar_usuario_app()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
    INSERT INTO public.usuarios (id, nome)
    VALUES (
        NEW.id,
        left(
            coalesce(
                nullif(NEW.raw_user_meta_data ->> 'nome', ''),
                nullif(NEW.raw_user_meta_data ->> 'name', ''),
                nullif(NEW.raw_user_meta_data ->> 'full_name', ''),
                nullif(split_part(coalesce(NEW.email, ''), '@', 1), ''),
                'Usuário'
            ),
            120
        )
    );
    RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.criar_usuario_app() FROM PUBLIC;

CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.criar_usuario_app();

ALTER TABLE public.usuarios ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.perfil_pessoal_usuario ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.perfis_investidor ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.respostas_questionario ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pagamentos ENABLE ROW LEVEL SECURITY;

GRANT SELECT, UPDATE ON public.usuarios TO authenticated;
GRANT SELECT, INSERT, UPDATE ON public.perfil_pessoal_usuario TO authenticated;
GRANT SELECT ON public.perfis_investidor TO authenticated;
GRANT SELECT ON public.respostas_questionario TO authenticated;
GRANT SELECT ON public.pagamentos TO authenticated;

CREATE POLICY usuarios_select_proprio ON public.usuarios
    FOR SELECT TO authenticated
    USING (id = (SELECT auth.uid()));
CREATE POLICY usuarios_update_proprio ON public.usuarios
    FOR UPDATE TO authenticated
    USING (id = (SELECT auth.uid()))
    WITH CHECK (id = (SELECT auth.uid()));

CREATE POLICY perfil_pessoal_select_proprio ON public.perfil_pessoal_usuario
    FOR SELECT TO authenticated
    USING (usuario_id = (SELECT auth.uid()));
CREATE POLICY perfil_pessoal_insert_proprio ON public.perfil_pessoal_usuario
    FOR INSERT TO authenticated
    WITH CHECK (usuario_id = (SELECT auth.uid()));
CREATE POLICY perfil_pessoal_update_proprio ON public.perfil_pessoal_usuario
    FOR UPDATE TO authenticated
    USING (usuario_id = (SELECT auth.uid()))
    WITH CHECK (usuario_id = (SELECT auth.uid()));

CREATE POLICY perfis_investidor_select_proprio ON public.perfis_investidor
    FOR SELECT TO authenticated
    USING (usuario_id = (SELECT auth.uid()));
CREATE POLICY respostas_select_proprias ON public.respostas_questionario
    FOR SELECT TO authenticated
    USING (
        EXISTS (
            SELECT 1
            FROM public.perfis_investidor
            WHERE public.perfis_investidor.id = respostas_questionario.perfil_investidor_id
              AND public.perfis_investidor.usuario_id = (SELECT auth.uid())
        )
    );
CREATE POLICY pagamentos_select_proprios ON public.pagamentos
    FOR SELECT TO authenticated
    USING (usuario_id = (SELECT auth.uid()));
