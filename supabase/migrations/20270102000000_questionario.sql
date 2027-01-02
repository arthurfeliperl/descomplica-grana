20270102000000 questionario
 · SQL
-- Impede que o próprio usuário grave respostas/pontuação direto no banco
REVOKE INSERT, UPDATE ON public.perfil_pessoal_usuario FROM anon, authenticated;
 
GRANT SELECT ON public.perfis_investidor TO service_role;
 
CREATE FUNCTION public.id_por_email(p_email text)
RETURNS uuid LANGUAGE sql STABLE SECURITY DEFINER SET search_path = ''
AS $$
  SELECT id FROM auth.users WHERE lower(email) = lower(p_email) LIMIT 1;
$$;
 
-- Grava tudo em uma única transação
CREATE FUNCTION public.registrar_questionario(
  p_usuario_id uuid, p_form1 text[], p_total1 int,
  p_form2 text[], p_pontos2 int[], p_total2 int,
  p_nivel public.nivel_conhecimento, p_perfil public.perfil_risco
) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $$
DECLARE v_perfil uuid;
BEGIN
  -- evita conflito entre dois envios simultâneos do mesmo usuário
  PERFORM 1 FROM public.usuarios WHERE id = p_usuario_id FOR UPDATE;
 
  INSERT INTO public.perfil_pessoal_usuario AS p (
    usuario_id, moradia_faixa, dependentes_faixa, situacao_profissional,
    renda_mensal_faixa, aporte_mensal_faixa, dividas_status,
    reserva_emergencia_faixa, chance_saque_12m, dispositivo_uso,
    tempo_semanal_faixa, pontuacao_form1
  ) VALUES (
    p_usuario_id, p_form1[1], p_form1[2], p_form1[3], p_form1[4], p_form1[5],
    p_form1[6], p_form1[7], p_form1[8], p_form1[9], p_form1[10], p_total1
  )
  ON CONFLICT (usuario_id) DO UPDATE SET
    moradia_faixa = EXCLUDED.moradia_faixa,
    dependentes_faixa = EXCLUDED.dependentes_faixa,
    situacao_profissional = EXCLUDED.situacao_profissional,
    renda_mensal_faixa = EXCLUDED.renda_mensal_faixa,
    aporte_mensal_faixa = EXCLUDED.aporte_mensal_faixa,
    dividas_status = EXCLUDED.dividas_status,
    reserva_emergencia_faixa = EXCLUDED.reserva_emergencia_faixa,
    chance_saque_12m = EXCLUDED.chance_saque_12m,
    dispositivo_uso = EXCLUDED.dispositivo_uso,
    tempo_semanal_faixa = EXCLUDED.tempo_semanal_faixa,
    pontuacao_form1 = EXCLUDED.pontuacao_form1;
 
  UPDATE public.perfis_investidor SET ativo = false
   WHERE usuario_id = p_usuario_id AND ativo;
 
  INSERT INTO public.perfis_investidor
    (usuario_id, pontuacao_total, nivel_conhecimento, perfil_risco)
  VALUES (p_usuario_id, p_total2, p_nivel, p_perfil)
  RETURNING id INTO v_perfil;
 
  INSERT INTO public.respostas_questionario
    (perfil_investidor_id, numero_questao, alternativa_marcada, pontuacao_obtida)
  SELECT v_perfil, n, p_form2[n], p_pontos2[n]
    FROM generate_series(1, 10) AS n;
END;
$$;
 
REVOKE ALL ON FUNCTION public.id_por_email(text) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.registrar_questionario(uuid, text[], int, text[], int[], int, public.nivel_conhecimento, public.perfil_risco) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.id_por_email(text) TO service_role;
GRANT EXECUTE ON FUNCTION public.registrar_questionario(uuid, text[], int, text[], int[], int, public.nivel_conhecimento, public.perfil_risco) TO service_role;
