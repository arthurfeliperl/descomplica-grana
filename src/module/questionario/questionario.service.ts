import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { calcular, type Letra } from './pontuacao.js';
 
export interface Envio {
  nome: string;
  email: string;
  form1: Letra[];
  form2: Letra[];
}
 
@Injectable()
export class QuestionarioService {
  private client?: SupabaseClient;
 
  private get db() {
    return (this.client ??= createClient(
      process.env.SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!,
      { auth: { persistSession: false, autoRefreshToken: false } },
    ));
  }
 
  private normalizar(email: unknown) {
    const e = typeof email === 'string' ? email.trim().toLowerCase() : '';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)) {
      throw new BadRequestException('E-mail inválido');
    }
    return e;
  }
 
  private async buscarId(email: string): Promise<string | null> {
    const { data, error } = await this.db.rpc('id_por_email', { p_email: email });
    if (error) throw error;
    return data;
  }
 
  // Sem login no site: cria um usuário sem senha só para vincular as respostas
  private async obterOuCriar(email: string, nome: string) {
    const existente = await this.buscarId(email);
    if (existente) return existente;
    const { data, error } = await this.db.auth.admin.createUser({
      email,
      user_metadata: { nome }, // o trigger do banco grava em usuarios.nome
    });
    if (!error) return data.user.id;
    const id = await this.buscarId(email); // outro envio pode ter criado agora
    if (id) return id;
    throw error;
  }
 
  async registrar(envio: Envio) {
    const email = this.normalizar(envio?.email);
    const nome = typeof envio.nome === 'string' ? envio.nome.trim().slice(0, 120) : '';
    if (!nome) throw new BadRequestException('Nome obrigatório');
    let r: ReturnType<typeof calcular>;
    try {
      r = calcular(envio.form1, envio.form2);
    } catch (e) {
      throw new BadRequestException((e as Error).message);
    }
    const { error } = await this.db.rpc('registrar_questionario', {
      p_usuario_id: await this.obterOuCriar(email, nome),
      p_form1: envio.form1,
      p_total1: r.total1,
      p_form2: envio.form2,
      p_pontos2: r.pontos2,
      p_total2: r.total2,
      p_nivel: r.nivel,
      p_perfil: r.perfil,
    });
    if (error) throw error;
    return { pontuacaoForm1: r.total1, pontuacaoForm2: r.total2, nivel: r.nivel, perfil: r.perfil };
  }
 
  async perfilAtivo(emailBruto: string) {
    const id = await this.buscarId(this.normalizar(emailBruto));
    if (id) {
      const { data, error } = await this.db
        .from('perfis_investidor')
        .select('pontuacao_total, nivel_conhecimento, perfil_risco, respondido_em')
        .eq('usuario_id', id)
        .eq('ativo', true)
        .maybeSingle();
      if (error) throw error;
      if (data) return data;
    }
    throw new NotFoundException('Nenhum perfil ativo para este e-mail');
  }
}